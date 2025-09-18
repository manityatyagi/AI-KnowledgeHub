import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import SocketStatus from '../SocketStatus';

const AppLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(state => state.auth.user);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="app-layout">
      <SocketStatus />
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>AI Document Assistant</h2>
        </div>
        
        <div className="user-info">
          <div className="avatar">
            {user?.name?.charAt(0) || 'U'}
          </div>
          <div className="user-details">
            <h3>{user?.name || 'User'}</h3>
            <p>{user?.email || 'user@example.com'}</p>
          </div>
        </div>
        
        <nav className="main-nav">
          <ul>
            <li>
              <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>
                <span className="icon">📊</span>
                <span>Dashboard</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/documents" className={({ isActive }) => isActive ? 'active' : ''}>
                <span className="icon">📄</span>
                <span>Documents</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/chat" className={({ isActive }) => isActive ? 'active' : ''}>
                <span className="icon">💬</span>
                <span>AI Chat</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/settings" className={({ isActive }) => isActive ? 'active' : ''}>
                <span className="icon">⚙️</span>
                <span>Settings</span>
              </NavLink>
            </li>
          </ul>
        </nav>
        
        <div className="sidebar-footer">
          <button className="logout-button" onClick={handleLogout}>
            <span className="icon">🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>
      
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;