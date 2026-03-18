const express = require('express');
const { 
  getAllFiles, 
  deleteFile, 
  getStats, 
  getAllUsers, 
  updateUserRole, 
  deleteUser 
} = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// All routes require authentication + admin role
router.use(authMiddleware);
router.use(roleMiddleware('admin'));

// GET /api/admin/files
router.get('/files', getAllFiles);

// DELETE /api/admin/files/:id
router.delete('/files/:id', deleteFile);

// GET /api/admin/stats
router.get('/stats', getStats);

// GET /api/admin/users
router.get('/users', getAllUsers);

// PATCH /api/admin/users/:id/role
router.patch('/users/:id/role', updateUserRole);

// DELETE /api/admin/users/:id
router.delete('/users/:id', deleteUser);

// GET /api/admin/users/:id/files
router.get('/users/:id/files', (req, res, next) => {
  const { getUserFiles } = require('../controllers/adminController');
  getUserFiles(req, res, next);
});

module.exports = router;
