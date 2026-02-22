import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import { useTrips } from '../context/TripContext.jsx';
import TripCard from '../components/TripCard.jsx';
import GlassCard from '../components/GlassCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { FiMap, FiDollarSign, FiTrendingUp, FiPlusCircle, FiCalendar } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const { trips, loading, fetchTrips, deleteTrip } = useTrips();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, totalBudget: 0, totalSpent: 0, active: 0 });

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  useEffect(() => {
    if (trips.length > 0) {
      const totalBudget = trips.reduce((sum, t) => sum + (t.budget || 0), 0);
      const totalSpent = trips.reduce((sum, t) => sum + (t.totalExpenses || 0), 0);
      const active = trips.filter((t) => t.status === 'active' || t.status === 'planning').length;
      setStats({ total: trips.length, totalBudget, totalSpent, active });
    }
  }, [trips]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this trip?')) {
      await deleteTrip(id);
    }
  };

  // Prepare chart data
  const chartData = trips.slice(0, 6).map((t) => ({
    name: t.destination?.split(',')[0] || 'Unknown',
    budget: t.budget || 0,
    spent: t.totalExpenses || 0,
  }));

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: 'rgba(15,32,39,0.95)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 10, padding: '0.75rem 1rem' }}>
          <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{label}</p>
          {payload.map((p, i) => (
            <p key={i} style={{ color: p.color, fontSize: '0.85rem' }}>{p.name}: ${p.value?.toLocaleString()}</p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="page-container">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">
            Welcome back, {user?.name?.split(' ')[0]}! 👋
          </h1>
          <p className="page-subtitle">Here's an overview of your travel adventures</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/trips/new')} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FiPlusCircle /> Plan New Trip
        </button>
      </motion.div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        {[
          { icon: <FiMap size={20} />, label: 'Total Trips', value: stats.total, color: '#3B82F6' },
          { icon: <FiCalendar size={20} />, label: 'Active Trips', value: stats.active, color: '#10B981' },
          { icon: <FiDollarSign size={20} />, label: 'Total Budget', value: `$${stats.totalBudget.toLocaleString()}`, color: '#F59E0B' },
          { icon: <FiTrendingUp size={20} />, label: 'Total Spent', value: `$${stats.totalSpent.toLocaleString()}`, color: '#8B5CF6' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.08 }} className="stat-card glass">
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem', color: stat.color }}>{stat.icon}</div>
            <div className="stat-value" style={{ color: stat.color }}>{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Chart + Trips */}
      <div style={{ display: 'grid', gridTemplateColumns: trips.length > 0 ? '1fr 1.2fr' : '1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        {chartData.length > 0 && (
          <GlassCard delay={0.2}>
            <h2 className="section-title">Budget vs Spending</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="budget" name="Budget" fill="rgba(59,130,246,0.6)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="spent" name="Spent" fill="rgba(16,185,129,0.6)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </GlassCard>
        )}

        {/* Quick actions */}
        <GlassCard delay={0.3}>
          <h2 className="section-title">Quick Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[
              { label: 'Plan a new trip', icon: '✈️', action: () => navigate('/trips/new'), color: '#3B82F6' },
              { label: 'View all trips', icon: '🗺️', action: () => {}, color: '#10B981' },
              { label: 'Update profile', icon: '👤', action: () => navigate('/profile'), color: '#8B5CF6' },
            ].map((item, i) => (
              <button key={i} onClick={item.action}
                style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'rgba(255,255,255,0.05)', border: `1px solid rgba(255,255,255,0.1)`, borderRadius: 12, color: '#fff', cursor: 'pointer', textAlign: 'left', fontSize: '0.9rem', fontWeight: 500, transition: 'all 0.2s' }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
              >
                <span style={{ fontSize: '1.3rem' }}>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Trips grid */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <h2 className="section-title" style={{ marginBottom: 0 }}>Your Trips</h2>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading trips..." />
        ) : trips.length === 0 ? (
          <GlassCard style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✈️</div>
            <h3 style={{ marginBottom: '0.5rem' }}>No trips yet</h3>
            <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '1.5rem' }}>Start planning your first adventure!</p>
            <button className="btn btn-primary" onClick={() => navigate('/trips/new')}>
              <FiPlusCircle /> Plan Your First Trip
            </button>
          </GlassCard>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
            {trips.map((trip, i) => (
              <TripCard key={trip._id} trip={trip} onDelete={handleDelete} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
