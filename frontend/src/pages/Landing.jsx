import React from 'react';
import { Link } from 'react-router-dom';
import '../styles/Landing.css';

const Landing = () => {
  return (
    <div className="landing-root">
      <div className="landing-card card">
        <h1 className="landing-title">Welcome to <span className="accent">TITANESA</span></h1>
        <p className="landing-sub">Choose how you'd like to continue</p>

        <div className="landing-actions">
          <Link to="/register" className="landing-btn primary">Register</Link>
          <Link to="/login" className="landing-btn light">Login</Link>
        </div>

        <small className="landing-note">Students submit projects — Companies can review and fund.</small>
      </div>
    </div>
  );
};

export default Landing;
