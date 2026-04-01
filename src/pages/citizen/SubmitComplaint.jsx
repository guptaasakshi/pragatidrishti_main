import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function SubmitComplaint() {
  const { API_URL, user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ category: 'Road', title: '', description: '' });
  const [photo, setPhoto] = useState(null);
  const [location, setLocation] = useState({ latitude: null, longitude: null });
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const categories = ['Road', 'Water', 'Electricity', 'Sanitation', 'Public Safety', 'Noise', 'Encroachment', 'Drainage'];

  const handleGetLocation = () => {
    setLocating(true);
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      setLocating(false);
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
        setLocating(false);
      },
      (error) => {
        setLocationError(`Unable to retrieve your location: ${error.message}`);
        setLocating(false);
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!photo) return alert('Photo is mandatory.');
    if (!location.latitude || !location.longitude) return alert('Geotagging the photo is mandatory. Please capture location.');
    
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      const payload = new FormData();
      payload.append('category', formData.category);
      payload.append('title', formData.title);
      payload.append('description', formData.description);
      payload.append('photo', photo);
      payload.append('latitude', location.latitude);
      payload.append('longitude', location.longitude);

      const res = await fetch(`${API_URL}/complaints`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: payload
      });
      if (!res.ok) throw new Error(await res.text() || 'Failed to submit');
      setSuccess(true);
      setTimeout(() => navigate('/citizen/complaints'), 2000);
    } catch (err) {
      alert(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 className="card-header">📝 File a New Complaint</h2>
      
      {success && (
        <div className="alert-success">
          Your complaint has been submitted successfully! It has been automatically routed to the {user.city_name} area officer. Redirecting...
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Issue Category</label>
          <select 
            value={formData.category}
            onChange={e => setFormData({...formData, category: e.target.value})}
            required
            style={{ WebkitAppearance: 'none' }}
          >
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label>Complaint Title</label>
          <input 
            type="text" 
            placeholder="E.g. Large pothole on Main Street"
            value={formData.title}
            onChange={e => setFormData({...formData, title: e.target.value})}
            required 
          />
        </div>

        <div className="form-group">
          <label>Detailed Description</label>
          <textarea 
            rows="5" 
            placeholder="Please provide exact location and complete details..."
            value={formData.description}
            onChange={e => setFormData({...formData, description: e.target.value})}
            required
          ></textarea>
        </div>

        <div className="form-group">
          <label>Geo-tag Photo (Mandatory)</label>
          <input 
            type="file" 
            accept="image/*"
            onChange={e => setPhoto(e.target.files[0])}
            required
          />
          <div style={{ marginTop: '0.5rem' }}>
            <button type="button" onClick={handleGetLocation} className="btn-outline" disabled={locating}>
              {locating ? 'Capturing Location...' : '📍 Capture Location'}
            </button>
            {location.latitude && (
               <div style={{ color: 'var(--success-color)', marginTop: '0.5rem', fontSize: '0.8rem' }}>
                 Location captured: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
               </div>
            )}
            {locationError && (
               <div style={{ color: 'var(--danger-color)', marginTop: '0.5rem', fontSize: '0.8rem' }}>
                 {locationError}
               </div>
            )}
          </div>
        </div>

        <button type="submit" className="btn-primary" disabled={loading || !location.latitude || !photo}>
          {loading ? 'Submitting...' : 'Submit Complaint'}
        </button>
      </form>
    </div>
  );
}
