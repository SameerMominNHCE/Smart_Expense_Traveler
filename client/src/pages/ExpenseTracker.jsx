import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import GlassCard from '../components/GlassCard.jsx';
import ExpenseChart from '../components/ExpenseChart.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { expensesAPI } from '../api/expenses.js';
import { tripsAPI } from '../api/trips.js';
import { FiPlus, FiTrash2, FiArrowLeft, FiDollarSign } from 'react-icons/fi';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { value: 'food', label: 'Food & Drink', icon: '🍽️', color: '#F59E0B' },
  { value: 'transport', label: 'Transport', icon: '🚗', color: '#3B82F6' },
  { value: 'accommodation', label: 'Accommodation', icon: '🏨', color: '#8B5CF6' },
  { value: 'activities', label: 'Activities', icon: '🎯', color: '#10B981' },
  { value: 'shopping', label: 'Shopping', icon: '🛍️', color: '#EC4899' },
  { value: 'health', label: 'Health', icon: '💊', color: '#EF4444' },
  { value: 'other', label: 'Other', icon: '📦', color: '#6B7280' },
];

const hexToRgba = (hex, alpha = 1) => {
  const colorMap = {
    '#3B82F6': `59,130,246`,
    '#F59E0B': `245,158,11`,
    '#8B5CF6': `139,92,246`,
    '#10B981': `16,185,129`,
    '#EC4899': `236,72,153`,
    '#EF4444': `239,68,68`,
    '#6B7280': `107,114,128`,
  };
  const rgb = colorMap[hex] || '107,114,128';
  return `rgba(${rgb},${alpha})`;
};

const ExpenseTracker = () => {
  const { tripId } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [totalSpent, setTotalSpent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ amount: '', category: 'food', description: '', date: new Date().toISOString().split('T')[0] });

  useEffect(() => {
    loadData();
  }, [tripId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [tripData, expData, analyticsData] = await Promise.all([
        tripsAPI.getTripById(tripId),
        expensesAPI.getExpensesByTrip(tripId),
        expensesAPI.getExpenseAnalytics(tripId),
      ]);
      setTrip(tripData.trip);
      setExpenses(expData.expenses);
      setTotalSpent(expData.totalSpent);
      setAnalytics(analyticsData.analytics);
    } catch (err) {
      toast.error('Failed to load expense data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    setSubmitting(true);
    try {
      await expensesAPI.addExpense({ ...form, amount: Number(form.amount), tripId });
      setForm({ amount: '', category: 'food', description: '', date: new Date().toISOString().split('T')[0] });
      setShowForm(false);
      await loadData();
      toast.success('Expense added!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add expense');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (expId) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await expensesAPI.deleteExpense(expId);
      await loadData();
      toast.success('Expense deleted');
    } catch {
      toast.error('Failed to delete expense');
    }
  };

  const getCategoryInfo = (catValue) => CATEGORIES.find((c) => c.value === catValue) || CATEGORIES[CATEGORIES.length - 1];
  const progress = trip ? Math.min((totalSpent / trip.budget) * 100, 100) : 0;
  const progressColor = progress > 90 ? '#EF4444' : progress > 70 ? '#F59E0B' : '#10B981';

  if (loading) return <div className="page-container"><LoadingSpinner text="Loading expenses..." /></div>;

  return (
    <div className="page-container">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '2rem' }}>
        <button onClick={() => navigate(`/trips/${tripId}`)} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', fontSize: '0.9rem', marginBottom: '1rem' }}>
          <FiArrowLeft /> Back to Trip
        </button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 className="page-title">💰 Expense Tracker</h1>
            <p style={{ color: 'rgba(255,255,255,0.6)' }}>{trip?.destination}</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FiPlus /> Add Expense
          </button>
        </div>
      </motion.div>

      {/* Budget bar */}
      <GlassCard style={{ marginBottom: '1.5rem' }} delay={0.1}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.25rem', textAlign: 'center' }}>
          {[
            { label: 'Budget', value: `$${trip?.budget?.toLocaleString() || 0}`, color: '#3B82F6' },
            { label: 'Spent', value: `$${totalSpent?.toLocaleString() || 0}`, color: '#F59E0B' },
            { label: 'Remaining', value: `$${((trip?.budget || 0) - totalSpent).toLocaleString()}`, color: progressColor },
          ].map((item, i) => (
            <div key={i}>
              <div style={{ fontSize: '1.3rem', fontWeight: 700, color: item.color }}>{item.value}</div>
              <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>{item.label}</div>
            </div>
          ))}
        </div>
        <div style={{ height: 8, background: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden' }}>
          <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1 }}
            style={{ height: '100%', background: progressColor, borderRadius: 4 }} />
        </div>
        <div style={{ textAlign: 'right', fontSize: '0.8rem', color: progressColor, marginTop: '0.3rem' }}>{progress.toFixed(1)}% used</div>
      </GlassCard>

      {/* Add expense form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0 }}>
          <GlassCard style={{ marginBottom: '1.5rem', borderColor: 'rgba(59,130,246,0.3)' }}>
            <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FiPlus style={{ color: '#3B82F6' }} /> New Expense
            </h3>
            <form onSubmit={handleAddExpense}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Amount (USD)</label>
                  <div style={{ position: 'relative' }}>
                    <FiDollarSign style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                    <input type="number" className="form-input" placeholder="0.00" min="0" step="0.01"
                      style={{ paddingLeft: '2.5rem' }}
                      value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input type="date" className="form-input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {CATEGORIES.map((cat) => (
                    <button key={cat.value} type="button"
                      onClick={() => setForm({ ...form, category: cat.value })}
                      style={{
                        padding: '0.4rem 0.9rem', borderRadius: 20, cursor: 'pointer', fontSize: '0.85rem',
                        background: form.category === cat.value ? hexToRgba(cat.color, 0.3) : 'rgba(255,255,255,0.06)',
                        border: form.category === cat.value ? `1px solid ${cat.color}` : '1px solid rgba(255,255,255,0.1)',
                        color: form.category === cat.value ? cat.color : '#fff', transition: 'all 0.2s',
                      }}>
                      {cat.icon} {cat.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input type="text" className="form-input" placeholder="What did you spend on?"
                  value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <LoadingSpinner size={18} /> : 'Add Expense'}
                </button>
              </div>
            </form>
          </GlassCard>
        </motion.div>
      )}

      {/* Chart + List */}
      <div style={{ display: 'grid', gridTemplateColumns: analytics.length > 0 ? '1fr 1.2fr' : '1fr', gap: '1.5rem' }}>
        {analytics.length > 0 && (
          <GlassCard delay={0.2}>
            <h3 className="section-title">Spending by Category</h3>
            <ExpenseChart data={analytics} />
          </GlassCard>
        )}

        <GlassCard delay={0.25}>
          <h3 className="section-title" style={{ marginBottom: '1rem' }}>
            All Expenses {expenses.length > 0 && <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', fontWeight: 400 }}>({expenses.length})</span>}
          </h3>
          {expenses.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">💸</div>
              <p>No expenses yet. Add your first expense!</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: 460, overflowY: 'auto', paddingRight: '0.25rem' }}>
              {expenses.map((exp, i) => {
                const cat = getCategoryInfo(exp.category);
                return (
                  <motion.div key={exp._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, borderLeft: `3px solid ${cat.color}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flex: 1, minWidth: 0 }}>
                      <span style={{ fontSize: '1.2rem', flexShrink: 0 }}>{cat.icon}</span>
                      <div style={{ minWidth: 0 }}>
                        <p style={{ fontWeight: 500, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{exp.description}</p>
                        <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
                          {exp.date ? format(new Date(exp.date), 'MMM d, yyyy') : ''} · {cat.label}
                        </p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                      <span style={{ fontWeight: 700, color: cat.color }}>${exp.amount.toFixed(2)}</span>
                      <button onClick={() => handleDelete(exp._id)}
                        style={{ background: 'none', border: 'none', color: 'rgba(239,68,68,0.6)', cursor: 'pointer', padding: '0.25rem', borderRadius: 6, display: 'flex', alignItems: 'center' }}>
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
};

export default ExpenseTracker;
