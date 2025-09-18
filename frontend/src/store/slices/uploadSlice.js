import { createSlice } from '@reduxjs/toolkit';


const initialState = {
  uploadedFiles: [],
  isUploading: false,
  progress: 0,
  currentFileProgress: {},
  error: null,
};

const uploadsSlice = createSlice({
  name: 'uploads',
  initialState,
  reducers: {
    setIsUploading: (state, action) => {
      state.isUploading = action.payload;
      if (!action.payload) {
        state.progress = 0;
        state.currentFileProgress = {};
      }
    },
    setProgress: (state, action) => {
      state.progress = action.payload;
    },
    setFileProgress: (state, action) => {
      const { fileName, progress } = action.payload;
      state.currentFileProgress[fileName] = progress;
      const files = Object.values(state.currentFileProgress);
      if (files.length > 0) {
        state.progress = files.reduce((sum, p) => sum + p, 0) / files.length;
      }
    },
    setUploadedFiles: (state, action) => {
      state.uploadedFiles = action.payload;
    },
    addUploadedFile: (state, action) => {
      state.uploadedFiles.push(action.payload);
      delete state.currentFileProgress[action.payload.originalName];
    },
    uploadFailed: (state, action) => {
      const { fileName, error } = action.payload;
      state.error = `Upload failed for ${fileName}: ${error}`;
      delete state.currentFileProgress[fileName];
    },
    clearError: (state) => {
      state.error = null;
    },
    removeUploadedFile: (state, action) => {
      state.uploadedFiles = state.uploadedFiles.filter(file => file._id !== action.payload);
    },
  },
});

export const {
  setIsUploading,
  setProgress,
  setFileProgress,
  setUploadedFiles,
  addUploadedFile,
  uploadFailed,
  clearError,
  removeUploadedFile,
} = uploadsSlice.actions;

export default uploadsSlice.reducer;