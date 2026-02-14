import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../styles/CompanyDashboard.css';

export default function CompanyDashboard(){
  const [active, setActive] = useState('home');
  const [projects, setProjects] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [minFund, setMinFund] = useState('');
  const [maxFund, setMaxFund] = useState('');
  const [selected, setSelected] = useState(null);
  const [company, setCompany] = useState(null);
  const [editing, setEditing] = useState(false);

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

  // Reels: projects that have videoUrl
  const reels = projects.filter(p => p.videoUrl).slice(0,5);

  async function saveCompany(){
    if(!company || !company.id) return;
    try{ const r = await axios.put(`http://localhost:8080/api/users/${company.id}`, company); setCompany(r.data); setEditing(false);}catch(e){console.error(e)}
  }

  return (
    <div className="company-dashboard">
      <header className="navbar">
        <div className="nav-left"><h1 className="logo">Elite<span>ESA</span></h1></div>
        <nav className="nav-icons">
          <button onClick={()=>setActive('home')}>Home</button>
          <button onClick={()=>setActive('reels')}>Pitch Video</button>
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
                <div key={p.id} className="post-card" onClick={()=>setSelected(p)}>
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
                </div>
              ))}
            </div>
          </section>
        )}

        {active==='reels' && (
          <section>
            <h2>Reels</h2>
            <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:12}}>
              {reels.map(r=> (
                <div key={r.id} style={{background:'#000',padding:8}}>
                  <video src={r.videoUrl} controls width="100%" preload="metadata" />
                  <div style={{color:'#fff',paddingTop:6}}>{r.projectName}</div>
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
                <input value={company.companyName||''} onChange={(e)=>setCompany({...company,companyName:e.target.value})} />
                <label>Location</label>
                <input value={company.companyLocation||''} onChange={(e)=>setCompany({...company,companyLocation:e.target.value})} />
                <label>Contact Name</label>
                <input value={company.fullName||''} onChange={(e)=>setCompany({...company,fullName:e.target.value})} />
                <label>Email</label>
                <input value={company.email||''} onChange={(e)=>setCompany({...company,email:e.target.value})} />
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
    </div>
  );
}
