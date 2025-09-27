import mongoose from 'mongoose';

const DocumentSchema = new mongoose.Schema({
  originalName: {
    type: String,
    required: true,
    trim: true
  },
  storedName: {
    type: String,
    required: true,
    unique: true
  },
  mimeType: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  storagePath: {
    type: String,
    required: true
  },
  workspaceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Workspace',
    required: true,
    index: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  summary: {
    type: String,
    default: ''
  },
  pageCount: {
    type: Number,
    default: 0
  },
  errorMessage: {
    type: String,
    default: ''
  }
}, {
  timestamps: true 
});

DocumentSchema.index({ workspaceId: 1, status: 1 });

const Document = mongoose.model('Document', DocumentSchema);
export default Document