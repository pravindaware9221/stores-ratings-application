import { useState, useEffect } from 'react';
import api from '../api/axios';
import './AdminDashboard.css';

function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      // Fetch users count
      const usersRes = await api.get('/users', { params: { limit: 1 } });
      const totalUsers = usersRes.data.pagination.total;

      // Fetch stores count
      const storesRes = await api.get('/stores', { params: { limit: 1 } });
      const totalStores = storesRes.data.pagination.total;

      // Calculate total ratings from stores data
      const allStoresRes = await api.get('/stores', { params: { limit: 100 } });
      const totalRatings = allStoresRes.data.data.reduce(
        (sum, store) => sum + (store.totalRatings || 0),
        0
      );

      setStats({ totalUsers, totalStores, totalRatings });
    } catch (err) {
      setError('Failed to load dashboard data.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="spinner spinner-lg"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container animate-fade-in">
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Overview of your store rating platform</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid" id="admin-stats">
        <div className="stat-card stat-card-purple" id="stat-users">
          <div className="stat-card-glow"></div>
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalUsers}</div>
            <div className="stat-label">Total Users</div>
          </div>
          <div className="stat-decoration">
            <svg viewBox="0 0 100 40" preserveAspectRatio="none">
              <path d="M0,35 Q25,10 50,25 T100,15" stroke="currentColor" fill="none" strokeWidth="2" opacity="0.3" />
            </svg>
          </div>
        </div>

        <div className="stat-card stat-card-blue" id="stat-stores">
          <div className="stat-card-glow"></div>
          <div className="stat-icon">🏪</div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalStores}</div>
            <div className="stat-label">Total Stores</div>
          </div>
          <div className="stat-decoration">
            <svg viewBox="0 0 100 40" preserveAspectRatio="none">
              <path d="M0,20 Q30,5 50,30 T100,20" stroke="currentColor" fill="none" strokeWidth="2" opacity="0.3" />
            </svg>
          </div>
        </div>

        <div className="stat-card stat-card-cyan" id="stat-ratings">
          <div className="stat-card-glow"></div>
          <div className="stat-icon">⭐</div>
          <div className="stat-content">
            <div className="stat-value">{stats.totalRatings}</div>
            <div className="stat-label">Total Ratings</div>
          </div>
          <div className="stat-decoration">
            <svg viewBox="0 0 100 40" preserveAspectRatio="none">
              <path d="M0,30 Q20,10 50,20 T100,10" stroke="currentColor" fill="none" strokeWidth="2" opacity="0.3" />
            </svg>
          </div>
        </div>
      </div>

      <div className="dashboard-info glass-card">
        <h3>📋 Quick Actions</h3>
        <p>Use the navigation to manage users and stores. You can add new users, create stores, and monitor the platform activity.</p>
        <div className="dashboard-actions">
          <a href="/admin/users" className="btn btn-secondary">
            <span>👥</span> Manage Users
          </a>
          <a href="/admin/stores" className="btn btn-secondary">
            <span>🏪</span> Manage Stores
          </a>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
