import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { onboard } from '../api';
import './Auth.css';

const Onboarding = () => {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [loadingLocation, setLoadingLocation] = useState(false);
  
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    address: '',
    gender: '',
    age: '',
    profession: '',
    role: 'skill_seeker',
    latitude: null,
    longitude: null,
  });

  useEffect(() => {
    if (user && user.role !== 'incomplete') {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNextStep = (e) => {
    e.preventDefault();
    if (!formData.first_name || !formData.phone || !formData.address || !formData.gender || !formData.age) {
      setError('Please fill in all required fields.');
      return;
    }
    setError('');

    // Attempt to get Geolocation
    if (navigator.geolocation) {
      setLoadingLocation(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData((prev) => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }));
          setLoadingLocation(false);
          setStep(2);
        },
        (err) => {
          console.warn('Geolocation failed or denied:', err.message);
          // Proceed anyway, we'll send null
          setLoadingLocation(false);
          setStep(2);
        }
      );
    } else {
      setStep(2);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await onboard(formData);
      await refreshUser(); // Fetch updated user details
      navigate('/dashboard');
    } catch (err) {
      console.error('Onboarding error:', err);
      const errorMessage = err.response?.data ? JSON.stringify(err.response.data) : 'Failed to save profile.';
      setError(errorMessage);
    }
  };

  if (step === 1) {
    return (
      <div className="auth-container">
        <div className="auth-card" style={{ maxWidth: '600px' }}>
          <h2>Step 1: Personal Details</h2>
          <p>Tell us more about yourself to get started.</p>
          {error && <div className="error">{error}</div>}
          
          <form onSubmit={handleNextStep} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>First Name *</label>
              <input type="text" name="first_name" value={formData.first_name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input type="text" name="last_name" value={formData.last_name} onChange={handleChange} />
            </div>
            
            <div className="form-group">
              <label>Gender *</label>
              <select name="gender" value={formData.gender} onChange={handleChange} required>
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Age *</label>
              <input type="number" name="age" value={formData.age} onChange={handleChange} required min="18" max="120" />
            </div>

            <div className="form-group">
              <label>Phone *</label>
              <input type="text" name="phone" value={formData.phone} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Profession</label>
              <input type="text" name="profession" value={formData.profession} onChange={handleChange} placeholder="Optional" />
            </div>

            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Address / Village *</label>
              <textarea name="address" value={formData.address} onChange={handleChange} required style={{ width: '100%', height: '80px' }} />
            </div>
            
            <button type="submit" className="btn btn-primary" style={{ gridColumn: '1 / -1' }} disabled={loadingLocation}>
              {loadingLocation ? 'Detecting Location...' : 'Next'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Step 2: Choose Your Role</h2>
        <p>How do you want to use the Indian Pioneer Service?</p>
        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="role-selection" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem', marginBottom: '1.5rem' }}>
            <label style={{
              display: 'flex', alignItems: 'center', gap: '10px', padding: '1rem', border: formData.role === 'skill_seeker' ? '2px solid #007bff' : '1px solid #ccc', borderRadius: '8px', cursor: 'pointer'
            }}>
              <input 
                type="radio" 
                name="role" 
                value="skill_seeker" 
                checked={formData.role === 'skill_seeker'} 
                onChange={handleChange} 
                style={{ width: 'auto' }}
              />
              <div>
                <strong style={{ display: 'block' }}>Skill Seeker</strong>
                <span style={{ fontSize: '0.9rem', color: '#666' }}>I need to find professionals to help me with services.</span>
              </div>
            </label>

            <label style={{
              display: 'flex', alignItems: 'center', gap: '10px', padding: '1rem', border: formData.role === 'skill_provider' ? '2px solid #007bff' : '1px solid #ccc', borderRadius: '8px', cursor: 'pointer'
            }}>
              <input 
                type="radio" 
                name="role" 
                value="skill_provider" 
                checked={formData.role === 'skill_provider'} 
                onChange={handleChange} 
                style={{ width: 'auto' }}
              />
              <div>
                <strong style={{ display: 'block' }}>Skill Provider</strong>
                <span style={{ fontSize: '0.9rem', color: '#666' }}>I want to offer my professional skills to others.</span>
              </div>
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <button type="button" className="btn" onClick={() => setStep(1)} style={{ background: '#eee', color: '#333' }}>Back</button>
            <button type="submit" className="btn btn-primary">Complete Profile</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Onboarding;
