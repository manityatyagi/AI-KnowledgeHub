import { Workspace } from "../models/workspace.model.js";
import { User } from "../models/user.model.js";

const createWorkspace = async(req, res) => {
    try {
        const { name } = req.body;
        const userId = req.user.id;
        if(!name) {
            return res.status(401).json({
                message: "Name is required for workspace"
            });
        }

        if(await Workspace.findOne({ members: [userId]})) {
            return res.status(403).json({
                message: "Workspace already exists"
            });
        }
        
        const newWorkspace = await Workspace.create({
            name: name,
            createdBy: userId,
            members: [
                {userId: userId},
                {role: 'admin'}
            ]
        });
        if(!newWorkspace) {
            return res.status(404).json({
                message: "Couldn't create a new workspace"
            });
        }
        await newWorkspace.save()

        res.status(200).json({
            name: newWorkspace.name,
            createdBy: newWorkspace.createdBy,
            ...newWorkspace
        });
    } catch (error) {
        return res.status(500);
        console.error("Failed to created workspace", error);
    }
}

const getWorkspaces = async(req, res) => {
    try {
        const { userId } = req.user.id;
        const workspaces = await Workspace.find({ createdBy: userId });
        if(!workspaces.members.some((m) => m.userId.toString() === userId.toString())) {
            return res.status(402).json({
                message: "User is not the member of workspaces"
            });
        }
            
        res.status(200).json({
            message: "Got all the workspaces successfully"
        });
    } catch (error) {
        console.error("Failed to get workspaces", error);
        return res.status(500);
    }
}

const getWorkspace = async(req, res) => {
    try {
       const Id = req.params.id;
       const workspace = await Workspace.findOne({ _id: Id }).
                               select('+name +createdBy').populate('createdBy members').
                               sort({ createdAt: -1 });
       if(!workspace) {
         return res.status(402).json({
            message: "Unable to find the workspace"
         });
       }   
       
       res.status(200).json({
         name: workspace.name,
         createdBy: workspace.createdBy,
         members: [
            {userId: workspace.userId},
            {role: workspace.role}
         ]
       });
    } catch (error) {
        console.error(error.message);
        return res.status(500);
    }
}

const inviteOnWorkspace = async(req, res) => {
    try {
        const { email } = req.body;
        const userId = req.user.id;
        const userWorkspace = await Workspace.findOne({ _id: userId});

        const isAdmin = userWorkspace.members.some((m) => m.role === 'admin');
        if(!isAdmin) {
           return res.status(402).json({
              message: "User doesn't have admin role"
           });
        }

        const userExisting = await User.findOne({ email: email }).
                                select("+username +isActive");
        if(!userExisting) {
            return res.status(403).json({
                message: "Invalid credentials"
            });
        }

        const invited = await Workspace.findByIdAndUpdate({ createdBy: userId },
                            { $set: { members: { userId: userExisting._id , role: 'admin'} } },
                            { new: true });
        if(!invited) {
            return res.status(403).json({
                message: "Cannot add the person"
            });
        } 

        res.status(200).json({
            message: "Invited person successfully",
            ...invited 
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500)
    }
}

const deleteFromWorkspace = async(req, res) => {
    try {
        const userId = req.user.id;
        const memberId = req.body;

        const workspace = await Workspace.findById({ _id: userId }).select("+members");
        if(!workspace.members.filter(m => m.role === 'admin')) {
            return res.status(401).json({
                message: "User doesn't have admin role"
            });
        }

        if(!workspace.members.filter(m => m.includes(memberId.toString()))) {
            return res.status(402).json({
                message: "User is not present in members list"
            });
        }
       
        const deletedMemberFromWorkspace = await Workspace.findByIdAndDelete({ _id: userId },
                          { $pull: { members: memberId } });

        res.status(200).json({
            message: "Deleted member successfully",
            ...deletedMemberFromWorkspace
        });
    } catch (error) {
        console.error(error.message);
        return res.status(500);
    }
}

export { createWorkspace, deleteFromWorkspace, inviteOnWorkspace, getWorkspace, getWorkspaces }