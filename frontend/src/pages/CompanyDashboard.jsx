import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/CompanyDashboard.css';
import ProjectDetailPage from './ProjectDetailPage';

export default function CompanyDashboard(){
  const [active, setActive] = useState('home');
  const [projects, setProjects] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [minFund, setMinFund] = useState('');
  const [maxFund, setMaxFund] = useState('');
  const [selected, setSelected] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [company, setCompany] = useState(null);
  const [editing, setEditing] = useState(false);
  const currentUserId = localStorage.getItem('userId');

  useEffect(()=>{ fetchProjects(); loadCompany(); }, []);

  async function fetchProjects(){
    try{
      const res = await axios.get('http://localhost:8080/api/projects');
      setProjects(res.data || []);
      setFiltered(res.data || []);
    }catch(e){ console.error('projects load', e); }
  }

  async function loadCompany(){
    const uid = localStorage.getItem('userId');
    if(!uid) return;
    try{ const r = await axios.get(`http://localhost:8080/api/users/${uid}`); setCompany(r.data); }catch(e){console.error(e)}
  }

  function applyFilter(){
    let arr = projects.slice();
    const min = parseFloat(minFund || 0);
    const max = maxFund ? parseFloat(maxFund) : Number.POSITIVE_INFINITY;
    arr = arr.filter(p => {
      const fund = p.requiredFunding ? parseFloat(p.requiredFunding) : 0;
      return fund >= min && fund <= max;
    });
    setFiltered(arr);
  }

  // Reels: projects that have videoUrl or pptUrl
  const reels = projects.filter(p => p.videoUrl || p.pptUrl).slice(0,8);

  async function saveCompany(){
    if(!company || !company.id) return;
    try{ const r = await axios.put(`http://localhost:8080/api/users/${company.id}`, company); setCompany(r.data); setEditing(false);}catch(e){console.error(e)}
  }

  return (
    <div className="company-dashboard">
      {/* Project Detail Page View */}
      {selectedProject && (
        <div className="detail-page-wrapper">
          <ProjectDetailPage
            project={selectedProject}
            onBack={() => setSelectedProject(null)}
            currentUserId={currentUserId ? parseInt(currentUserId) : null}
            userRole="COMPANY"
            onInvest={(projectId) => {
              // Refresh projects after investment
              fetchProjects();
            }}
          />
        </div>
      )}

      {/* Main Dashboard View */}
      {!selectedProject && (
      <>
      <header className="navbar">
        <div className="nav-left"><h1 className="logo">Elite<span>ESA</span></h1></div>
        <nav className="nav-icons">
          <button onClick={()=>setActive('home')}>Home</button>
          <button onClick={()=>setActive('reels')}>Pitch Carousel</button>
          <button onClick={()=>setActive('bio')}>Bio</button>
          <button onClick={()=>setActive('messages')}>Messages</button>
          <button onClick={()=>setActive('settings')}>Settings</button>
        </nav>
      </header>

      <main className="dashboard-main">
        {active==='home' && (
          <section>
            <h2>Project Feed</h2>
            <div style={{display:'flex',gap:8,alignItems:'center',marginBottom:12}}>
              <input placeholder="Min fund ($)" value={minFund} onChange={(e)=>setMinFund(e.target.value)} />
              <input placeholder="Max fund ($)" value={maxFund} onChange={(e)=>setMaxFund(e.target.value)} />
              <button onClick={applyFilter}>Filter</button>
            </div>
            <div className="posts-grid">
              {filtered.map(p=> (
                <div key={p.id} className="post-card" onClick={()=>setSelectedProject(p)} style={{cursor:'pointer'}}>
                  <div className="post-header">
                    <div className="author-circle">{p.student?.fullName ? p.student.fullName[0] : 'S'}</div>
                    <div className="author-info">
                      <p className="author-name">{p.projectName}</p>
                      <p className="author-role">Requested: ${p.requiredFunding || 0}</p>
                    </div>
                  </div>
                  <div className="post-content">
                    <p className="post-text">{p.description ? (p.description.length>120? p.description.slice(0,120)+'...':p.description) : ''}</p>
                  </div>
                  {p.techStack && (
                    <div className="post-tech-stack" style={{marginTop:10,display:'flex',gap:6,flexWrap:'wrap'}}>
                      {p.techStack.split(',').slice(0, 3).map((tech, idx) => (
                        <span key={idx} style={{fontSize:'11px',padding:'4px 8px',background:'#667eea',color:'white',borderRadius:'12px',fontWeight:500}}>{tech.trim()}</span>
                      ))}
                      {p.techStack.split(',').length > 3 && <span style={{fontSize:'11px',padding:'4px 8px',color:'#666'}}>+{p.techStack.split(',').length - 3} more</span>}
                    </div>
                  )}
                  <div className="post-media-indicators" style={{marginTop:12,display:'flex',gap:8,fontSize:12,color:'#666'}}>
                    {p.pptUrl && <span>📊 PPT</span>}
                    {p.videoUrl && <span>🎥 Video</span>}
                    {p.verificationEmailUrl && <span>📋 Docs</span>}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {active==='reels' && (
          <section>
            <h2>Pitch Carousel (PPTs & Videos)</h2>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(250px,1fr))',gap:16}}>
              {reels.map(r=> (
                <div key={r.id} className="reel-card" onClick={()=>setSelectedProject(r)} style={{cursor:'pointer',background:'#000',borderRadius:12,overflow:'hidden',transition:'transform 0.3s'}}>
                  {r.videoUrl ? (
                    <video src={r.videoUrl} controls width="100%" height="280" preload="metadata" style={{display:'block'}} />
                  ) : r.pptUrl ? (
                    <div style={{width:'100%',height:280,background:'#1a1a1a',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontSize:14,flexDirection:'column',gap:10}}>
                      <div style={{fontSize:40}}>📊</div>
                      <div>PPT Available</div>
                    </div>
                  ) : null}
                  <div style={{color:'#fff',padding:12,background:'rgba(0,0,0,0.7)'}}>
                    <div style={{fontWeight:600,marginBottom:4}}>{r.projectName}</div>
                    <div style={{fontSize:12,color:'#aaa'}}>👋 {r.student?.fullName || 'Student'}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {active==='bio' && (
          <section>
            <h2>Company Profile</h2>
            {company ? (
              <div style={{maxWidth:600}}>
                <label>Company Name</label>
                <input value={company.companyName||''} onChange={(e)=>setCompany({...company,companyName:e.target.value})} disabled={!editing} />
                <label>Location</label>
                <input value={company.companyLocation||''} onChange={(e)=>setCompany({...company,companyLocation:e.target.value})} disabled={!editing} />
                <label>Contact Name</label>
                <input value={company.fullName||''} onChange={(e)=>setCompany({...company,fullName:e.target.value})} disabled={!editing} />
                <label>Email</label>
                <input value={company.email||''} onChange={(e)=>setCompany({...company,email:e.target.value})} disabled={!editing} />
                <label>Core Domain</label>
                <input value={company.coreDomain||''} onChange={(e)=>setCompany({...company,coreDomain:e.target.value})} disabled={!editing} placeholder="e.g., AI/ML, Cloud Computing, FinTech" />
                <label>How You Hire Students</label>
                <textarea value={company.hiringDescription||''} onChange={(e)=>setCompany({...company,hiringDescription:e.target.value})} disabled={!editing} placeholder="Describe your recruitment process and criteria..." rows="4" style={{width:'100%',padding:8,fontFamily:'inherit'}} />
                <label>Company Goals</label>
                <textarea value={company.companyGoals||''} onChange={(e)=>setCompany({...company,companyGoals:e.target.value})} disabled={!editing} placeholder="What are your company's goals and vision..." rows="4" style={{width:'100%',padding:8,fontFamily:'inherit'}} />
                <div style={{marginTop:8}}>
                  <button onClick={()=>setEditing(!editing)}>{editing? 'Cancel':'Edit'}</button>
                  {editing && <button onClick={saveCompany}>Save</button>}
                </div>
              </div>
            ) : <p>Company not loaded (login and set userId)</p>}
          </section>
        )}

        {/* placeholders for other tabs */}
        {active==='messages' && <section><h2>Messages (coming)</h2></section>}
        {active==='settings' && <section><h2>Settings (coming)</h2></section>}

        {selected && (
          <div className="modal-overlay" onClick={()=>setSelected(null)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.4)',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <div className="modal-card" onClick={(e)=>e.stopPropagation()} style={{background:'#fff',padding:20,borderRadius:8,maxWidth:800,width:'90%'}}>
              <h3>{selected.projectName}</h3>
              <p>{selected.description}</p>
              <p>Requested: ${selected.requiredFunding || 0}</p>
              {selected.videoUrl && <video src={selected.videoUrl} controls style={{maxWidth:'100%'}} />}
              <div style={{marginTop:8}}>
                <button onClick={()=>setSelected(null)}>Close</button>
                <button onClick={async ()=>{
                  try{
                    const updated = {...selected, status:'FUNDED'};
                    await axios.put(`http://localhost:8080/api/projects/${selected.id}`, updated);
                    fetchProjects(); setSelected(null);
                  }catch(e){console.error(e)}
                }}>Mark Funded</button>
              </div>
            </div>
          </div>
        )}

      </main>
      </>
      )}
    </div>
  );
}
