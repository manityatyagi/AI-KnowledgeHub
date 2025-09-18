import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  conversations: {},
  activeChatKey: null,
  isLoading: false,
  error: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setActiveConversation: (state, action) => {
      state.activeChatKey = action.payload;
    },
    addMessage: (state, action) => {
      const { chatKey, message } = action.payload;
      if (!state.conversations[chatKey]) {
        state.conversations[chatKey] = [];
      }
      state.conversations[chatKey].push(message);
    },
    clearConversation: (state, action) => {
      state.conversations[action.payload] = [];
    },
    setIsLoading: (state, action) => {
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

export const {
  setActiveConversation,
  addMessage,
  clearConversation,
  setIsLoading,
  setError,
  clearError,
} = chatSlice.actions;

export default chatSlice.reducer;
    