import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { statsAPI } from '../utils/api';
import './Home.css';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalMembers: 0, activePrograms: 0, activeMemberships: 0 });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await statsAPI.get();
      setStats(response.data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate('/programs');
    } else {
      navigate('/register');
    }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="fade-in">
            PUSH YOUR
            <span>LIMITS</span>
            BEYOND
          </h1>
          <p className="fade-in">
            Experience elite fitness training with state-of-the-art equipment, expert trainers, 
            and a community that drives you to achieve the impossible.
          </p>
          <div className="cta-buttons fade-in">
            <button onClick={handleGetStarted} className="btn btn-primary">
              <span>Start Free Trial</span>
            </button>
            <Link to="/programs" className="btn btn-secondary">
              View Programs
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features section">
        <h2 className="section-title">WHY CHOOSE APEX</h2>
        <div className="features-grid">
          <div className="feature-card fade-in">
            <div className="feature-icon">💪</div>
            <h3>Elite Equipment</h3>
            <p>Train with cutting-edge machines and premium free weights from the world's leading fitness brands.</p>
          </div>
          <div className="feature-card fade-in">
            <div className="feature-icon">🏆</div>
            <h3>Expert Trainers</h3>
            <p>Work with certified professionals who have competed at national and international levels.</p>
          </div>
          <div className="feature-card fade-in">
            <div className="feature-icon">⚡</div>
            <h3>24/7 Access</h3>
            <p>Train on your schedule with round-the-clock facility access and on-demand virtual coaching.</p>
          </div>
          <div className="feature-card fade-in">
            <div className="feature-icon">🎯</div>
            <h3>Custom Programs</h3>
            <p>Personalized training plans tailored to your goals, fitness level, and body composition.</p>
          </div>
          <div className="feature-card fade-in">
            <div className="feature-icon">🧘</div>
            <h3>Recovery Zone</h3>
            <p>Optimize your results with sauna, ice baths, massage therapy, and recovery technology.</p>
          </div>
          <div className="feature-card fade-in">
            <div className="feature-icon">📱</div>
            <h3>Smart Tracking</h3>
            <p>Monitor your progress with our mobile app featuring AI-powered analytics and nutrition guidance.</p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="stats-grid">
          <div className="stat-item">
            <h2>{stats.totalMembers.toLocaleString()}+</h2>
            <p>Active Members</p>
          </div>
          <div className="stat-item">
            <h2>50+</h2>
            <p>Expert Trainers</p>
          </div>
          <div className="stat-item">
            <h2>200+</h2>
            <p>Weekly Classes</p>
          </div>
          <div className="stat-item">
            <h2>15</h2>
            <p>Years Experience</p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section section">
        <h2>READY TO TRANSFORM?</h2>
        <p>
          Join thousands of athletes who have already unlocked their full potential. 
          Start your journey today with a free trial and experience the APEX difference.
        </p>
        <button onClick={handleGetStarted} className="btn btn-primary">
          <span>Get Started Now</span>
        </button>
      </section>
    </div>
  );
};

export default Home;
