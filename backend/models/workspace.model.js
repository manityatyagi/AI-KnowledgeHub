import mongoose from "mongoose";


const workspaceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    members: [{
        userid: { type: String, required: true },
        role: { type: String, enum: ['admin','member'], required: true } 
    }]
}, {timestamps: true});

const Workspace = mongoose.model("Workspace", workspaceSchema);
export default Workspace