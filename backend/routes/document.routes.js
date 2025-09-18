import express from 'express';
import { getDocuments, uploadDocument, getDocumentById, deleteDocument } from '../controllers/document.controllers.js';
import { verifyToken } from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/multer.middleware.js';

const router = express.Router();

router.get('/', verifyToken, getDocuments);
router.post('/upload', verifyToken, upload.single('document'), uploadDocument);
router.get('/:id', verifyToken, getDocumentById);
router.delete('/:id', verifyToken, deleteDocument);

export default router;