import express from 'express';
import { createWorkspace, getWorkspaces, getWorkspace, inviteOnWorkspace, deleteFromWorkspace } from '../controllers/workspace.controllers.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/', verifyToken, createWorkspace);
router.get('/', verifyToken, getWorkspaces);
router.get('/:id', verifyToken, getWorkspace);
router.put('/:id', verifyToken, inviteOnWorkspace);
router.delete('/:id', verifyToken, deleteFromWorkspace);

export default router;