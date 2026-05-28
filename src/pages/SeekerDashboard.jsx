import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSkillCategories, searchSkills, getSkillRequests, createSkillRequest, getSkillProviderDetails } from '../api';
import './Dashboard.css';

const SeekerDashboard = () => {
  const { user } = useAuth();
  const [skills, setSkills] = useState([]);
  const [requests, setRequests] = useState([]);
  const [categories, setCategories] = useState([]);
  const [requestDescription, setRequestDescription] = useState('');
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [providerDetails, setProviderDetails] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [loadingProvider, setLoadingProvider] = useState(false);
  const [searchFilters, setSearchFilters] = useState({
    q: '',
    category_id: ''
  });

  useEffect(() => {
    fetchCategories();
    fetchRequests();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      searchSkills(searchFilters).then(res => setSkills(res.data));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchFilters]);

  const fetchCategories = async () => {
    try {
      const res = await getSkillCategories();
      setCategories(res.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await getSkillRequests();
      setRequests(res.data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
  };

  const handleSearchChange = (e) => {
    setSearchFilters({ ...searchFilters, [e.target.name]: e.target.value });
  };

  const handleContactNow = async (skill) => {
    setLoadingProvider(true);
    setSelectedSkill(skill);
    try {
      const res = await getSkillProviderDetails(skill.id);
      setProviderDetails(res.data);
      setShowContactModal(true);
    } catch (err) {
      console.error('Error fetching provider details:', err);
      alert('Failed to load provider details');
    } finally {
      setLoadingProvider(false);
    }
  };

  const handleSendRequest = async () => {
    if (!requestDescription.trim()) {
      alert('Please describe your requirement');
      return;
    }
    
    try {
      await createSkillRequest({
        skill: selectedSkill.id,
        description: requestDescription
      });
      alert('Request sent successfully! The provider will contact you soon.');
      setShowContactModal(false);
      setSelectedSkill(null);
      setProviderDetails(null);
      setRequestDescription('');
      fetchRequests();
    } catch (err) {
      console.error('Error sending request:', err);
      alert(err.response?.data?.detail || 'Failed to send request.');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ffc107',
      accepted: '#28a745',
      rejected: '#dc3545',
      completed: '#17a2b8',
    };
    return colors[status] || '#6c757d';
  };

  return (
    <div className="dashboard seeker-dashboard">
      <h1>Welcome, {user?.first_name || user?.username}!</h1>
      <p className="role-badge">Role: Skill Seeker</p>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>{requests.length}</h3>
          <p>Total Requests</p>
        </div>
        <div className="stat-card">
          <h3>{requests.filter(r => r.status === 'pending').length}</h3>
          <p>Pending</p>
        </div>
        <div className="stat-card">
          <h3>{requests.filter(r => r.status === 'accepted').length}</h3>
          <p>Accepted</p>
        </div>
      </div>

      <div className="dashboard-sections">
        <section className="search-section">
          <h2>Find Skilled Workers Near You</h2>
          
          <div className="search-filters">
            <input
              type="text"
              name="q"
              placeholder="Search for a skill (e.g., Electrician, Plumber)..."
              value={searchFilters.q}
              onChange={handleSearchChange}
              className="search-input"
            />
            <select
              name="category_id"
              value={searchFilters.category_id}
              onChange={handleSearchChange}
              className="category-select"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div className="providers-grid">
            {skills.length > 0 ? skills.map(skill => (
              <div key={skill.id} className="provider-card">
                <div className="provider-header">
                  <h4>{skill.name}</h4>
                  <span className="category-badge">{skill.category_name}</span>
                </div>
                <div className="provider-details">
                  <p><strong>Provider:</strong> {skill.provider_name}</p>
                  {skill.distance_km && (
                    <p><strong>Distance:</strong> {skill.distance_km} km</p>
                  )}
                  <p className="provider-bio">{skill.description || 'No description provided'}</p>
                </div>
                <button 
                  className="btn btn-primary" 
                  onClick={() => handleContactNow(skill)}
                  disabled={loadingProvider}
                >
                  {loadingProvider ? 'Loading...' : 'Contact Now'}
                </button>
              </div>
            )) : (
              <div className="no-results">
                <p>No service providers found.</p>
                <small>Try adjusting your search or check back later.</small>
              </div>
            )}
          </div>
        </section>

        <section className="requests-section">
          <h2>My Requests</h2>
          {requests.length > 0 ? (
            <div className="requests-table">
              {requests.map(req => (
                <div key={req.id} className="request-row">
                  <div className="request-info">
                    <h4>{req.skill_name}</h4>
                    <p>Provider: {req.provider_name}</p>
                    <p className="request-desc">{req.description}</p>
                  </div>
                  <div className="request-status">
                    <span 
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(req.status) }}
                    >
                      {req.status.toUpperCase()}
                    </span>
                    <small>{new Date(req.created_at).toLocaleDateString()}</small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-requests">You haven't sent any requests yet.</p>
          )}
        </section>
      </div>

      {/* Contact Provider Modal */}
      {showContactModal && providerDetails && (
        <div className="modal-overlay" onClick={() => setShowContactModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Provider Details</h2>
              <button className="modal-close" onClick={() => setShowContactModal(false)}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="provider-profile">
                <div className="provider-avatar">
                  {providerDetails.provider.name.charAt(0).toUpperCase()}
                </div>
                <h3>{providerDetails.provider.name}</h3>
                <span className="skill-tag">{providerDetails.skill_name}</span>
                {providerDetails.distance_km && (
                  <span className="distance-tag">{providerDetails.distance_km} km away</span>
                )}
              </div>

              <div className="provider-info-list">
                <div className="info-item">
                  <span className="info-label">Mobile Number</span>
                  <span className="info-value phone-value">{providerDetails.provider.phone}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Gender</span>
                  <span className="info-value">{providerDetails.provider.gender || 'Not specified'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Age</span>
                  <span className="info-value">{providerDetails.provider.age || 'Not specified'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Address / Village</span>
                  <span className="info-value">{providerDetails.provider.address || 'Not specified'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Profession</span>
                  <span className="info-value">{providerDetails.provider.profession || 'Not specified'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Skill Category</span>
                  <span className="info-value">{providerDetails.category}</span>
                </div>
              </div>

              <div className="contact-form-section">
                <h4>Send a Request</h4>
                <textarea
                  value={requestDescription}
                  onChange={(e) => setRequestDescription(e.target.value)}
                  placeholder="Describe your requirement (e.g., My car broke down, need mechanic help...)"
                  rows={4}
                />
                <div className="modal-actions">
                  <button className="btn btn-secondary" onClick={() => setShowContactModal(false)}>
                    Cancel
                  </button>
                  <button className="btn btn-primary" onClick={handleSendRequest}>
                    Send Request
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeekerDashboard;
