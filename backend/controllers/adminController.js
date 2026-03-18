const File = require('../models/File');
const User = require('../models/User');
const AccessRequest = require('../models/AccessRequest');
const Notification = require('../models/Notification');
const fs = require('fs');
const path = require('path');

// @desc    Get all files (admin)
// @route   GET /api/admin/files
exports.getAllFiles = async (req, res) => {
  try {
    const files = await File.find()
      .populate('owner', 'email role')
      .sort({ createdAt: -1 });

    res.json({ files });
  } catch (error) {
    console.error('Admin get files error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};

// @desc    Delete any file (admin)
// @route   DELETE /api/admin/files/:id
exports.deleteFile = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({ message: 'File not found.' });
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

    res.json({ message: 'File deleted by admin.' });
  } catch (error) {
    console.error('Admin delete error:', error);
    res.status(500).json({ message: 'Server error during deletion.' });
  }
};

// @desc    Get platform statistics (admin)
// @route   GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalFiles = await File.countDocuments();

    // Recent uploads (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentUploads = await File.countDocuments({
      createdAt: { $gte: sevenDaysAgo },
    });

    // Total storage used
    const storageResult = await File.aggregate([
      { $group: { _id: null, totalSize: { $sum: '$size' } } },
    ]);
    const totalStorage = storageResult.length > 0 ? storageResult[0].totalSize : 0;

    const pendingRequests = await AccessRequest.countDocuments({ status: 'pending' });

    res.json({
      totalUsers,
      totalFiles,
      recentUploads,
      totalStorage,
      pendingRequests,
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ message: 'Server error fetching stats.' });
  }
};

// @desc    Get all users (admin)
// @route   GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    
    // Enrich users with file stats
    const usersWithStats = await Promise.all(users.map(async (user) => {
      const fileCount = await File.countDocuments({ owner: user._id });
      const storageResult = await File.aggregate([
        { $match: { owner: user._id } },
        { $group: { _id: null, totalSize: { $sum: '$size' } } }
      ]);
      const totalStorage = storageResult.length > 0 ? storageResult[0].totalSize : 0;
      
      return {
        ...user.toObject(),
        fileCount,
        totalStorage
      };
    }));

    res.json({ users: usersWithStats });
  } catch (error) {
    console.error('Admin get users error:', error);
    res.status(500).json({ message: 'Server error fetching users.' });
  }
};

// @desc    Update user role (admin)
// @route   PATCH /api/admin/users/:id/role
exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Prevent removing own admin status
    if (user._id.toString() === req.user._id.toString() && role !== 'admin') {
      return res.status(403).json({ message: 'You cannot remove your own admin role.' });
    }

    user.role = role;
    await user.save();

    res.json({ message: `User role updated to ${role}.`, user });
  } catch (error) {
    console.error('Update role error:', error);
    res.status(500).json({ message: 'Server error updating role.' });
  }
};

// @desc    Delete user and all their files (admin)
// @route   DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(403).json({ message: 'You cannot delete yourself.' });
    }

    // Find all files owned by this user
    const files = await File.find({ owner: userId });

    // Delete physical files
    for (const file of files) {
      const filePath = path.join(__dirname, '..', file.fileUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      // Delete associated access requests and notifications
      await AccessRequest.deleteMany({ file: file._id });
      await Notification.deleteMany({ file: file._id });
    }

    // Delete all file records
    await File.deleteMany({ owner: userId });

    // Delete the user
    await User.findByIdAndDelete(userId);

    res.json({ message: 'User and all associated data deleted successfully.' });
  } catch (error) {
    console.error('Admin delete user error:', error);
    res.status(500).json({ message: 'Server error during user deletion.' });
  }
};

// @desc    Get files for a specific user (admin)
// @route   GET /api/admin/users/:id/files
exports.getUserFiles = async (req, res) => {
  try {
    const files = await File.find({ owner: req.params.id })
      .populate('owner', 'email role')
      .sort({ createdAt: -1 });

    res.json({ files });
  } catch (error) {
    console.error('Admin get user files error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
};
