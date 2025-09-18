import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    currentDocument: document | null,
    documents: [] | null,
    isSaving: false,
    content: '' | null,
    collaborators: [] | null
}

const documentSlice = createSlice({
    name: 'document',
    initialState,
    reducers: {
        setCurrrentDocument: (state, action) => {
            state.currentDocument = action.payload
        },
        setDocumetns: (state, action) => {
            state.documents = action.payload
        },
        updateDocuments: (state, action) => {
            if(state.currentDocument) {
                state.currentDocument.content = action.payload
            }
        },
        setIsSaving: (state, action) => {
            state.isSaving = action.payload;
        },
        setCollaborators: (state, action) => {
            state.collaborators = action.payload;
        },
        addCollaborator: (state, action) => {
            const collaboratorExists = state.collaborators.some(
              collaborator => collaborator._id === action.payload._id
            );
            if (!collaboratorExists) {
              state.collaborators.push(action.payload);
            }
        },
        removeCollaborator: (state, action) => {
            state.collaborators = state.collaborators.filter(
              collaborator => collaborator._id !== action.payload
            );
        },
        setLoading: (state, action) => {
            state.isLoading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        },
        clearError: (state) => {
            state.error = null;
        },
    }
});

export const { setCurrrentDocument,
               setDocumetns, 
               updateDocuments, 
               setIsSaving,
               setCollaborators, 
               addCollaborator, 
               removeCollaborator,
               setLoading,
               setError,
               clearError
} = documentSlice.actions;

export default documentSlice.reducer;