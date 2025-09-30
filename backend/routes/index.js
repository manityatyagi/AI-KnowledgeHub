import express from 'express';
import authRoutes from './auth.routes.js';
import workspaceRoutes from './workspace.routes.js';
import documentRoutes from './document.routes.js';
import aiChatRoutes from './aichat.routes.js';
// import imagekitRoutes from '../services/imagekit.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/workspaces', workspaceRoutes);
router.use('/documents', documentRoutes);
router.use('/ai-chat', aiChatRoutes);
// router.use('/imagekit', imagekitRoutes);

export default router;