import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const JobDetails = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resume, setResume] = useState(null);
  const [applyMessage, setApplyMessage] = useState({ text: '', type: '' });
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      const response = await api.get(`/jobs/${id}`);
      setJob(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching job details", error);
      setLoading(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!resume) {
      setApplyMessage({ text: 'Please upload a resume', type: 'error' });
      return;
    }

    const formData = new FormData();
    formData.append('resume', resume);

    try {
      await api.post(`/applications/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setApplyMessage({ text: 'Application submitted successfully!', type: 'success' });
    } catch (error) {
      setApplyMessage({ text: error.response?.data || 'Failed to apply', type: 'error' });
    }
  };

  if (loading) return <div className="container" style={{ padding: '40px 0' }}>Loading...</div>;
  if (!job) return <div className="container" style={{ padding: '40px 0' }}>Job not found</div>;

  return (
    <div className="container animate-fade-in" style={{ padding: '40px 0', maxWidth: '800px' }}>
      <div className="glass-panel" style={{ padding: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '10px' }}>{job.title}</h1>
        <div style={{ color: 'var(--secondary-color)', fontSize: '1.2rem', fontWeight: '600', marginBottom: '20px' }}>
          {job.employer?.companyName || 'Company'}
        </div>
        
        <div style={{ display: 'flex', gap: '20px', marginBottom: '30px' }}>
          <span className="badge badge-pending" style={{ padding: '8px 16px', fontSize: '1rem' }}>
            💰 ${job.salary}
          </span>
          <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center' }}>
            📅 Posted on {new Date(job.createdAt).toLocaleDateString()}
          </span>
        </div>

        <div style={{ marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '10px', color: 'var(--primary-color)' }}>Description</h3>
          <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.8' }}>{job.description}</p>
        </div>

        <div style={{ marginBottom: '40px' }}>
          <h3 style={{ marginBottom: '10px', color: 'var(--primary-color)' }}>Skills Required</h3>
          <p>{job.skillsRequired}</p>
        </div>

        <hr style={{ borderColor: 'var(--border-color)', margin: '40px 0' }} />

        {user ? (
          user.role === 'STUDENT' ? (
            <div>
              <h3 style={{ marginBottom: '20px' }}>Apply for this job</h3>
              {applyMessage.text && (
                <div style={{ color: applyMessage.type === 'error' ? 'var(--danger-color)' : 'var(--secondary-color)', marginBottom: '15px' }}>
                  {applyMessage.text}
                </div>
              )}
              <form onSubmit={handleApply} style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxWidth: '400px' }}>
                <label>Upload Resume (PDF/Word)</label>
                <input 
                  type="file" 
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setResume(e.target.files[0])} 
                  required 
                  style={{ marginBottom: 0 }}
                />
                <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }}>Submit Application</button>
              </form>
            </div>
          ) : (
            <div style={{ color: 'var(--text-muted)' }}>Log in as a student to apply.</div>
          )
        ) : (
          <div style={{ textAlign: 'center' }}>
            <p style={{ marginBottom: '15px' }}>You must be logged in to apply for this job.</p>
            <button className="btn btn-primary" onClick={() => navigate('/login')}>Login to Apply</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobDetails;
