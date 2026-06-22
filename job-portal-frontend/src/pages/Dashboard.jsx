import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [jobForm, setJobForm] = useState({ title: '', description: '', skillsRequired: '', salary: '' });

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      if (user.role === 'EMPLOYER') {
        const response = await api.get('/jobs/employer');
        setData(response.data);
      } else {
        const response = await api.get('/applications/my');
        setData(response.data);
      }
      setLoading(false);
    } catch (error) {
      console.error("Error fetching dashboard data", error);
      setLoading(false);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      await api.post('/jobs', jobForm);
      setShowForm(false);
      setJobForm({ title: '', description: '', skillsRequired: '', salary: '' });
      fetchDashboardData();
    } catch (error) {
      console.error("Failed to create job", error);
    }
  };

  if (loading) return <div className="container" style={{ padding: '40px 0' }}>Loading...</div>;

  return (
    <div className="container animate-fade-in" style={{ padding: '40px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2rem' }}>{user.role === 'EMPLOYER' ? 'Employer Dashboard' : 'My Applications'}</h1>
        {user.role === 'EMPLOYER' && (
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : 'Post New Job'}
          </button>
        )}
      </div>

      {showForm && user.role === 'EMPLOYER' && (
        <div className="glass-panel animate-fade-in" style={{ padding: '30px', marginBottom: '40px' }}>
          <h2 style={{ marginBottom: '20px' }}>Post a New Job</h2>
          <form onSubmit={handleCreateJob}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div>
                <label>Job Title</label>
                <input type="text" value={jobForm.title} onChange={(e) => setJobForm({...jobForm, title: e.target.value})} required />
              </div>
              <div>
                <label>Salary ($)</label>
                <input type="number" value={jobForm.salary} onChange={(e) => setJobForm({...jobForm, salary: e.target.value})} required />
              </div>
            </div>
            
            <label>Skills Required (comma separated)</label>
            <input type="text" value={jobForm.skillsRequired} onChange={(e) => setJobForm({...jobForm, skillsRequired: e.target.value})} required />
            
            <label>Description</label>
            <textarea rows="5" value={jobForm.description} onChange={(e) => setJobForm({...jobForm, description: e.target.value})} required></textarea>
            
            <button type="submit" className="btn btn-secondary">Create Job</button>
          </form>
        </div>
      )}

      {user.role === 'EMPLOYER' ? (
        <div>
          <h2 style={{ marginBottom: '20px' }}>Your Posted Jobs</h2>
          {data.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>You haven't posted any jobs yet.</p>
          ) : (
            <div className="dashboard-grid">
              {data.map(job => (
                <div key={job.id} className="card glass-panel">
                  <h3 style={{ marginBottom: '10px' }}>{job.title}</h3>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '15px' }}>${job.salary} • {job.skillsRequired}</p>
                  <Link to={`/jobs/${job.id}`} className="btn btn-outline" style={{ display: 'block', textAlign: 'center' }}>Manage Job</Link>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div>
          {data.length === 0 ? (
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>You haven't applied to any jobs yet.</p>
              <Link to="/" className="btn btn-primary">Browse Jobs</Link>
            </div>
          ) : (
            <div className="dashboard-grid">
              {data.map(app => (
                <div key={app.id} className="card glass-panel">
                  <h3 style={{ marginBottom: '5px' }}>{app.jobTitle}</h3>
                  <div style={{ color: 'var(--secondary-color)', marginBottom: '15px' }}>{app.companyName}</div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className={`badge badge-${app.status.toLowerCase()}`}>{app.status}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {new Date(app.appliedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
