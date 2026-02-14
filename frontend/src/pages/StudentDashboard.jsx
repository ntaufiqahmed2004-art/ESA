import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Home, PlusSquare, Search, X, Upload, FileText, User } from 'lucide-react';
import '../styles/StudentDashboard.css';

// --- SUB-COMPONENTS (Moved outside to prevent Hook errors) ---
const HomeFeed = ({ posts }) => (
  <div className="posts-grid">
    {posts && posts.length > 0 ? (
      posts.map((post) => (
        <div key={post.id} className="post-card">
          <div className="post-header">
            <div className="author-circle">
              {post.authorName ? post.authorName[0].toUpperCase() : 'T'}
            </div>
            <div className="author-info">
              <p className="author-name">{post.authorName || 'Anonymous'}</p>
              <p className="author-role">{post.authorRole || 'STUDENT'}</p>
            </div>
          </div>
          <div className="post-content">
            <p className="post-text">{post.content}</p>
            {post.imageUrl && <img src={post.imageUrl} alt="post" className="post-image" />}
          </div>
        </div>
      ))
    ) : (
      <p className="no-posts">No posts available. Check your backend!</p>
    )}
  </div>
);

const StudentDashboard = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [posts, setPosts] = useState([]);
  const [userName, setUserName] = useState('');
  
  // Modal & Loading States
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(''); 
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    const storedName = localStorage.getItem('userName');
    setUserName(storedName || 'Titan User');
    
    if (activeTab === 'home') {
      fetchPosts();
    }
  }, [activeTab]);

  const fetchPosts = async () => {
    try {
      const res = await axios.get('http://localhost:8080/api/posts');
      setPosts(res.data);
    } catch (err) {
      console.error("Error fetching posts:", err);
    }
  };

  // --- CLOUDINARY UPLOAD HELPER ---
  const uploadToCloudinary = async (file) => {
    if (!file) return "";
    
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", "titan_preset"); 

    try {
      const res = await axios.post("https://api.cloudinary.com/v1_1/dbtppblf4/upload", data);
      return res.data.secure_url;
    } catch (error) {
      console.error("Cloudinary Error:", error);
      return "";
    }
  };

  // --- SUBMISSION HANDLERS ---
  const handleNormalPost = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const file = e.target.image.files[0];
      const imageUrl = await uploadToCloudinary(file);
      
      await axios.post('http://localhost:8080/api/posts', {
        authorName: userName,
        authorRole: 'STUDENT',
        content: e.target.content.value,
        imageUrl: imageUrl
      });
      
      setShowModal(false);
      fetchPosts();
      alert("Post created!");
    } catch (err) {
      alert("Post failed: Check your CORS or Backend");
    } finally {
      setLoading(false);
    }
  };

  const handleProjectSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    let uid = localStorage.getItem('userId');
    const userRole = localStorage.getItem('userRole');
    const userName = localStorage.getItem('userName');
    
    console.log('Project Submit Debug:', { uid, userRole, userName });
    
    if (!uid || !userRole || userRole !== 'STUDENT') {
      setLoading(false);
      alert("Please login as a STUDENT first");
      navigate('/login');
      return;
    }

    try {
      // Gather file references
      const pptFile = e.target.ppt.files[0];
      const videoFile = e.target.video.files[0];
      const pdfFile = e.target.verificationPdf.files[0];
      
      // Validate that all required files are selected
      if (!pptFile || !videoFile || !pdfFile) {
        alert("Please select all required files: PPT, Video, and Verification PDF");
        setLoading(false);
        return;
      }

      // Build multipart form
      const form = new FormData();
      form.append('projectName', e.target.title.value);
      form.append('description', e.target.desc.value);
      form.append('githubLink', e.target.github.value || '');
      form.append('projectCategory', e.target.category.value || '');
      form.append('requiredFunding', e.target.funding.value ? e.target.funding.value : '0');
      form.append('studentId', String(uid));
      
      // Append files
      if (pptFile) form.append('ppt', pptFile);
      if (videoFile) form.append('video', videoFile);
      if (pdfFile) form.append('verificationPdf', pdfFile);

      console.log('Sending project submission to backend');
      const res = await axios.post('http://localhost:8080/api/projects', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      console.log('Project saved successfully:', res.data);
      setShowModal(false);
      alert("Project submitted successfully!");
      
      // Reset form
      e.target.reset();
    } catch (err) {
      console.error('Project submission error:', err);
      alert("Submission failed: " + (err.response?.data || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="student-dashboard">
      <header className="navbar">
        <div className="nav-left">
          <h1 className="logo" onClick={() => setActiveTab('home')} style={{cursor:'pointer'}}>
            TITAN<span>ESA</span>
          </h1>
        </div>
        
        <div className="nav-center">
          <div className="search-container">
            <Search size={18} />
            <input type="text" placeholder="Search projects..." />
          </div>
        </div>

        <div className="nav-right">
          <div className={`nav-item ${activeTab === 'home' ? 'active' : ''}`} onClick={() => setActiveTab('home')}>
            <Home size={20} /><span>Home</span>
          </div>
          <div className={`nav-item ${activeTab === 'submit' ? 'active' : ''}`} onClick={() => setActiveTab('submit')}>
            <PlusSquare size={20} /><span>Post</span>
          </div>
          <div className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
            <User size={20} /><span>{userName.split(' ')[0]}</span>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        {activeTab === 'home' && <HomeFeed posts={posts} />}
        
        {activeTab === 'submit' && (
          <div className="submit-choice">
            <div className="choice-card" onClick={() => {setModalType('normal'); setShowModal(true)}}>
              <h3>📝 Normal Post</h3>
              <p>Share updates with the community</p>
            </div>
            <div className="choice-card blue" onClick={() => {setModalType('project'); setShowModal(true)}}>
              <h3>🚀 Project Submission</h3>
              <p>Send project to companies for funding</p>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="placeholder-container">
            <h2>User Profile</h2>
            <p>Name: {userName}</p>
            <button onClick={() => {localStorage.clear(); navigate('/login')}} className="logout-btn">Logout</button>
          </div>
        )}
      </main>

      {/* --- MODAL LOGIC --- */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <X className="close-icon" onClick={() => setShowModal(false)} />
            
            {modalType === 'normal' ? (
              <form onSubmit={handleNormalPost}>
                <h2>Create Post</h2>
                <textarea name="content" placeholder="Share your thoughts..." required />
                <label className="file-label"><Upload size={16}/> Upload Image (Optional)</label>
                <input type="file" name="image" accept="image/*" />
                <button type="submit" disabled={loading}>
                  {loading ? "Processing..." : "Post"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleProjectSubmit}>
                <h2>Submit Project</h2>
                <input name="title" placeholder="Project Name" required />
                <select name="category" required>
                  <option value="">Select Category</option>
                  <option value="AI">AI/ML</option>
                  <option value="Web3">Web3</option>
                  <option value="SaaS">SaaS</option>
                  <option value="Hardware">Hardware</option>
                </select>
                <textarea name="desc" placeholder="Describe your project (max 150 words)..." required />
                <input name="github" placeholder="GitHub Repository Link" required />
                <input name="funding" type="number" placeholder="Required Funding ($)" required />
                
                <div className="file-inputs">
                   <label><Upload size={14}/> PPT: <input type="file" name="ppt" required /></label>
                   <label><Upload size={14}/> Video Demo: <input type="file" name="video" required /></label>
                   <label className="full-width">
                     <FileText size={14}/> Verification Email (PDF): 
                     <input type="file" name="verificationPdf" accept=".pdf" required />
                   </label>
                </div>

                <button type="submit" className="blue-btn" disabled={loading}>
                  {loading ? "Uploading files..." : "Submit to Companies"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;