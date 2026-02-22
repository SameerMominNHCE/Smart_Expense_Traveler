import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { useTrips } from '../context/TripContext.jsx';
import GlassCard from '../components/GlassCard.jsx';
import ItineraryCard from '../components/ItineraryCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { FiMapPin, FiCalendar, FiDollarSign, FiEdit3, FiTrash2, FiCreditCard, FiCpu, FiUsers } from 'react-icons/fi';
import toast from 'react-hot-toast';
import axiosInstance from '../api/axios.js';

const TripDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fetchTripById, updateTrip, deleteTrip, currentTrip, loading } = useTrips();
  const [aiLoading, setAiLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchTripById(id);
  }, [id]);

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this trip?')) {
      await deleteTrip(id);
      navigate('/dashboard');
    }
  };

  const generateItinerary = async () => {
    if (!currentTrip) return;
    setAiLoading(true);
    try {
      const days = Math.max(1, Math.ceil((new Date(currentTrip.endDate) - new Date(currentTrip.startDate)) / (1000 * 60 * 60 * 24)));
      const res = await axiosInstance.post('/ai/itinerary', {
        destination: currentTrip.destination,
        days,
        budget: currentTrip.budget,
        interests: currentTrip.interests || [],
        travelType: currentTrip.travelType,
        tripId: id,
      });
      await updateTrip(id, { itinerary: res.data.itinerary });
      toast.success('Itinerary generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate itinerary');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading || !currentTrip) return <div className="page-container"><LoadingSpinner text="Loading trip..." /></div>;

  const trip = currentTrip;
  const progress = trip.budget > 0 ? Math.min((trip.totalExpenses / trip.budget) * 100, 100) : 0;
  const progressColor = progress > 90 ? '#EF4444' : progress > 70 ? '#F59E0B' : '#10B981';
  const remaining = trip.budget - (trip.totalExpenses || 0);
  const duration = trip.startDate && trip.endDate
    ? Math.ceil((new Date(trip.endDate) - new Date(trip.startDate)) / (1000 * 60 * 60 * 24))
    : 0;

  const tabs = ['overview', 'itinerary'];
  if (trip.groupMembers?.length > 0) tabs.push('members');

  return (
    <div className="page-container">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FiMapPin style={{ color: '#3B82F6' }} /> {trip.destination}
            </h1>
            <span style={{
              padding: '0.25rem 0.75rem', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase',
              background: trip.status === 'active' ? 'rgba(16,185,129,0.2)' : trip.status === 'completed' ? 'rgba(139,92,246,0.2)' : 'rgba(59,130,246,0.2)',
              color: trip.status === 'active' ? '#10B981' : trip.status === 'completed' ? '#8B5CF6' : '#3B82F6',
            }}>
              {trip.status}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <FiCalendar />
              {trip.startDate ? format(new Date(trip.startDate), 'MMM d') : '--'} – {trip.endDate ? format(new Date(trip.endDate), 'MMM d, yyyy') : '--'}
              {duration > 0 && ` (${duration}d)`}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', textTransform: 'capitalize' }}>
              <FiUsers /> {trip.travelType}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/expenses/${id}`)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <FiCreditCard /> Expenses
          </button>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}
            style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <FiTrash2 /> Delete
          </button>
        </div>
      </motion.div>

      {/* Budget overview */}
      <GlassCard style={{ marginBottom: '1.5rem' }} delay={0.1}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1.5rem' }}>
          {[
            { label: 'Total Budget', value: `$${trip.budget?.toLocaleString() || 0}`, color: '#3B82F6', icon: <FiDollarSign /> },
            { label: 'Total Spent', value: `$${trip.totalExpenses?.toLocaleString() || 0}`, color: '#F59E0B', icon: <FiCreditCard /> },
            { label: 'Remaining', value: `$${remaining.toLocaleString()}`, color: remaining >= 0 ? '#10B981' : '#EF4444', icon: <FiDollarSign /> },
            { label: 'Used', value: `${progress.toFixed(1)}%`, color: progressColor, icon: null },
          ].map((item, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.3rem' }}>{item.label}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: item.color }}>{item.value}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.4rem' }}>
            <span style={{ color: 'rgba(255,255,255,0.5)' }}>Budget used</span>
            <span style={{ color: progressColor, fontWeight: 600 }}>{progress.toFixed(1)}%</span>
          </div>
          <div style={{ height: 8, background: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden' }}>
            <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1, ease: 'easeOut' }}
              style={{ height: '100%', background: progressColor, borderRadius: 4 }} />
          </div>
        </div>
      </GlassCard>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
        {tabs.map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={{
              padding: '0.5rem 1.25rem', border: 'none', background: 'none', cursor: 'pointer',
              fontSize: '0.95rem', fontWeight: 500, borderRadius: '8px 8px 0 0',
              color: activeTab === tab ? '#3B82F6' : 'rgba(255,255,255,0.5)',
              borderBottom: activeTab === tab ? '2px solid #3B82F6' : '2px solid transparent',
              textTransform: 'capitalize', transition: 'all 0.2s',
            }}>
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'overview' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <GlassCard delay={0.2}>
              <h3 className="section-title">Trip Details</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[
                  ['Destination', trip.destination],
                  ['Duration', `${duration} days`],
                  ['Travel Style', trip.travelType],
                  ['Status', trip.status],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                    <span style={{ color: 'rgba(255,255,255,0.5)' }}>{label}</span>
                    <span style={{ fontWeight: 500, textTransform: 'capitalize' }}>{value}</span>
                  </div>
                ))}
              </div>
            </GlassCard>

            {trip.interests?.length > 0 && (
              <GlassCard delay={0.25}>
                <h3 className="section-title">Interests</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {trip.interests.map((interest, i) => (
                    <span key={i} style={{ padding: '0.3rem 0.8rem', background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 20, fontSize: '0.8rem', color: '#3B82F6' }}>
                      {interest}
                    </span>
                  ))}
                </div>
              </GlassCard>
            )}
          </div>

          {trip.notes && (
            <GlassCard style={{ marginTop: '1.5rem' }} delay={0.3}>
              <h3 className="section-title">Notes</h3>
              <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>{trip.notes}</p>
            </GlassCard>
          )}
        </motion.div>
      )}

      {activeTab === 'itinerary' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {trip.itinerary?.length === 0 || !trip.itinerary ? (
            <GlassCard style={{ textAlign: 'center', padding: '3rem' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🤖</div>
              <h3 style={{ marginBottom: '0.5rem' }}>No itinerary yet</h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '1.5rem' }}>Generate a personalized AI itinerary for your trip</p>
              <button className="btn btn-primary" onClick={generateItinerary} disabled={aiLoading}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                {aiLoading ? <LoadingSpinner size={18} /> : <FiCpu />}
                {aiLoading ? 'Generating...' : 'Generate AI Itinerary'}
              </button>
            </GlassCard>
          ) : (
            <>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                <button className="btn btn-secondary btn-sm" onClick={generateItinerary} disabled={aiLoading}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  {aiLoading ? <LoadingSpinner size={16} /> : <FiCpu />}
                  Regenerate
                </button>
              </div>
              {trip.itinerary.map((day, i) => (
                <ItineraryCard key={i} day={day} activities={day.activities} index={i} />
              ))}
            </>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default TripDetail;
