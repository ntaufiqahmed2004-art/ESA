import React, { useState } from 'react';
import axios from 'axios';
import '../styles/ProjectDetailPage.css';
import MessageChat from '../components/MessageChat';

export default function ProjectDetailPage({ project, onBack, onInvest, currentUserId, userRole }) {
  const [investing, setInvesting] = useState(false);
  const [investAmount, setInvestAmount] = useState('');
  const [investError, setInvestError] = useState('');
  const [investSuccess, setInvestSuccess] = useState('');
  const [showChat, setShowChat] = useState(false);

  const handleInvest = async () => {
    if (!investAmount || parseFloat(investAmount) <= 0) {
      setInvestError('Please enter a valid investment amount');
      return;
    }
    
    setInvesting(true);
    setInvestError('');
    setInvestSuccess('');
    
    try {
      // Update project status to FUNDED and include investment details
      const updated = { ...project, status: 'FUNDED' };
      await axios.put(`http://localhost:8080/api/projects/${project.id}`, updated, {
        params: {
          companyId: currentUserId,
          investmentAmount: investAmount
        }
      });
      
      setInvestSuccess('✓ Investment recorded successfully! Student has been notified.');
      setInvestAmount('');
      
      // Notify parent component
      if (onInvest) onInvest(project.id);
      
      setTimeout(() => {
        setInvestSuccess('');
      }, 3000);
    } catch (e) {
      console.error('Investment error:', e);
      setInvestError('Failed to process investment. Please try again.');
    } finally {
      setInvesting(false);
    }
  };

  if (!project) return <div className="project-detail-empty">Project not found</div>;

  return (
    <div className="project-detail-page">
      <button className="back-button" onClick={onBack}>← Back</button>
      
      <div className="detail-container">
        {/* Left Side: Media Section */}
        <div className="detail-media-section">
          {/* PPT Viewer */}
          {project.pptUrl && (
            <div className="media-item ppt-viewer">
              <h3>Presentation (PPT)</h3>
              <iframe
                src={project.pptUrl}
                title="Project Presentation"
                className="ppt-frame"
                allowFullScreen
              ></iframe>
              <a href={project.pptUrl} target="_blank" rel="noopener noreferrer" className="download-link">
                📥 Download PPT
              </a>
            </div>
          )}

          {/* Video Player */}
          {project.videoUrl && (
            <div className="media-item video-player">
              <h3>Pitch Video</h3>
              <video
                src={project.videoUrl}
                controls
                className="video-frame"
                controlsList="nodownload"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          )}

          {/* Verification PDF */}
          {project.verificationEmailUrl && (
            <div className="media-item pdf-viewer">
              <h3>Verification Document</h3>
              <iframe
                src={project.verificationEmailUrl}
                title="Verification Document"
                className="pdf-frame"
              ></iframe>
              <a href={project.verificationEmailUrl} target="_blank" rel="noopener noreferrer" className="download-link">
                📥 Download PDF
              </a>
            </div>
          )}
        </div>

        {/* Right Side: Project Info & Investment */}
        <div className="detail-info-section">
          {/* Project Header */}
          <div className="project-header">
            <h1 className="project-title">{project.projectName}</h1>
            <div className="project-status" style={{ background: project.status === 'FUNDED' ? '#10b981' : '#f59e0b' }}>
              {project.status}
            </div>
          </div>

          {/* Project Description */}
          <div className="info-block">
            <h3>Project Description</h3>
            <p>{project.description || 'No description provided'}</p>
          </div>

          {/* Project Details Grid */}
          <div className="info-grid">
            {project.projectCategory && (
              <div className="info-item">
                <label>Category</label>
                <p>{project.projectCategory}</p>
              </div>
            )}
            {project.requiredFunding && (
              <div className="info-item">
                <label>Required Funding</label>
                <p className="funding-amount">${parseFloat(project.requiredFunding).toLocaleString()}</p>
              </div>
            )}
            {project.teamSize && (
              <div className="info-item">
                <label>Team Size</label>
                <p>{project.teamSize}</p>
              </div>
            )}
            {project.venue && (
              <div className="info-item">
                <label>Location/Venue</label>
                <p>{project.venue}</p>
              </div>
            )}
            {project.githubLink && (
              <div className="info-item">
                <label>GitHub Repository</label>
                <a href={project.githubLink} target="_blank" rel="noopener noreferrer" className="github-link">
                  View on GitHub →
                </a>
              </div>
            )}
          </div>

          {/* Tech Stack Display */}
          {project.techStack && (
            <div className="tech-stack-section">
              <h3>Tech Stack</h3>
              <div className="tech-stack-tags">
                {project.techStack.split(',').map((tech, idx) => (
                  <span key={idx} className="tech-tag">{tech.trim()}</span>
                ))}
              </div>
            </div>
          )}

          {/* Student Information */}
          {project.student && (
            <div className="student-info-block">
              <h3>Student Information</h3>
              <div className="student-card">
                <div className="student-avatar">
                  {project.student.fullName ? project.student.fullName[0] : 'S'}
                </div>
                <div className="student-details">
                  <p className="student-name">{project.student.fullName || 'Unknown'}</p>
                  {project.student.collegeName && (
                    <p className="student-college">📚 {project.student.collegeName}</p>
                  )}
                  {project.student.registrationNumber && (
                    <p className="student-reg">🆔 {project.student.registrationNumber}</p>
                  )}
                  {project.student.email && (
                    <p className="student-email">
                      📧 <a href={`mailto:${project.student.email}`}>{project.student.email}</a>
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Investment Section */}
          <div className="investment-section">
            <h3>Investment</h3>
            <div className="investment-form">
              <input
                type="number"
                placeholder="Enter investment amount ($)"
                value={investAmount}
                onChange={(e) => setInvestAmount(e.target.value)}
                disabled={investing}
                className="invest-input"
                min="0"
                step="0.01"
              />
              <button
                onClick={handleInvest}
                disabled={investing || !investAmount || parseFloat(investAmount) <= 0}
                className="invest-button"
              >
                {investing ? '⏳ Processing...' : '💰 Invest in this Project'}
              </button>
            </div>

            {investError && <div className="error-message">{investError}</div>}
            {investSuccess && <div className="success-message">{investSuccess}</div>}
          </div>

          {/* Messages Section */}
          {userRole === 'COMPANY' && currentUserId && (
            <div className="messages-section">
              <h3>💬 Chat with Student</h3>
              <button
                onClick={() => setShowChat(!showChat)}
                className="toggle-chat-button"
              >
                {showChat ? '▼ Hide Chat' : '▶ Open Chat'}
              </button>
              {showChat && (
                <div style={{ marginTop: '12px' }}>
                  <MessageChat
                    projectId={project.id}
                    currentUserId={currentUserId}
                    otherUserId={project.student?.id}
                    currentUserRole="COMPANY"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
