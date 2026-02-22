import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTrips } from '../context/TripContext.jsx';
import GlassCard from '../components/GlassCard.jsx';
import ItineraryCard from '../components/ItineraryCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { FiMapPin, FiCalendar, FiDollarSign, FiUsers, FiCpu, FiChevronRight, FiChevronLeft, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';
import axiosInstance from '../api/axios.js';

const STEPS = ['Destination', 'Dates & Budget', 'Preferences', 'Itinerary'];

const INTERESTS = ['Beach', 'Mountains', 'Culture', 'Food', 'Adventure', 'History', 'Art', 'Nightlife', 'Nature', 'Shopping', 'Photography', 'Sports'];

const TRAVEL_TYPES = [
  { value: 'solo', label: 'Solo', emoji: '🧳' },
  { value: 'couple', label: 'Couple', emoji: '💑' },
  { value: 'family', label: 'Family', emoji: '👨‍👩‍👧‍👦' },
  { value: 'group', label: 'Group', emoji: '👥' },
  { value: 'business', label: 'Business', emoji: '💼' },
];

const TripCreate = () => {
  const { createTrip } = useTrips();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [itinerary, setItinerary] = useState([]);
  const [form, setForm] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    budget: '',
    travelType: 'solo',
    interests: [],
    notes: '',
  });

  const days = form.startDate && form.endDate
    ? Math.max(1, Math.ceil((new Date(form.endDate) - new Date(form.startDate)) / (1000 * 60 * 60 * 24)))
    : 0;

  const handleInterestToggle = (interest) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const generateAIItinerary = async () => {
    if (!form.destination || !days) {
      toast.error('Please fill in destination and dates first');
      return;
    }
    setAiLoading(true);
    try {
      const res = await axiosInstance.post('/ai/itinerary', {
        destination: form.destination,
        days,
        budget: Number(form.budget) || 1000,
        interests: form.interests,
        travelType: form.travelType,
      });
      setItinerary(res.data.itinerary);
      toast.success('Itinerary generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate itinerary');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const tripData = {
        ...form,
        budget: Number(form.budget),
        itinerary: itinerary.length > 0 ? itinerary : [],
      };
      const trip = await createTrip(tripData);
      navigate(`/trips/${trip._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create trip');
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    if (step === 0) return form.destination.trim().length >= 2;
    if (step === 1) return form.startDate && form.endDate && form.budget;
    if (step === 2) return true;
    return true;
  };

  return (
    <div className="page-container" style={{ maxWidth: 760 }}>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="page-title">Plan New Trip ✈️</h1>
        <p className="page-subtitle">Let AI help you create the perfect travel experience</p>

        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
          {STEPS.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.8rem', fontWeight: 700, flexShrink: 0,
                background: i < step ? '#10B981' : i === step ? '#3B82F6' : 'rgba(255,255,255,0.1)',
                color: '#fff',
                border: i === step ? '2px solid rgba(59,130,246,0.5)' : 'none',
                transition: 'all 0.3s',
              }}>
                {i < step ? <FiCheck size={14} /> : i + 1}
              </div>
              <span style={{ fontSize: '0.8rem', color: i === step ? '#fff' : 'rgba(255,255,255,0.4)', display: 'none' }} className="step-label">{s}</span>
              {i < STEPS.length - 1 && (
                <div style={{ flex: 1, height: 2, background: i < step ? '#10B981' : 'rgba(255,255,255,0.1)', borderRadius: 1, transition: 'background 0.3s' }} />
              )}
            </div>
          ))}
        </div>
      </motion.div>

      <GlassCard>
        {/* Step 0: Destination */}
        {step === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FiMapPin style={{ color: '#3B82F6' }} /> Where are you going?
            </h2>
            <div className="form-group">
              <label className="form-label">Destination</label>
              <input type="text" className="form-input" placeholder="e.g. Paris, France or Tokyo, Japan"
                value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })}
                style={{ fontSize: '1.05rem', padding: '1rem' }} autoFocus />
            </div>
          </motion.div>
        )}

        {/* Step 1: Dates & Budget */}
        {step === 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FiCalendar style={{ color: '#3B82F6' }} /> When & Budget
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Start Date</label>
                <input type="date" className="form-input" value={form.startDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">End Date</label>
                <input type="date" className="form-input" value={form.endDate}
                  min={form.startDate || new Date().toISOString().split('T')[0]}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
              </div>
            </div>
            {days > 0 && (
              <p style={{ color: '#10B981', fontSize: '0.9rem', marginBottom: '1rem' }}>📅 {days} day{days > 1 ? 's' : ''} trip</p>
            )}
            <div className="form-group">
              <label className="form-label">Total Budget (USD)</label>
              <div style={{ position: 'relative' }}>
                <FiDollarSign style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                <input type="number" className="form-input" placeholder="e.g. 2000" min="0"
                  style={{ paddingLeft: '2.5rem' }}
                  value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 2: Preferences */}
        {step === 2 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FiUsers style={{ color: '#3B82F6' }} /> Your Preferences
            </h2>
            <div className="form-group">
              <label className="form-label">Travel Type</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {TRAVEL_TYPES.map((type) => (
                  <button key={type.value} type="button"
                    onClick={() => setForm({ ...form, travelType: type.value })}
                    style={{
                      padding: '0.6rem 1.25rem', borderRadius: 10, cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500,
                      background: form.travelType === type.value ? 'rgba(59,130,246,0.3)' : 'rgba(255,255,255,0.08)',
                      border: form.travelType === type.value ? '1px solid rgba(59,130,246,0.5)' : '1px solid rgba(255,255,255,0.15)',
                      color: '#fff', transition: 'all 0.2s',
                    }}>
                    {type.emoji} {type.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Interests (select all that apply)</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {INTERESTS.map((interest) => (
                  <button key={interest} type="button"
                    onClick={() => handleInterestToggle(interest)}
                    style={{
                      padding: '0.4rem 1rem', borderRadius: 20, cursor: 'pointer', fontSize: '0.85rem',
                      background: form.interests.includes(interest) ? 'rgba(59,130,246,0.3)' : 'rgba(255,255,255,0.06)',
                      border: form.interests.includes(interest) ? '1px solid rgba(59,130,246,0.5)' : '1px solid rgba(255,255,255,0.12)',
                      color: '#fff', transition: 'all 0.2s',
                    }}>
                    {form.interests.includes(interest) ? '✓ ' : ''}{interest}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Notes (optional)</label>
              <textarea className="form-input" placeholder="Any special requirements, accessibility needs, etc."
                value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
          </motion.div>
        )}

        {/* Step 3: AI Itinerary */}
        {step === 3 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FiCpu style={{ color: '#3B82F6' }} /> AI-Generated Itinerary
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              Generate a personalized day-by-day itinerary for your trip to <strong>{form.destination}</strong>
            </p>

            <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', textAlign: 'center' }}>
                <div><div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{form.destination?.split(',')[0]}</div><div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>Destination</div></div>
                <div><div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{days}d</div><div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>Duration</div></div>
                <div><div style={{ fontSize: '1.2rem', fontWeight: 700 }}>${Number(form.budget).toLocaleString()}</div><div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>Budget</div></div>
              </div>
            </div>

            <button className="btn btn-primary" onClick={generateAIItinerary} disabled={aiLoading}
              style={{ width: '100%', marginBottom: '1.5rem', fontSize: '1rem' }}>
              {aiLoading ? <><LoadingSpinner size={18} /> Generating with AI...</> : <><FiCpu /> Generate AI Itinerary</>}
            </button>

            {itinerary.length > 0 && (
              <div>
                <h3 style={{ marginBottom: '1rem', color: '#10B981' }}>✅ Itinerary Ready!</h3>
                <div style={{ maxHeight: 400, overflowY: 'auto', paddingRight: '0.5rem' }}>
                  {itinerary.map((day, i) => (
                    <ItineraryCard key={i} day={day} activities={day.activities} index={i} />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Navigation buttons */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <button className="btn btn-secondary" onClick={() => setStep((s) => s - 1)} disabled={step === 0}
            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <FiChevronLeft /> Back
          </button>

          {step < STEPS.length - 1 ? (
            <button className="btn btn-primary" onClick={() => setStep((s) => s + 1)} disabled={!canProceed()}
              style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              Next <FiChevronRight />
            </button>
          ) : (
            <button className="btn btn-success" onClick={handleSubmit} disabled={loading}
              style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', minWidth: 150 }}>
              {loading ? <LoadingSpinner size={18} /> : <><FiCheck /> Create Trip</>}
            </button>
          )}
        </div>
      </GlassCard>
    </div>
  );
};

export default TripCreate;
