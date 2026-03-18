const express = require('express');
const {
  getSharedFile,
  requestAccess,
  approveAccess,
  rejectAccess,
  getMyRequests,
  addPersonToFile,
  removePersonFromFile,
} = require('../controllers/shareController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/share/requests/mine - must be before :fileId route
router.get('/requests/mine', authMiddleware, getMyRequests);

// GET /api/share/shared-with-me - requires auth
router.get('/shared-with-me', authMiddleware, require('../controllers/shareController').getFilesSharedWithMe);

// GET /api/share/:fileId - optionally authenticated
router.get('/:fileId', optionalAuth, getSharedFile);

// POST /api/share/request - requires auth
router.post('/request', authMiddleware, requestAccess);

// POST /api/share/approve - requires auth
router.post('/approve', authMiddleware, approveAccess);

// POST /api/share/reject - requires auth
router.post('/reject', authMiddleware, rejectAccess);

// POST /api/share/add-person - requires auth
router.post('/add-person', authMiddleware, addPersonToFile);

// POST /api/share/remove-person - requires auth
router.post('/remove-person', authMiddleware, removePersonFromFile);

// Optional auth middleware - attaches user if token present, but doesn't fail
function optionalAuth(req, res, next) {
  const jwt = require('jsonwebtoken');
  const User = require('../models/User');

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    User.findById(decoded.id)
      .select('-password')
      .then((user) => {
        req.user = user;
        next();
      })
      .catch(() => next());
  } catch {
    next();
  }
}

module.exports = router;
