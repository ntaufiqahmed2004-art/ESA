import React, { useState } from 'react';
import axios from 'axios';
import '../styles/StudentProjectForm.css';

export default function StudentProjectForm({ studentId, onSuccess }) {
  const [formData, setFormData] = useState({
    projectName: '',
    description: '',
    projectCategory: '',
    requiredFunding: '',
    teamSize: '',
    venue: '',
    githubLink: ''
  });

  const [files, setFiles] = useState({
    ppt: null,
    video: null,
    verificationPdf: null
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const { name, files: fileList } = e.target;
    if (fileList && fileList[0]) {
      setFiles(prev => ({
        ...prev,
        [name]: fileList[0]
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const formDataObj = new FormData();
      
      // Add form fields
      formDataObj.append('projectName', formData.projectName);
      formDataObj.append('description', formData.description);
      formDataObj.append('projectCategory', formData.projectCategory);
      formDataObj.append('requiredFunding', formData.requiredFunding);
      formDataObj.append('teamSize', formData.teamSize);
      formDataObj.append('venue', formData.venue);
      formDataObj.append('githubLink', formData.githubLink);
      formDataObj.append('studentId', studentId);

      // Add files
      if (files.ppt) formDataObj.append('ppt', files.ppt);
      if (files.video) formDataObj.append('video', files.video);
      if (files.verificationPdf) formDataObj.append('verificationPdf', files.verificationPdf);

      const response = await axios.post(
        'http://localhost:8080/api/projects',
        formDataObj,
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      );

      setSuccess('✓ Project submitted successfully!');
      
      // Reset form
      setFormData({
        projectName: '',
        description: '',
        projectCategory: '',
        requiredFunding: '',
        teamSize: '',
        venue: '',
        githubLink: ''
      });
      setFiles({
        ppt: null,
        video: null,
        verificationPdf: null
      });

      // Clear file inputs
      document.querySelectorAll('input[type="file"]').forEach(input => {
        input.value = '';
      });

      if (onSuccess) {
        setTimeout(onSuccess, 1500);
      }
    } catch (e) {
      console.error('Submit error:', e);
      setError(e.response?.data || 'Failed to submit project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="student-project-form">
      <h2>Submit Your Project</h2>
      
      {error && <div className="form-error">{error}</div>}
      {success && <div className="form-success">{success}</div>}

      <form onSubmit={handleSubmit} className="form-container">
        {/* Basic Info */}
        <div className="form-section">
          <h3>Project Details</h3>
          
          <div className="form-group">
            <label>Project Name *</label>
            <input
              type="text"
              name="projectName"
              value={formData.projectName}
              onChange={handleInputChange}
              required
              placeholder="Enter project name"
            />
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              required
              placeholder="Describe your project (what it does, why it matters)"
              rows="4"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category</label>
              <select name="projectCategory" value={formData.projectCategory} onChange={handleInputChange}>
                <option value="">Select a category</option>
                <option value="AI/ML">AI/ML</option>
                <option value="Web Development">Web Development</option>
                <option value="Mobile App">Mobile App</option>
                <option value="Cloud">Cloud</option>
                <option value="Blockchain">Blockchain</option>
                <option value="IoT">IoT</option>
                <option value="Data Science">Data Science</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Required Funding ($)</label>
              <input
                type="number"
                name="requiredFunding"
                value={formData.requiredFunding}
                onChange={handleInputChange}
                placeholder="e.g., 50000"
                min="0"
                step="0.01"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Team Size</label>
              <input
                type="text"
                name="teamSize"
                value={formData.teamSize}
                onChange={handleInputChange}
                placeholder="e.g., 3 members"
              />
            </div>

            <div className="form-group">
              <label>Venue/Location *</label>
              <input
                type="text"
                name="venue"
                value={formData.venue}
                onChange={handleInputChange}
                required
                placeholder="e.g., IIT Delhi, Virtual"
              />
            </div>
          </div>

          <div className="form-group">
            <label>GitHub Repository Link</label>
            <input
              type="url"
              name="githubLink"
              value={formData.githubLink}
              onChange={handleInputChange}
              placeholder="https://github.com/..."
            />
          </div>
        </div>

        {/* Files */}
        <div className="form-section">
          <h3>Project Files</h3>

          <div className="form-group">
            <label>Presentation (PPT/PDF)</label>
            <input
              type="file"
              name="ppt"
              onChange={handleFileChange}
              accept=".ppt,.pptx,.pdf"
            />
            <small>Max 50MB</small>
          </div>

          <div className="form-group">
            <label>Pitch Video</label>
            <input
              type="file"
              name="video"
              onChange={handleFileChange}
              accept="video/*"
            />
            <small>Max 500MB - Show your project in action</small>
          </div>

          <div className="form-group">
            <label>Verification Document (Email proof)</label>
            <input
              type="file"
              name="verificationPdf"
              onChange={handleFileChange}
              accept=".pdf,.jpg,.jpeg,.png"
            />
            <small>Proof that you're organizing/part of this project</small>
          </div>
        </div>

        {/* Submit */}
        <button type="submit" disabled={loading} className="submit-button">
          {loading ? '⏳ Submitting...' : '🚀 Submit Project'}
        </button>
      </form>
    </div>
  );
}
