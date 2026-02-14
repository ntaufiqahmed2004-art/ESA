import React, { useState } from 'react';
import axios from 'axios';
import '../styles/Login.css';
import { Link, useNavigate } from 'react-router-dom';

const Login = ({ setAuth }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      // We will create this endpoint in Java next
      const response = await axios.post('http://localhost:8080/api/auth/login', {
        email, password
      });

      const user = response.data; // Should contain { id, role: 'STUDENT' or 'COMPANY', fullName: '...' }
      
      // Save info to browser memory
      localStorage.setItem('userId', user.id);
      localStorage.setItem('userRole', user.role);
      localStorage.setItem('userName', user.fullName);
      
      setAuth(user.role); // Update App.jsx state
      
      // Navigate to dashboard after successful login
      navigate('/dashboard');
    } catch (error) {
      alert("Invalid Email or Password");
    }
  };

  return (
    <div className="login-container">
      <form className="card login-card" onSubmit={handleLogin}>
        <h2>Welcome Back, Titan</h2>
        <input type="email" placeholder="Email" onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" className="login-btn">Login</button>
        <p className="auth-footer">
  Already have an account? <Link to="/login">Login here</Link>
</p>
      </form>
    </div>
  );
};

export default Login;