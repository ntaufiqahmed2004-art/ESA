import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import CompanyDashboard from './pages/CompanyDashboard';
import SocialFeed from './pages/SocialFeed';
import Splash from './pages/Splash';
import Landing from './pages/Landing';
import './styles/App.css';

function App() {
  const [role, setRole] = useState(localStorage.getItem('userRole'));

  // Function to call after successful login
  const handleAuth = (userRole) => {
    setRole(userRole);
  };

  const logout = () => {
    localStorage.clear();
    setRole(null);
  };

  return (
    <Router>
      <div className="App">
        {role && (
          <button onClick={logout} className="logout-btn">
            Logout
          </button>
        )}

        <Routes>
          {/* Public Routes */}
          <Route 
            path="/login" 
            element={!role ? <Login setAuth={handleAuth} /> : <Navigate to="/dashboard" />} 
          />
          <Route 
            path="/register" 
            element={!role ? <Register /> : <Navigate to="/dashboard" />} 
          />

          {/* Protected Dashboard Route */}
          <Route 
            path="/dashboard" 
            element={
              role === 'STUDENT' ? <StudentDashboard /> : 
              role === 'COMPANY' ? <CompanyDashboard /> : 
              <Navigate to="/login" />
            } 
          />

          {/* New splash/landing flow */}
          <Route path="/" element={<Splash />} />
          <Route path="/landing" element={<Landing />} />
          <Route path="/social" element={<SocialFeed />} />
          <Route path="/company" element={<CompanyDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;