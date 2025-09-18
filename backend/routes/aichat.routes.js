import express from 'express';
import { sendMessage, getMessages } from '../controllers/aichat.controllers.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/message', verifyToken, sendMessage);
router.get('/messages', verifyToken, getMessages);

export default router;