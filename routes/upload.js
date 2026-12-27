
const axios = require('axios');
const express = require('express');
const multer = require('multer');
const router = express.Router();
const fs = require('fs');
const pdf = require('pdf-parse');
const path = require('path');

const chunkText = require('../utils/chunkText');
const Document = require('../models/Document');
const authMiddleware = require('../middleware/authMiddleware');

// =====================================
// UPLOAD DIRECTORY
// =====================================

const uploadDir = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// =====================================
// MULTER STORAGE
// =====================================

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },

  filename: function (req, file, cb) {
    const safeName = file.originalname.replace(
      /[^a-zA-Z0-9._-]/g,
      '_'
    );

    cb(null, Date.now() + '-' + safeName);
  }
});

const upload = multer({ storage: storage });

// =====================================
// UPLOAD PDF
// POST /api/upload
// =====================================

router.post(
  '/',
  authMiddleware,
  upload.single('pdf'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          message: 'No file uploaded'
        });
      }

      // Read PDF
      const dataBuffer = fs.readFileSync(req.file.path);

      // Extract PDF text
      const pdfData = await pdf(dataBuffer);
      const extractedText = pdfData.text;

      // Create chunks
      const chunks = chunkText(extractedText);

      // Save document in MongoDB
      const newDocument = new Document({
        user: req.user._id,
        fileName: req.file.filename,
        extractedText: extractedText,
        chunks: chunks
      });

      await newDocument.save();

      // Send chunks to AI service
      try {
        const chunksForEmbedding = chunks.map(
          (chunkText, index) => ({
            text: chunkText,
            page: 1,
            chunk: index,
            document: req.file.filename
          })
        );

        await axios.post(
                    `${process.env.AI_URL || 'http://127.0.0.1:8000'}/embed`,
          {
            chunks: chunksForEmbedding
          }
        );

      } catch (embedErr) {
        console.error(
          'Embedding failed:',
          embedErr.message
        );
      }

      return res.status(200).json({
        message: 'File uploaded, processed, and saved successfully',
        documentId: newDocument._id,
        chunkCount: chunks.length,
        fileName: req.file.filename
      });

    } catch (err) {
      console.error('Upload Error:', err);

      return res.status(500).json({
        message: 'Something went wrong',
        error: err.message
      });
    }
  }
);

// =====================================
// DELETE PDF
// DELETE /api/upload/:id
// =====================================

router.delete(
  '/:id',
  authMiddleware,
  async (req, res) => {
    try {
      const documentId = req.params.id;

      // Validate MongoDB ID
      if (!/^[a-f\d]{24}$/i.test(documentId)) {
        return res.status(400).json({
          message: 'Invalid document ID'
        });
      }

      // Find document owned by logged-in user
      const document = await Document.findOne({
        _id: documentId,
        user: req.user._id
      });

      if (!document) {
        return res.status(404).json({
          message: 'Document not found'
        });
      }

      // Get safe PDF file path
      const filePath = path.join(
        uploadDir,
        path.basename(document.fileName)
      );

      // Delete physical PDF
      try {
        await fs.promises.unlink(filePath);
      } catch (fileErr) {
        if (fileErr.code !== 'ENOENT') {
          throw fileErr;
        }
      }

      // Delete MongoDB record
      await Document.deleteOne({
        _id: document._id,
        user: req.user._id
      });

      return res.status(200).json({
        message: 'PDF deleted successfully',
        documentId: document._id
      });

    } catch (err) {
      console.error('PDF Delete Error:', err);

      return res.status(500).json({
        message: 'Failed to delete PDF',
        error: err.message
      });
    }
  }
);

// =====================================
// EXPORT ROUTER
// =====================================

module.exports = router;
