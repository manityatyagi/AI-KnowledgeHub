import { User } from "../models/user.model.js";
import Workspace from "../models/workspace.model.js";
import { getAnswer } from "../services/AIChatservice.js";

const AIChat = async (req, res) => {
  try {
    const { message } = req.body;
    const WorkspaceId = req.params.workspaceId;
    const userId = req.user?.id || req.user?._id;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ message: 'Bad Request Error' });
    }

    const workspace = await Workspace.findById(WorkspaceId).select('+name +members');
    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found' });
    }
    if (!Array.isArray(workspace.members) || !workspace.members.some(m => m.toString() === String(userId))) {
      return res.status(403).json({ message: 'User is not a member of the workspace' });
    }

    const user = await User.findById(userId).select('+username +email +aiCredits +isActive');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    if (!user.aiCredits || user.aiCredits < 1) {
      return res.status(402).json({ message: 'Payment required' });
    }

    const result = await getAnswer(message.trim(), WorkspaceId);
    user.aiCredits = Math.max(0, (user.aiCredits || 0) - 2);
    await user.save();

    return res.json({
      success: true,
      answer: result.answer,
      sources: result.sourceDocuments,
    });
  } catch (error) {
    console.error('AI controller error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export default AIChat;