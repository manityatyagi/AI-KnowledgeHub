import mongoose from "mongoose";

const ContentBlockSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['paragraph', 'heading', 'bulletList', 'listItem', 'codeBlock', 'image', 'divider'], // Define allowed types
    default: 'paragraph'
  },
  content: {
    type: mongoose.Schema.Types.Mixed, 
    required: true
  },
  attrs: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {}
  }
});

const notesSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    content: {
        type: [ContentBlockSchema],
        required: true,
        default: []
    },  
    workspaceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Workspace",
        required: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    lastEditedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    }
}, {timestamps: true});

const Note = mongoose.model("Note", notesSchema);
export default Note