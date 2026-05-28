import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getServiceRequests, getProjects, getNotifications } from '../api';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    requests: 0,
    projects: 0,
    notifications: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reqs, projs, notifs] = await Promise.all([
          getServiceRequests(),
          getProjects(),
          getNotifications(),
        ]);
        setStats({
          requests: reqs.data.length,
          projects: projs.data.length,
          notifications: notifs.data.filter(n => !n.is_read).length,
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="dashboard">
      <h1>Welcome, {user?.first_name || user?.username}!</h1>
      <p className="role-badge">Role: {user?.role}</p>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{stats.requests}</h3>
          <p>Service Requests</p>
        </div>
        <div className="stat-card">
          <h3>{stats.projects}</h3>
          <p>Projects</p>
        </div>
        <div className="stat-card">
          <h3>{stats.notifications}</h3>
          <p>Unread Notifications</p>
        </div>
      </div>

      <div className="dashboard-sections">
        <section className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <a href="/service-requests/new" className="action-btn">New Service Request</a>
            <a href="/projects" className="action-btn">View Projects</a>
            {user?.role === 'volunteer' && (
              <a href="/volunteer-profile" className="action-btn">Update Profile</a>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
