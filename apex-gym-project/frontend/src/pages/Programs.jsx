import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { programsAPI, membershipsAPI } from '../utils/api';
import './Programs.css';

const Programs = () => {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(null);
  const [message, setMessage] = useState('');
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadPrograms();
  }, []);

  const loadPrograms = async () => {
    try {
      const response = await programsAPI.getAll();
      setPrograms(response.data);
    } catch (error) {
      console.error('Error loading programs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEnroll = async (programId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setEnrolling(programId);
    setMessage('');

    try {
      await membershipsAPI.enroll({ programId, duration: 3 });
      setMessage('Successfully enrolled in program! Check your dashboard.');
      setTimeout(() => setMessage(''), 5000);
    } catch (error) {
      setMessage(error.response?.data?.error || 'Enrollment failed. Please try again.');
    } finally {
      setEnrolling(null);
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      STRENGTH: 'linear-gradient(135deg, #FF3C00, #FFA500)',
      CONDITIONING: 'linear-gradient(135deg, #FFA500, #00FF85)',
      ATHLETICS: 'linear-gradient(135deg, #00FF85, #FF3C00)'
    };
    return colors[category] || colors.STRENGTH;
  };

  if (loading) {
    return <div className="loading">Loading programs...</div>;
  }

  return (
    <div className="programs-page">
      <section className="programs-hero">
        <h1>TRAINING PROGRAMS</h1>
        <p>Choose the program that matches your goals and start your transformation today</p>
      </section>

      {message && (
        <div className={`message ${message.includes('Success') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      <section className="programs-grid-section">
        <div className="programs-grid">
          {programs.map((program) => (
            <div key={program.id} className="program-card">
              <div 
                className="program-header" 
                style={{ background: getCategoryColor(program.category) }}
              >
                <span className="program-category">{program.category}</span>
                <span className="program-difficulty">{program.difficulty}</span>
              </div>
              <div className="program-body">
                <h3>{program.name}</h3>
                <p className="program-description">{program.description}</p>
                <div className="program-details">
                  <div className="detail-item">
                    <span className="detail-label">Duration</span>
                    <span className="detail-value">{program.duration}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Level</span>
                    <span className="detail-value">{program.difficulty}</span>
                  </div>
                </div>
                <div className="program-footer">
                  <span className="program-price">${program.price}</span>
                  <button
                    onClick={() => handleEnroll(program.id)}
                    disabled={enrolling === program.id}
                    className="btn btn-primary"
                  >
                    <span>
                      {enrolling === program.id ? 'Enrolling...' : 'Enroll Now'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Programs;
