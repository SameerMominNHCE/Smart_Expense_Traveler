import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import GlassCard from '../components/GlassCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { authAPI } from '../api/auth.js';
import { FiUser, FiMail, FiEdit3, FiSave, FiX, FiSettings } from 'react-icons/fi';
import toast from 'react-hot-toast';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'INR', 'SGD'];
const TRAVEL_STYLES = ['budget', 'balanced', 'comfort', 'luxury'];

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    avatar: user?.avatar || '',
    preferences: {
      currency: user?.preferences?.currency || 'USD',
      language: user?.preferences?.language || 'en',
      notifications: user?.preferences?.notifications ?? true,
      travelStyle: user?.preferences?.travelStyle || 'balanced',
    },
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      const data = await authAPI.updateProfile(form);
      updateUser(data.user);
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const initials = user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="page-container" style={{ maxWidth: 700 }}>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '2rem' }}>
        <h1 className="page-title">👤 Profile</h1>
        <p className="page-subtitle">Manage your account and preferences</p>
      </motion.div>

      {/* Avatar section */}
      <GlassCard style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }} delay={0.1}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', flexShrink: 0, overflow: 'hidden', border: '3px solid rgba(59,130,246,0.4)' }}>
          {user?.avatar ? (
            <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '100%', height: '100%', background: 'linear-gradient(135deg, #3B82F6, #00F5FF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: 700 }}>
              {initials}
            </div>
          )}
        </div>
        <div>
          <h2 style={{ fontWeight: 700, fontSize: '1.3rem' }}>{user?.name}</h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem' }}>{user?.email}</p>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <span style={{ padding: '0.2rem 0.7rem', background: user?.role === 'admin' ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.2)', color: user?.role === 'admin' ? '#EF4444' : '#3B82F6', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>
              {user?.role}
            </span>
          </div>
        </div>
      </GlassCard>

      {/* Edit form */}
      <GlassCard delay={0.2}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiSettings /> Account Settings
          </h3>
          {!editing ? (
            <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <FiEdit3 /> Edit
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <FiX /> Cancel
              </button>
              <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}
                style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                {saving ? <LoadingSpinner size={16} /> : <FiSave />} Save
              </button>
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Full Name</label>
          <div style={{ position: 'relative' }}>
            <FiUser style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
            <input type="text" className="form-input" style={{ paddingLeft: '2.5rem' }}
              value={editing ? form.name : user?.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              disabled={!editing} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Email</label>
          <div style={{ position: 'relative' }}>
            <FiMail style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
            <input type="email" className="form-input" value={user?.email} disabled style={{ paddingLeft: '2.5rem', opacity: 0.6 }} />
          </div>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>Email cannot be changed</p>
        </div>

        {editing && (
          <div className="form-group">
            <label className="form-label">Avatar URL (optional)</label>
            <input type="url" className="form-input" placeholder="https://example.com/avatar.jpg"
              value={form.avatar} onChange={(e) => setForm({ ...form, avatar: e.target.value })} />
          </div>
        )}

        <hr className="divider" />
        <h4 style={{ marginBottom: '1rem', fontWeight: 600, fontSize: '0.95rem', color: 'rgba(255,255,255,0.8)' }}>Preferences</h4>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Currency</label>
            <select className="form-input" value={editing ? form.preferences.currency : user?.preferences?.currency || 'USD'}
              onChange={(e) => setForm({ ...form, preferences: { ...form.preferences, currency: e.target.value } })}
              disabled={!editing}>
              {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Travel Style</label>
            <select className="form-input" value={editing ? form.preferences.travelStyle : user?.preferences?.travelStyle || 'balanced'}
              onChange={(e) => setForm({ ...form, preferences: { ...form.preferences, travelStyle: e.target.value } })}
              disabled={!editing}>
              {TRAVEL_STYLES.map((s) => <option key={s} value={s} style={{ textTransform: 'capitalize' }}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: editing ? 'pointer' : 'default' }}>
            <input type="checkbox"
              checked={editing ? form.preferences.notifications : user?.preferences?.notifications}
              onChange={(e) => editing && setForm({ ...form, preferences: { ...form.preferences, notifications: e.target.checked } })}
              disabled={!editing} style={{ width: 16, height: 16, accentColor: '#3B82F6' }} />
            <span className="form-label" style={{ marginBottom: 0 }}>Enable Email Notifications</span>
          </label>
        </div>
      </GlassCard>
    </div>
  );
};

export default Profile;
