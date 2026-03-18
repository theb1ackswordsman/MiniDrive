const File = require('../models/File');
const AccessRequest = require('../models/AccessRequest');
const fs = require('fs');
const path = require('path');

// @desc    Upload a file
// @route   POST /api/files/upload
exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded.' });
    }

    const file = await File.create({
      filename: req.file.filename,
      originalName: req.file.originalname,
      fileUrl: `/uploads/${req.file.filename}`,
      fileType: req.file.mimetype,
      size: req.file.size,
      owner: req.user._id,
    });

    res.status(201).json({
      message: 'File uploaded successfully.',
      file,
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Server error during file upload.' });
  }
};

// @desc    Toggle star status for a file
// @route   POST /api/files/star/:id
exports.toggleStar = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ message: 'File not found.' });
    if (file.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    file.isStarred = !file.isStarred;
    await file.save();

    res.json({ message: file.isStarred ? 'Added to Starred' : 'Removed from Starred', isStarred: file.isStarred });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc    Toggle trash status (soft delete)
// @route   POST /api/files/trash/:id
exports.toggleTrash = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ message: 'File not found.' });
    if (file.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized.' });
    }

    file.isTrashed = !file.isTrashed;
    await file.save();

    res.json({ message: file.isTrashed ? 'Moved to Trash' : 'Restored from Trash', isTrashed: file.isTrashed });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc    Get current user's files with filtering
// @route   GET /api/files/myfiles
exports.getMyFiles = async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = { owner: req.user._id };

    if (category === 'starred') {
      query.isStarred = true;
      query.isTrashed = false;
    } else if (category === 'trash') {
      query.isTrashed = true;
    } else if (category === 'recent') {
      query.isTrashed = false;
    } else {
      // Default: My Drive
      query.isTrashed = false;
    }

    if (search) {
      query.originalName = { $regex: search, $options: 'i' };
    }

    const files = await File.find(query)
      .populate('owner', 'email')
      .populate('sharedWith.user', 'email')
      .sort({ createdAt: -1 });
    
    // Map to include ownerEmail for easier frontend access
    const filesWithEmail = files.map(f => {
      const fileObj = f.toObject();
      return {
        ...fileObj,
        ownerEmail: fileObj.owner?.email || 'Unknown'
      };
    });

    res.json({ files: filesWithEmail });
  } catch (error) {
    console.error('Get files error:', error);
    res.status(500).json({ message: 'Server error fetching files.' });
  }
};

// @desc    Delete a file permanently (owner only)
// @route   DELETE /api/files/:id
exports.deleteFile = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({ message: 'File not found.' });
    }

    // Check ownership
    if (file.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this file.' });
    }

    // Delete physical file
    const filePath = path.join(__dirname, '..', file.fileUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete associated access requests
    await AccessRequest.deleteMany({ file: file._id });

    // Delete file record
    await File.findByIdAndDelete(req.params.id);

    res.json({ message: 'File deleted permanently.' });
  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({ message: 'Server error during file deletion.' });
  }
};

// @desc    Toggle sharing for a file
// @route   POST /api/files/share/:id
exports.toggleShare = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({ message: 'File not found.' });
    }

    if (file.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to share this file.' });
    }

    file.isShared = !file.isShared;
    await file.save();

    const shareLink = file.isShared ? `/share/${file._id}` : null;

    res.json({
      message: file.isShared ? 'File sharing enabled.' : 'File sharing disabled.',
      isShared: file.isShared,
      shareLink,
    });
  } catch (error) {
    console.error('Share error:', error);
    res.status(500).json({ message: 'Server error during sharing.' });
  }
};

// @desc    Get storage usage statistics
// @route   GET /api/files/storage-stats
exports.getStorageStats = async (req, res) => {
  try {
    const files = await File.find({ owner: req.user._id });
    const totalSize = files.reduce((acc, file) => acc + file.size, 0);
    const limit = 15 * 1024 * 1024 * 1024; // 15GB in bytes

    res.json({
      used: totalSize,
      limit,
      percent: Math.min(Math.round((totalSize / limit) * 100), 100)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error.' });
  }
};
// @desc    Download a file
// @route   GET /api/files/download/:id
exports.downloadFile = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ message: 'File not found.' });

    // Check access (owner or sharedWith)
    const isOwner = file.owner.toString() === req.user._id.toString();
    const isShared = file.sharedWith.some(s => s.user.toString() === req.user._id.toString());

    if (!isOwner && !isShared && !file.isShared) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const filePath = path.join(__dirname, '..', file.fileUrl);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File content not found.' });
    }

    res.download(filePath, file.originalName);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

