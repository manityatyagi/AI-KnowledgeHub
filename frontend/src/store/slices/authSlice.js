import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    user: User | null,
    isAuthenticated: false,
    isLoading: false,
    error: '' | null
}

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        loginStart: (state, action) => {
            state.isLoading = true,
            state.error = null
        },
        loginSuccess: (state, action) => {
            state.isLoading = false;
            state.error = null;
            state.user = action.payload;
            state.isAuthenticated = true;
        },
        loginFailure: (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
            state.user = null;
            state.isAuthenticated = false;
        },
        logout: (state, action) => {
            state.user = null;
            state.isAuthenticated = false;
            state.isLoading = false;
            state.error = null;
        },
        clearError: (state) => {
            state.error = null;
        },
        setUser: (state, action) => {
            state.user = action.payload;
            state.isAuthenticated = true; 
        },
    },
});

export const { loginStart, loginFailure, loginSuccess, logout, clearError, setUser } = authSlice.actions

export default authSlice.reducer;