import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import axios from '../../api/axios';

const Dashboard = () => {
  const [workspaces, setWorkspaces] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const user = useSelector(state => state.auth.user);

  useEffect(() => {
    const fetchWorkspaces = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get('/workspaces');
        setWorkspaces(response.data);
        setError(null);
      } catch (err) {
        setError('Failed to load workspaces. Please try again.');
        console.error('Error fetching workspaces:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWorkspaces();
  }, []);

  if (isLoading) {
    return <div className="loading">Loading your workspaces...</div>;
  }

  if (error) {
    return <div className="error-container">{error}</div>;
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Welcome, {user?.name || 'User'}!</h1>
        <p>Manage your workspaces and documents</p>
      </header>

      <section className="workspace-section">
        <div className="section-header">
          <h2>Your Workspaces</h2>
          <button className="create-button">Create New Workspace</button>
        </div>

        {workspaces.length === 0 ? (
          <div className="empty-state">
            <p>You don't have any workspaces yet. Create your first workspace to get started!</p>
          </div>
        ) : (
          <div className="workspace-grid">
            {workspaces.map(workspace => (
              <div key={workspace._id} className="workspace-card">
                <h3>{workspace.name}</h3>
                <p>{workspace.description}</p>
                <div className="workspace-meta">
                  <span>{workspace.documents?.length || 0} documents</span>
                  <span>Created: {new Date(workspace.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="workspace-actions">
                  <button className="view-button">View</button>
                  <button className="edit-button">Edit</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="recent-activity">
        <h2>Recent Activity</h2>
        <div className="activity-list">
          <p>No recent activity to display.</p>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;