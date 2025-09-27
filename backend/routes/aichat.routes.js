import express from 'express';
import AIChat from '../controllers/aichat.controllers.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/message', verifyToken, AIChat);
router.get('/messages', verifyToken, AIChat);
router.get('/messages/:workspaceId', verifyToken, AIChat);

export default router;