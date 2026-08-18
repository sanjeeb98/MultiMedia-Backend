const express = require('express');
const {
  uploadFile,
  searchFiles,
  getFileById,
  deleteFile,
  getMyFiles,
} = require('../controllers/fileController');
const { authenticate } = require('../middleware/auth');
const { upload, handleMulterError } = require('../middleware/upload');
const { searchValidation } = require('../middleware/validate');

const router = express.Router();

router.use(authenticate);

/**
 * @openapi
 * /upload:
 *   post:
 *     tags: [Files]
 *     summary: Upload a multimedia file
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               tags:
 *                 type: string
 *                 description: Comma-separated tags
 *     responses:
 *       201:
 *         description: File uploaded
 */
router.post('/upload', upload.single('file'), handleMulterError, uploadFile);

/**
 * @openapi
 * /search:
 *   get:
 *     tags: [Files]
 *     summary: Search files by keyword
 *     parameters:
 *       - in: query
 *         name: query
 *         schema: { type: string }
 *         description: Search keywords (file name, tags)
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, enum: [relevance, views, date] }
 *       - in: query
 *         name: fileType
 *         schema: { type: string, enum: [image, video, audio, pdf] }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Search results ranked by relevance
 */
router.get('/search', searchValidation, searchFiles);

/**
 * @openapi
 * /files:
 *   get:
 *     tags: [Files]
 *     summary: List current user's files
 *     responses:
 *       200:
 *         description: User files
 */
router.get('/files', getMyFiles);

/**
 * @openapi
 * /files/{id}:
 *   get:
 *     tags: [Files]
 *     summary: Get file by ID (increments view count)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: File details
 *       404:
 *         description: File not found
 */
router.get('/files/:id', getFileById);

/**
 * @openapi
 * /files/{id}:
 *   delete:
 *     tags: [Files]
 *     summary: Delete a file
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: File deleted
 */
router.delete('/files/:id', deleteFile);

module.exports = router;
