import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/Landing.css';

const Splash = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => navigate('/landing'), 1800);
    return () => clearTimeout(t);
  }, [navigate]);

  return (
    <div className="splash-root">
      <div className="splash-card card">
        <h1 className="splash-logo">TITAN<span className="accent">ESA</span></h1>
        <p className="splash-sub">Empowering student projects — connect, submit, collaborate.</p>
      </div>
    </div>
  );
};

export default Splash;
