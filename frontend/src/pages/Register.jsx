import React, { useState } from 'react';
import axios from 'axios';
import '../styles/Auth.css';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [role, setRole] = useState('STUDENT');
  const [formData, setFormData] = useState({
    fullName: '', email: '', password: '',
    collegeName: '', regNumber: '',
    companyName: '', companyLocation: ''
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Sending data to our Java Backend
      const response = await axios.post('http://localhost:8080/api/auth/register', {
        ...formData,
        role: role
      });
      alert(response.data); // "User registered successfully!"
      // Navigate to login after successful registration
      navigate('/login');
    } catch (error) {
      console.error(error);
      alert("Registration failed. Check if Backend is running.");
    }
  };

  return (
    <div className="auth-container">
      <form className="card form-box" onSubmit={handleSubmit}>
        <h2>Join the Titans</h2>
        <div className="role-toggle">
          <button type="button" className={`role-btn ${role === 'STUDENT' ? 'active' : ''}`} onClick={() => setRole('STUDENT')}>Student</button>
          <button type="button" className={`role-btn ${role === 'COMPANY' ? 'active' : ''}`} onClick={() => setRole('COMPANY')}>Company</button>
        </div>

        <input name="fullName" type="text" placeholder="Full Name" onChange={handleChange} required />
        <input name="email" type="email" placeholder="Email Address" onChange={handleChange} required />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} required />

        {role === 'STUDENT' ? (
          <>
            <input name="collegeName" type="text" placeholder="College Name" onChange={handleChange} required />
            <input name="regNumber" type="text" placeholder="College Register Number" onChange={handleChange} required />
          </>
        ) : (
          <>
            <input name="companyName" type="text" placeholder="Company Name" onChange={handleChange} required />
            <input name="companyLocation" type="text" placeholder="Company Location" onChange={handleChange} required />
          </>
        )}

        <button type="submit" className="submit-btn">Create Account</button>
      </form>
    </div>
  );
};

export default Register;