import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSkillCategories, getSkills, createSkill, getSkillRequests, updateSkillRequestStatus } from '../api';
import './Dashboard.css';

const ProviderDashboard = () => {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [mySkills, setMySkills] = useState([]);
  const [requests, setRequests] = useState([]);
  
  // New Skill Form State
  const [showSkillForm, setShowSkillForm] = useState(false);
  const [newSkill, setNewSkill] = useState({ category: '', name: '', description: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [catRes, skillsRes, reqsRes] = await Promise.all([
        getSkillCategories(),
        getSkills(),
        getSkillRequests()
      ]);
      setCategories(catRes.data);
      // Filter skills to only show those provided by this user
      setMySkills(skillsRes.data.filter(s => s.provider === user.id));
      setRequests(reqsRes.data);
    } catch (error) {
      console.error('Error fetching provider data:', error);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.category || !newSkill.name) return;

    try {
      await createSkill(newSkill);
      alert('Skill added successfully!');
      setNewSkill({ category: '', name: '', description: '' });
      setShowSkillForm(false);
      fetchData(); // Refresh lists
    } catch (err) {
      console.error('Error adding skill:', err);
      alert('Failed to add skill.');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await updateSkillRequestStatus(id, status);
      fetchData(); // Refresh to see new status
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  return (
    <div className="dashboard">
      <h1>Welcome, {user?.first_name || user?.username}!</h1>
      <p className="role-badge">Role: Skill Provider</p>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>{mySkills.length}</h3>
          <p>Offered Skills</p>
        </div>
        <div className="stat-card">
          <h3>{requests.length}</h3>
          <p>Received Requests</p>
        </div>
        <div className="stat-card">
          <h3>{requests.filter(r => r.status === 'pending').length}</h3>
          <p>Pending Requests</p>
        </div>
      </div>

      <div className="dashboard-sections">
        <section className="quick-actions" style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>My Skills</h2>
            <button className="btn btn-primary" onClick={() => setShowSkillForm(!showSkillForm)}>
              {showSkillForm ? 'Close' : 'Add New Skill'}
            </button>
          </div>

          {showSkillForm && (
            <div style={{ marginTop: '1rem', padding: '1rem', background: '#f5f5f5', borderRadius: '8px' }}>
              <form onSubmit={handleAddSkill}>
                <div className="form-group">
                  <label>Skill Name</label>
                  <input 
                    type="text" 
                    value={newSkill.name} 
                    onChange={e => setNewSkill({...newSkill, name: e.target.value})} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select 
                    value={newSkill.category} 
                    onChange={e => setNewSkill({...newSkill, category: e.target.value})} 
                    required>
                    <option value="">Select a Category</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea 
                    value={newSkill.description} 
                    onChange={e => setNewSkill({...newSkill, description: e.target.value})} 
                  />
                </div>
                <button type="submit" className="btn btn-primary">Save Skill</button>
              </form>
            </div>
          )}

          <ul style={{ marginTop: '1rem', listStyle: 'none', padding: 0 }}>
            {mySkills.map(skill => (
              <li key={skill.id} style={{ padding: '1rem', border: '1px solid #ddd', marginBottom: '0.5rem', borderRadius: '4px' }}>
                <h4>{skill.name} <small style={{ color: '#666' }}>({skill.category_name})</small></h4>
                <p>{skill.description}</p>
              </li>
            ))}
            {mySkills.length === 0 && <p>You haven't added any skills yet.</p>}
          </ul>
        </section>

        <section>
          <h2>Incoming Requests</h2>
          <table style={{ width: '100%', marginTop: '1rem', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#eee', textAlign: 'left' }}>
                <th style={{ padding: '0.5rem' }}>Service</th>
                <th style={{ padding: '0.5rem' }}>Seeker</th>
                <th style={{ padding: '0.5rem' }}>Description</th>
                <th style={{ padding: '0.5rem' }}>Status</th>
                <th style={{ padding: '0.5rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map(req => (
                <tr key={req.id} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '0.5rem' }}>{req.skill_name}</td>
                  <td style={{ padding: '0.5rem' }}>{req.seeker_name}</td>
                  <td style={{ padding: '0.5rem' }}>{req.description}</td>
                  <td style={{ padding: '0.5rem' }}>
                    <span style={{ 
                      padding: '0.2rem 0.5rem', 
                      borderRadius: '4px',
                      background: req.status === 'pending' ? '#fff3cd' : 
                                  req.status === 'accepted' ? '#d1e7dd' : 
                                  req.status === 'rejected' ? '#f8d7da' : '#e2e3e5' 
                    }}>
                      {req.status.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '0.5rem' }}>
                    {req.status === 'pending' && (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => handleUpdateStatus(req.id, 'accepted')} style={{ background: '#198754', color: 'white', border: 'none', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer' }}>Accept</button>
                        <button onClick={() => handleUpdateStatus(req.id, 'rejected')} style={{ background: '#dc3545', color: 'white', border: 'none', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer' }}>Reject</button>
                      </div>
                    )}
                    {req.status === 'accepted' && (
                       <button onClick={() => handleUpdateStatus(req.id, 'completed')} style={{ background: '#0d6efd', color: 'white', border: 'none', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer' }}>Mark Completed</button>
                    )}
                  </td>
                </tr>
              ))}
              {requests.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding: '1rem', textAlign: 'center' }}>No requests received.</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
};

export default ProviderDashboard;
