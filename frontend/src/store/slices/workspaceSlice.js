import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    currentWorkspace: null,
    workspaces: [],
    members: [],
    isLoading: false | null,
    error: '' | null
}

const workspaceSlice = createSlice({
    name: 'workspace',
    initialState,
    reducers: {
        setCurrentWorkspace: (state, action) => {
            state.currentWorkspace = action.payload;
        },
        setWorkspaces: (state, action) => {
            state.workspaces = action.payload;
        },
        addWorkspace: (state, action) => {
            state.workspaces.push(action.payload);
        },
        updateWorkspace: (state, action) => {
            const index = state.workspaces.findIndex(ws => ws._id === action.payload.id);
            if (index !== -1) {
              state.workspaces[index] = { ...state.workspaces[index], ...action.payload.updates };
            }
            if (state.currentWorkspace && state.currentWorkspace._id === action.payload.id) {
              state.currentWorkspace = { ...state.currentWorkspace, ...action.payload.updates };
            }
        },
        deleteWorkspace: (state, action) => {
            state.workspaces = state.workspaces.filter(ws => ws._id !== action.payload);
            if (state.currentWorkspace?._id === action.payload) {
              state.currentWorkspace = null;
            }
        },
        setMembers: (state, action) => {
            if (state.currentWorkspace) {
              state.currentWorkspace.members = action.payload;
            }
        },
        inviteMember: (state, action) => {
            if (state.currentWorkspace) {
              const memberExists = state.currentWorkspace.members.some(member => member._id === action.payload._id);
              if (!memberExists) {
                state.currentWorkspace.members.push(action.payload);
              }
            }
        },
        removeMember: (state, action) => { 
            if (state.currentWorkspace) {
              state.currentWorkspace.members = state.currentWorkspace.members.filter(
                member => member._id !== action.payload
              );
            }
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
    },
});

export const { setCurrentWorkspace, 
               setWorkspaces, 
               addWorkspace, 
               deleteWorkspace, 
               updateWorkspace,
               setMembers,
               inviteMember,
               removeMember,
               setLoading,
               clearError,
               setError 
} = workspaceSlice.actions;

export default workspaceSlice.reducer;
            
