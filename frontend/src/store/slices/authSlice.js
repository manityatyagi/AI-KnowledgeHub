import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        loginStart: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        loginSuccess: (state, action) => {
            state.isLoading = false;
            state.error = null;
            const { token, username, email } = action.payload || {};
            state.user = { name: username || '', email: email || '' };
            state.token = token || null;
            state.isAuthenticated = Boolean(token);
            if (token) {
                localStorage.setItem('authtoken', token);
            }
        },
        loginFailure: (state, action) => {
            state.isLoading = false;
            state.error = action.payload || 'Authentication failed';
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
        },
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            state.isLoading = false;
            state.error = null;
            localStorage.removeItem('authtoken');
        },
        clearError: (state) => {
            state.error = null;
        },
        setUser: (state, action) => {
            state.user = action.payload;
            state.isAuthenticated = true;
        },
        updateUser: (state, action) => {
            state.user = action.payload;
        },
    },
});

export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const { loginStart, loginFailure, loginSuccess, logout, clearError, setUser, updateUser } = authSlice.actions;

export default authSlice.reducer;