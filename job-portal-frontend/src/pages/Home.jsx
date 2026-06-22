import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const Home = () => {
  const [jobs, setJobs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async (searchQuery = '') => {
    try {
      const url = searchQuery ? `/jobs?search=${searchQuery}` : '/jobs';
      const response = await api.get(url);
      setJobs(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching jobs", error);
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchJobs(search);
  };

  return (
    <div className="container animate-fade-in delay-1">
      <div style={{ textAlign: 'center', padding: '60px 0', borderBottom: '1px solid var(--border-color)' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '16px', background: 'linear-gradient(to right, #818cf8, #38bdf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Find Your Dream Job
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto 30px' }}>
          Connect with top employers and discover opportunities that match your skills.
        </p>
        
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', maxWidth: '600px', margin: '0 auto' }}>
          <input 
            type="text" 
            placeholder="Search by job title, skills, or description..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ marginBottom: 0, flex: 1 }}
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
      </div>

      <div style={{ padding: '40px 0' }}>
        <h2 style={{ marginBottom: '24px' }}>Latest Job Postings</h2>
        
        {loading ? (
          <div>Loading jobs...</div>
        ) : jobs.length === 0 ? (
          <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
            No jobs found matching your criteria.
          </div>
        ) : (
          <div className="dashboard-grid">
            {jobs.map(job => (
              <div key={job.id} className="card glass-panel">
                <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>{job.title}</h3>
                <div style={{ color: 'var(--secondary-color)', fontWeight: '600', marginBottom: '16px' }}>
                  {job.employer?.companyName || 'Company'}
                </div>
                
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {job.description}
                </p>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                  <span style={{ fontWeight: '600' }}>${job.salary}</span>
                  <Link to={`/jobs/${job.id}`} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '0.9rem' }}>View Details</Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
