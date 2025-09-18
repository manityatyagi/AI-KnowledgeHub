import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import workspaceReducer from './slices/workspaceSlice';
import aiChatReducer from './slices/aiChatSlice';

const store = configureStore({
    reducer: {
        auth: authReducer,
        workspace: workspaceReducer,
        aiChat: aiChatReducer
    }
});

export default store;