const File = require('../models/File');
const AccessRequest = require('../models/AccessRequest');
const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Get shared file info (check access)
// @route   GET /api/share/:fileId
exports.getSharedFile = async (req, res) => {
  try {
    const file = await File.findById(req.params.fileId)
      .populate('owner', 'email');

    if (!file) {
      return res.status(404).json({ message: 'File not found.' });
    }

    // Determine access
    let hasAccess = false;
    let permission = 'view';
    let requestStatus = null;
    const isOwner = req.user && file.owner._id.toString() === req.user._id.toString();

    if (isOwner) {
      hasAccess = true;
      permission = 'edit';
    } else if (file.isShared) {
      hasAccess = true;
      permission = 'view';
    }

    if (req.user && !isOwner) {
      // Check specific share (new method)
      const specificShare = file.sharedWith.find(s => s.user.toString() === req.user._id.toString());
      if (specificShare) {
        hasAccess = true;
        permission = specificShare.permission;
      }

      // Check access request (old method)
      const accessRequest = await AccessRequest.findOne({
        file: file._id,
        requester: req.user._id,
      });

      if (accessRequest) {
        requestStatus = accessRequest.status;
        if (accessRequest.status === 'approved') {
          hasAccess = true;
          permission = accessRequest.permission;
        }
      }
    }

    res.json({
      file: {
        _id: file._id,
        originalName: file.originalName,
        fileType: file.fileType,
        size: file.size,
        createdAt: file.createdAt,
        owner: { email: file.owner.email },
        fileUrl: hasAccess ? file.fileUrl : null,
      },
      hasAccess,
      permission,
      requestStatus,
      isOwner: isOwner || false,
    });
  } catch (error) {
    console.error('Get shared file error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc    Request access to a shared file
// @route   POST /api/share/request
exports.requestAccess = async (req, res) => {
  try {
    const { fileId, permission = 'view' } = req.body;

    const file = await File.findById(fileId);
    if (!file) {
      return res.status(404).json({ message: 'File not found.' });
    }

    // Allow requests even if not publicly shared (Restricted link)

    // Cannot request access to own file
    if (file.owner.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You already own this file.' });
    }

    // Check for existing request
    const existingRequest = await AccessRequest.findOne({
      file: fileId,
      requester: req.user._id,
    });

    if (existingRequest) {
      if (existingRequest.status === 'pending') {
        return res.status(400).json({ message: 'Access request already pending.' });
      }
      if (existingRequest.status === 'approved') {
        return res.status(400).json({ message: 'You already have access to this file.' });
      }
      // If rejected, allow re-request
      existingRequest.status = 'pending';
      existingRequest.permission = permission;
      await existingRequest.save();
      return res.json({ message: 'Access request re-submitted.', request: existingRequest });
    }

    const accessRequest = await AccessRequest.create({
      file: fileId,
      requester: req.user._id,
      owner: file.owner,
      permission,
    });

    // Notify owner
    await Notification.create({
      recipient: file.owner,
      sender: req.user._id,
      type: 'request',
      file: fileId,
      relatedId: accessRequest._id,
      message: `${req.user.email} requested access to "${file.originalName}"`
    });

    res.status(201).json({
      message: 'Access request submitted.',
      request: accessRequest,
    });
  } catch (error) {
    console.error('Request access error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc    Approve an access request
// @route   POST /api/share/approve
exports.approveAccess = async (req, res) => {
  try {
    const { requestId, permission } = req.body;

    const accessRequest = await AccessRequest.findById(requestId).populate('file');
    if (!accessRequest) {
      return res.status(404).json({ message: 'Access request not found.' });
    }

    // Only the file owner can approve
    if (accessRequest.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    const file = accessRequest.file;
    if (!file) {
      return res.status(404).json({ message: 'Associated file not found' });
    }

    // Update request status
    accessRequest.status = 'approved';
    if (permission) {
      accessRequest.permission = permission;
    }
    await accessRequest.save();

    // ALSO add to file.sharedWith for consistency across the app
    const alreadyShared = file.sharedWith.find(s => s.user.toString() === accessRequest.requester.toString());
    if (!alreadyShared) {
      // We need the requester's email
      const requester = await User.findById(accessRequest.requester);
      file.sharedWith.push({
        user: accessRequest.requester,
        email: requester?.email || 'Unknown',
        permission: accessRequest.permission
      });
      await file.save();
    }

    // Notify requester
    await Notification.create({
      recipient: accessRequest.requester,
      sender: req.user._id,
      type: 'approve',
      file: file._id,
      relatedId: accessRequest._id,
      message: `Your access request for "${file.originalName}" was approved.`
    });

    res.json({ message: 'Access request approved.', request: accessRequest });
  } catch (error) {
    console.error('Approve error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
};

// @desc    Reject an access request
// @route   POST /api/share/reject
exports.rejectAccess = async (req, res) => {
  try {
    const { requestId } = req.body;

    const accessRequest = await AccessRequest.findById(requestId);
    if (!accessRequest) {
      return res.status(404).json({ message: 'Access request not found.' });
    }

    // Only the file owner can reject
    if (accessRequest.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    accessRequest.status = 'rejected';
    await accessRequest.save();

    // Notify requester
    await Notification.create({
      recipient: accessRequest.requester,
      sender: req.user._id,
      type: 'reject',
      file: accessRequest.file,
      relatedId: accessRequest._id,
      message: `Your access request for a file was declined.`
    });

    res.json({ message: 'Access request rejected.', request: accessRequest });
  } catch (error) {
    console.error('Reject error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc    Get access requests for the current user's files
// @route   GET /api/share/requests/mine
exports.getMyRequests = async (req, res) => {
  try {
    const requests = await AccessRequest.find({ owner: req.user._id })
      .populate('requester', 'email')
      .populate('file', 'originalName fileType')
      .sort({ createdAt: -1 });

    res.json({ requests });
  } catch (error) {
    console.error('Get requests error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};
// @desc    Get files shared with the current user
// @route   GET /api/share/shared-with-me
exports.getFilesSharedWithMe = async (req, res) => {
  try {
    // 1. Get from approved AccessRequests
    const requests = await AccessRequest.find({ 
      requester: req.user._id,
      status: 'approved'
    })
    .populate({
      path: 'file',
      populate: { path: 'owner', select: 'email' }
    });

    // 2. Get from direct sharedWith (new method)
    const directShares = await File.find({
      'sharedWith.user': req.user._id
    }).populate('owner', 'email');

    // Combine and unique
    const fileMap = new Map();

    requests.forEach(r => {
      if (r.file) {
        const fileObj = r.file.toObject();
        const ownerEmail = fileObj.owner?.email || 'Unknown';
        fileMap.set(fileObj._id.toString(), {
          ...fileObj,
          ownerEmail: ownerEmail,
          sharedBy: ownerEmail
        });
      }
    });

    directShares.forEach(f => {
      if (f) {
        const fileObj = f.toObject();
        const ownerEmail = fileObj.owner?.email || 'Unknown';
        fileMap.set(fileObj._id.toString(), {
          ...fileObj,
          ownerEmail: ownerEmail,
          sharedBy: ownerEmail
        });
      }
    });

    const files = Array.from(fileMap.values()).sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt) : 0;
      const dateB = b.createdAt ? new Date(b.createdAt) : 0;
      return dateB - dateA;
    });

    res.json({ files });
  } catch (error) {
    console.error('Shared with me error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};
// @desc    Add a person to a file's shared list
// @route   POST /api/share/add-person
exports.addPersonToFile = async (req, res) => {
  try {
    const { fileId, email, permission = 'view' } = req.body;

    const file = await File.findById(fileId);
    if (!file) return res.status(404).json({ message: 'File not found.' });

    // Only owner can add people
    if (file.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    // Find user by email
    const User = require('../models/User');
    const userToAdd = await User.findOne({ email: email.toLowerCase() });
    if (!userToAdd) return res.status(404).json({ message: 'User not found.' });

    // Check if already shared
    const alreadyShared = file.sharedWith.find(s => s.user.toString() === userToAdd._id.toString());
    if (alreadyShared) return res.status(400).json({ message: 'Already shared with this user.' });

    file.sharedWith.push({
      user: userToAdd._id,
      email: userToAdd.email,
      permission
    });

    await file.save();

    // Notify recipient
    await Notification.create({
      recipient: userToAdd._id,
      sender: req.user._id,
      type: 'share',
      file: file._id,
      message: `${req.user.email} shared "${file.originalName}" with you.`
    });

    res.json({ message: `Shared with ${email}`, sharedWith: file.sharedWith });
  } catch (error) {
    console.error('Add person error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc    Remove a person from a file's shared list
// @route   POST /api/share/remove-person
exports.removePersonFromFile = async (req, res) => {
  try {
    const { fileId, userId } = req.body;

    const file = await File.findById(fileId);
    if (!file) return res.status(404).json({ message: 'File not found.' });

    // Only owner can remove people
    if (file.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    file.sharedWith = file.sharedWith.filter(s => s.user.toString() !== userId.toString());

    await file.save();
    res.json({ message: 'User removed access', sharedWith: file.sharedWith });
  } catch (error) {
    console.error('Remove person error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};
