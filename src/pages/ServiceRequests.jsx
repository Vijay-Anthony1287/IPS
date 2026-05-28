import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getServiceRequests, createServiceRequest, updateServiceRequest } from '../api';
import './ServiceRequests.css';

const ServiceRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    service_type: 'electrical',
    location: '',
    contact_phone: '',
  });

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await getServiceRequests();
      setRequests(res.data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createServiceRequest(formData);
      setShowForm(false);
      setFormData({ title: '', description: '', service_type: 'electrical', location: '', contact_phone: '' });
      fetchRequests();
    } catch (error) {
      console.error('Error creating request:', error);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateServiceRequest(id, { status: newStatus });
      fetchRequests();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#f39c12',
      assigned: '#3498db',
      in_progress: '#9b59b6',
      completed: '#27ae60',
      cancelled: '#e74c3c',
    };
    return colors[status] || '#95a5a6';
  };

  return (
    <div className="service-requests">
      <div className="page-header">
        <h1>Service Requests</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'New Request'}
        </button>
      </div>

      {showForm && (
        <div className="form-card">
          <h2>Create New Request</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Service Type</label>
              <select
                value={formData.service_type}
                onChange={(e) => setFormData({ ...formData, service_type: e.target.value })}
              >
                <option value="electrical">Electrical</option>
                <option value="plumbing">Plumbing</option>
                <option value="technical">Technical</option>
                <option value="medical">Medical</option>
                <option value="education">Education</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Contact Phone</label>
              <input
                type="text"
                value={formData.contact_phone}
                onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary">Submit Request</button>
          </form>
        </div>
      )}

      <div className="requests-list">
        {requests.map((req) => (
          <div key={req.id} className="request-card">
            <div className="request-header">
              <h3>{req.title}</h3>
              <span className="status-badge" style={{ backgroundColor: getStatusColor(req.status) }}>
                {req.status.replace('_', ' ')}
              </span>
            </div>
            <p className="service-type">{req.service_type}</p>
            <p className="description">{req.description}</p>
            <div className="request-meta">
              <span>Location: {req.location}</span>
              <span>Contact: {req.contact_phone}</span>
              <span>Created: {new Date(req.created_at).toLocaleDateString()}</span>
            </div>
            {user?.role === 'admin' && req.status === 'pending' && (
              <button
                className="btn btn-small"
                onClick={() => handleStatusChange(req.id, 'assigned')}
              >
                Assign
              </button>
            )}
            {user?.role === 'volunteer' && req.status === 'assigned' && (
              <button
                className="btn btn-small"
                onClick={() => handleStatusChange(req.id, 'in_progress')}
              >
                Start Work
              </button>
            )}
            {user?.role === 'volunteer' && req.status === 'in_progress' && (
              <button
                className="btn btn-small"
                onClick={() => handleStatusChange(req.id, 'completed')}
              >
                Complete
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ServiceRequests;
