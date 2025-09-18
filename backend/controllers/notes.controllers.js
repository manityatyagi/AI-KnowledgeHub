import { Workspace } from "../models/workspace.model.js";
import { Note } from "../models/note.model.js";

const getNotes = async(req, res) => {
    try {
        const { userId } = req.body;
        const workspaceId = req.user;
        const workspace = await Workspace.findOne({ _id: workspaceId });
        
        if(!workspace.members.includes(userId)) {
            return res.status(403).json({
                message: "User doesn't belong to the workspace"
            });
        }

        const notes = await Note.find({}).populate("title content createdBy");
        const isWorkspaceCorrect = await notes.some(n => n.workspaceId.toString() === workspaceId.toString());
        if(!notes && !isWorkspaceCorrect) {
            return res.status(402).json({
                message: "Could't find the notes for the specific workspace ID"
            });
        }

       res.status(200).json({
          message: "Got all notes successfully"
       });
    } catch (error) {
        console.error(error.message);
        return res.status(500);
    }
}

const createNote = async(req, res) => {
    try {
        const { title, content } = req.body;
        const workspaceId = req.params.id;
        const userId = req.user._id;

        if(!title || !title.length === 0) {
            return res.status(402).json({
                message: "Title is required with proper length"
            });
        }
        if(await Note.findById({ workspaceId: workspaceId })) {
            return res.status(401).json({
                message: "Note already exists"
            });
        }

        const note = await Note.create({
            title: title,
            content: content,
            workspaceId: workspaceId,
            createdBy: userId,
            lastEditedBy: userId
        });

        if(!note) {
           return res.status(403).json({
                message: "Unable to create note"
            })
        }

        res.status(201).json({
            message: "Created note successfully"
        });

    } catch (error) {
        console.error(error.message);
        return res.status(500);
    }
}

const updateNotes = async(req, res) => {
    try {
        const { title, content } = req.body;
        const noteId = req.params.id;
        const userId = req.user.id;
        if(!noteId) {
            return res.status(401).json({
                message: "Note Id is required"
            });
        }

        const workspace = await Workspace.findById({ members: { userId: userId }}).populate("name members");
        const note = await Note.findById({ _id: noteId }).select("-content")
                         .populate("lastEditedBy createdBy");

        if(!note || !note.some(m => m.workspaceId.toString === workspace._id.toString())) {
             return res.status(403).json({
                message: "Either note doesn't exist or user doesn't belong to the workspace where note belongs"
            });
        }

        note.title = title;
        note.content = content || null;
        await note.save();
       
        res.status(201).json({
            title: note.title,
            content: note.content || null,
            ...note
        });  
    } catch (error) {
        console.error(error.message);
        return res.status(500);
    }
}

const deleteNote = async(req, res) => {
    try {
        const userId = req.user.id;
        const noteId = req.params.id;

        if(!await Workspace.findById({ members: { userId: userId , role: userId.role }}) 
               && !await Note.findById({ createdBy: userId })) {
            return res.status(403).json({
                message: "User doesn't have power to delete the note"
            });
        }

      const noteToDelete = await Note.findByIdAndDelete({ _id: noteId });
      if(!noteToDelete) {
        return res.status(403).json({
            message: "Note doesn't exist"
        });
      } 

      res.status(201).json({
        message: "Note deleted Succssfully"
      });
    } catch (error) {
        console.error(error.message);
        return res.status(500);
    }
}

export { deleteNote, updateNotes, createNote, getNotes }