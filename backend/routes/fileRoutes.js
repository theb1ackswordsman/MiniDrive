const express = require('express');
const { 
  uploadFile, 
  getMyFiles, 
  deleteFile, 
  toggleShare,
  toggleStar,
  toggleTrash,
  downloadFile
} = require('../controllers/fileController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// POST /api/files/upload
router.post('/upload', upload.single('file'), uploadFile);

// GET /api/files/myfiles
router.get('/myfiles', getMyFiles);

// DELETE /api/files/:id
router.delete('/:id', deleteFile);

// POST /api/files/share/:id
router.post('/share/:id', toggleShare);

// POST /api/files/star/:id
router.post('/star/:id', toggleStar);

// POST /api/files/trash/:id
router.post('/trash/:id', toggleTrash);

// GET /api/files/download/:id
router.get('/download/:id', downloadFile);

// GET /api/files/storage-stats
router.get('/storage-stats', require('../controllers/fileController').getStorageStats);

module.exports = router;
