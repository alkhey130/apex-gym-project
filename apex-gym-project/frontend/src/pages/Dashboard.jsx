import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { membershipsAPI } from '../utils/api';
import './Dashboard.css';

const Dashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    loadMemberships();
  }, [isAuthenticated, navigate]);

  const loadMemberships = async () => {
    try {
      const response = await membershipsAPI.getMy();
      setMemberships(response.data);
    } catch (error) {
      console.error('Error loading memberships:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isActive = (endDate) => {
    return new Date(endDate) > new Date();
  };

  if (loading) {
    return <div className="loading">Loading your dashboard...</div>;
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>WELCOME BACK, {user?.firstName?.toUpperCase()}!</h1>
        <p>Track your progress and manage your training programs</p>
      </div>

      <div className="dashboard-content">
        <section className="memberships-section">
          <div className="section-header">
            <h2>YOUR PROGRAMS</h2>
            <button 
              onClick={() => navigate('/programs')} 
              className="btn btn-secondary"
            >
              Browse More Programs
            </button>
          </div>

          {memberships.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🏋️</div>
              <h3>No Active Programs</h3>
              <p>You haven't enrolled in any programs yet. Start your journey today!</p>
              <button 
                onClick={() => navigate('/programs')} 
                className="btn btn-primary"
              >
                <span>Explore Programs</span>
              </button>
            </div>
          ) : (
            <div className="memberships-grid">
              {memberships.map((membership) => (
                <div 
                  key={membership.id} 
                  className={`membership-card ${isActive(membership.end_date) ? 'active' : 'expired'}`}
                >
                  <div className="membership-header">
                    <h3>{membership.name}</h3>
                    <span className={`status-badge ${membership.status}`}>
                      {isActive(membership.end_date) ? 'ACTIVE' : 'EXPIRED'}
                    </span>
                  </div>
                  
                  <div className="membership-body">
                    <p className="membership-category">
                      <strong>Category:</strong> {membership.category}
                    </p>
                    <p className="membership-difficulty">
                      <strong>Level:</strong> {membership.difficulty}
                    </p>
                    <p className="membership-description">{membership.description}</p>
                  </div>

                  <div className="membership-dates">
                    <div className="date-item">
                      <span className="date-label">Started</span>
                      <span className="date-value">{formatDate(membership.start_date)}</span>
                    </div>
                    <div className="date-item">
                      <span className="date-label">Expires</span>
                      <span className="date-value">{formatDate(membership.end_date)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="stats-section-dashboard">
          <h2>YOUR STATS</h2>
          <div className="stats-grid-dashboard">
            <div className="stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-content">
                <h3>{memberships.length}</h3>
                <p>Total Programs</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🔥</div>
              <div className="stat-content">
                <h3>{memberships.filter(m => isActive(m.end_date)).length}</h3>
                <p>Active Programs</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">⏱️</div>
              <div className="stat-content">
                <h3>
                  {memberships.filter(m => isActive(m.end_date)).length > 0 
                    ? Math.ceil((new Date(memberships[0]?.end_date) - new Date()) / (1000 * 60 * 60 * 24))
                    : 0}
                </h3>
                <p>Days Remaining</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
