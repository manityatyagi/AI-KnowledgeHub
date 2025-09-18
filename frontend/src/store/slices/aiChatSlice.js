import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  messages: [],
  isLoading: false,
  error: null
};

const aiChatSlice = createSlice({
  name: 'aiChat',
  initialState,
  reducers: {
    fetchMessagesStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchMessagesSuccess: (state, action) => {
      state.isLoading = false;
      state.messages = action.payload;
    },
    fetchMessagesFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    addTempMessage: (state, action) => {
      state.messages.push({ ...action.payload, isTemp: true });
    },
    replaceTempMessage: (state, action) => {
      const tempIndex = state.messages.findIndex(msg => msg.isTemp);
      if (tempIndex !== -1) {
        state.messages.splice(tempIndex, 1, action.payload);
      } else {
        state.messages.push(action.payload);
      }
    },
    removeTempMessage: (state) => {
      state.messages = state.messages.filter(msg => !msg.isTemp);
    },
    clearMessages: (state) => {
      state.messages = [];
    }
  }
});

export const {
  fetchMessagesStart,
  fetchMessagesSuccess,
  fetchMessagesFailure,
  addMessage,
  addTempMessage,
  replaceTempMessage,
  removeTempMessage,
  clearMessages
} = aiChatSlice.actions;

// Selectors
export const selectMessages = (state) => state.aiChat.messages;
export const selectChatLoading = (state) => state.aiChat.isLoading;
export const selectChatError = (state) => state.aiChat.error;

export default aiChatSlice.reducer;