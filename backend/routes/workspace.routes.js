import express from 'express';
import { createWorkspace, getWorkspaces, getWorkspaceById, updateWorkspace, deleteWorkspace } from '../controllers/workspace.controllers.js';
import { verifyToken } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/', verifyToken, createWorkspace);
router.get('/', verifyToken, getWorkspaces);
router.get('/:id', verifyToken, getWorkspaceById);
router.put('/:id', verifyToken, updateWorkspace);
router.delete('/:id', verifyToken, deleteWorkspace);

export default router;