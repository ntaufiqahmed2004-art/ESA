import React, { useState, useEffect } from "react";
import axios from "axios";
import "../styles/SocialFeed.css";

// SocialFeed connects to backend for posts and projects.

export default function SocialFeed() {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const [projectTitle, setProjectTitle] = useState("");
  const [description, setDescription] = useState("");
  const [studentName, setStudentName] = useState("");
  const [submissionDate, setSubmissionDate] = useState("");

  const [projectError, setProjectError] = useState(null);
  const [projectLoading, setProjectLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [viewPost, setViewPost] = useState(null);

  useEffect(() => {
    // Load posts from backend (LIFO ordering server-side)
    const load = async () => {
      try {
        const res = await axios.get("http://localhost:8080/api/posts");
        setPosts(res.data || []);
      } catch (err) {
        console.error("Failed to load posts", err);
        // Fallback to localStorage if available
        const saved = localStorage.getItem("localPosts");
        if (saved) setPosts(JSON.parse(saved));
      }
    };
    load();

    // load current user from backend if id present
    const uid = localStorage.getItem("userId");
    if (uid) {
      axios.get(`http://localhost:8080/api/users/${uid}`).then(r => setCurrentUser(r.data)).catch(()=>{});
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("localPosts", JSON.stringify(posts));
  }, [posts]);

  function handleNormalPostSubmit(e) {
    e.preventDefault();
    const payload = {
      authorName: authorName || localStorage.getItem("userName") || "Anonymous",
      authorRole: localStorage.getItem("userRole") || "STUDENT",
      content,
      imageUrl,
    };

    axios.post("http://localhost:8080/api/posts", payload)
      .then((res) => {
        // prepend saved post (backend will assign id)
        setPosts((p) => [res.data, ...p]);
        setContent("");
        setAuthorName("");
        setImageUrl("");
      })
      .catch((err) => {
        console.error("Failed to save post", err);
        // fallback to local add
        const newPost = { id: Date.now(), authorName: payload.authorName, content, imageUrl };
        setPosts((p) => [newPost, ...p]);
      });
  }

  async function handleProjectSubmit(e) {
    e.preventDefault();
    setProjectError(null);
    setProjectLoading(true);

    // Map fields to backend Project entity naming
    const payload = {
      projectName: projectTitle,
      description,
      // Frontend can send nested student object with id if available
      student: localStorage.getItem("userId") ? { id: parseInt(localStorage.getItem("userId"), 10) } : null,
      // submissionDate not stored explicitly in Project entity; keep as part of description or ignore
      projectCategory: "",
      githubLink: "",
      pptUrl: "",
      videoUrl: "",
      verificationEmailUrl: "",
      requiredFunding: null
    };

    try {
      const res = await axios.post("http://localhost:8080/api/projects", payload, {
        headers: { "Content-Type": "application/json" },
      });
      // On success clear form and optionally show a confirmation
      setProjectTitle("");
      setDescription("");
      setStudentName("");
      setSubmissionDate("");
      setProjectError(null);
      // Optionally append a post announcing the project submission
      setPosts((p) => [
        {
          id: Date.now(),
          authorName: payload.studentName || "Student",
          content: `Submitted project: ${payload.projectTitle}`,
          imageUrl: "",
        },
        ...p,
      ]);
    } catch (err) {
      console.error(err);
      setProjectError(err.response?.data?.message || err.message || "Unknown error");
    } finally {
      setProjectLoading(false);
    }
  }

  return (
    <div className="social-feed-root">
      <section className="forms">
        <form className="normal-post-form" onSubmit={handleNormalPostSubmit}>
          <h3>Normal Post</h3>
          <label htmlFor="authorNameInput" style={{display:'none'}}>Author name</label>
          <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
            <div style={{width:40,height:40,borderRadius:20,background:'#2f80ed',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700}}>
              {currentUser ? (currentUser.getFullName ? currentUser.getFullName[0] : (currentUser.fullName ? currentUser.fullName[0] : 'U')) : (localStorage.getItem('userName') ? localStorage.getItem('userName')[0] : 'U')}
            </div>
            <div>
              <div style={{fontWeight:700}}>{currentUser?.fullName || localStorage.getItem('userName') || 'You'}</div>
              <div style={{fontSize:12,color:'#666'}}>Share something with your peers</div>
            </div>
          </div>
          <input
            id="authorNameInput"
            name="authorName"
            placeholder="Author name (override)"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
          />
          <label htmlFor="contentInput" style={{display:'none'}}>Content</label>
          <textarea
            id="contentInput"
            name="content"
            placeholder="What's on your mind?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
          <label htmlFor="imageUrlInput" style={{display:'none'}}>Image URL</label>
          <input
            id="imageUrlInput"
            name="imageUrl"
            placeholder="Image URL (optional)"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
          <button type="submit">Post</button>
        </form>

        <form className="project-form" onSubmit={handleProjectSubmit}>
          <h3>Submit Project</h3>
          <label htmlFor="projectTitleInput">Project title</label>
          <input
            id="projectTitleInput"
            name="projectTitle"
            placeholder="Project title"
            value={projectTitle}
            onChange={(e) => setProjectTitle(e.target.value)}
            required
          />
          <label htmlFor="descriptionInput">Description</label>
          <textarea
            id="descriptionInput"
            name="description"
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          <label htmlFor="studentNameInput">Student name</label>
          <input
            id="studentNameInput"
            name="studentName"
            placeholder="Student name"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            required
          />
          <label htmlFor="submissionDateInput">Submission date</label>
          <input
            id="submissionDateInput"
            name="submissionDate"
            type="date"
            value={submissionDate}
            onChange={(e) => setSubmissionDate(e.target.value)}
            required
          />
          <button type="submit" disabled={projectLoading}>
            {projectLoading ? "Submitting..." : "Submit Project"}
          </button>
          {projectError && <div className="error">{projectError}</div>}
        </form>
      </section>

        <section className="social-feed">
        <h2>Social Feed</h2>
        <div className="post-grid">
          {posts.map((post) => (
            <article className="post-card" key={post.id} onClick={() => setViewPost(post)}>
              <div style={{display:'flex',gap:8,alignItems:'center',marginBottom:6}}>
                <div style={{width:32,height:32,borderRadius:16,background:'#ccc',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700}}>
                  {post.authorName ? post.authorName[0] : 'U'}
                </div>
                <div style={{fontWeight:700}}>{post.authorName}</div>
              </div>
              <div className="post-image-wrap">
                {post.imageUrl ? (
                  <img src={post.imageUrl} alt={`Image for post ${post.id}`} />
                ) : (
                  <div className="no-image">No image</div>
                )}
              </div>
              <div className="post-body">
                <div className="post-content">{post.content.length > 120 ? post.content.slice(0,120) + '...' : post.content}</div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {viewPost && (
        <div className="modal-overlay" onClick={() => setViewPost(null)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.4)',display:'flex',alignItems:'center',justifyContent:'center'}}>
          <div className="modal-card" onClick={(e)=>e.stopPropagation()} style={{background:'#fff',padding:20,borderRadius:8,maxWidth:800,width:'90%'}}>
            <h3>{viewPost.authorName}</h3>
            {viewPost.imageUrl && <img src={viewPost.imageUrl} alt="full" style={{maxWidth:'100%',marginBottom:12}} />}
            <p>{viewPost.content}</p>
            <button onClick={() => setViewPost(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}
