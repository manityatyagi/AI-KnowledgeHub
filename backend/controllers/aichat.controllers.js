import { User } from "../models/user.model.js";
import { Workspace } from "../models/workspace.model.js";

const AIChat = async(req, res) => {
    try {
        const { message } = req.body;
        const { WorkspaceId } = req.params.workspaceId;
        const userId = req.user._id;

        const workspace = await Workspace.findOne({ _id: WorkspaceId }).select('+name +members'); 
        if(!Array.isArray(workspace.members) && !workspace.members.some(m => m.members.includes(userId))) {
            return res.status(403).json({
                message: "User is not the member of workspace"
            });
        }

        if(!req.body.message || typeof req.body.message == 'string' || req.body.messag.trim().length() === 0) {
            return res.status(400).json({
                message: 'Bad Request Error'
            });
        }

        const user = await User.findById({ userId }).select('+username +email').
                      populate('email aiCredits isActive');
        if(user.aiCredits < 1 && user.aiCredits == 0) {
            return res.status(402).json({
                message: "Payment required"
            })
        }
        
        const result = await AIChatservice.getAnswer(
            message.trim(),
            WorkspaceId,
            userId
        );

        user.aiCredits -= 2
        await user.save();

        res.json({
          success: true,
          answer: response.answer,
          sources: response.sources
      });
    } catch (error) {
        console.error("AI controller error:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

export default AIChat;