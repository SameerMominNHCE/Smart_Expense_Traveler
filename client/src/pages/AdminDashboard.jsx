import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import GlassCard from '../components/GlassCard.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import axiosInstance from '../api/axios.js';
import { FiUsers, FiMap, FiDollarSign, FiBarChart2, FiShield } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        axiosInstance.get('/admin/stats'),
        axiosInstance.get('/admin/users'),
      ]);
      setStats(statsRes.data.stats);
      setUsers(usersRes.data.users);
    } catch (err) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleUpdate = async (userId, newRole) => {
    try {
      await axiosInstance.patch(`/admin/users/${userId}/role`, { role: newRole });
      setUsers((prev) => prev.map((u) => u._id === userId ? { ...u, role: newRole } : u));
      toast.success('Role updated');
    } catch {
      toast.error('Failed to update role');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await axiosInstance.delete(`/admin/users/${userId}`);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      toast.success('User deleted');
    } catch {
      toast.error('Failed to delete user');
    }
  };

  if (loading) return <div className="page-container"><LoadingSpinner text="Loading admin data..." /></div>;

  const chartData = stats?.monthlyUsers?.slice(0, 6).reverse().map((m) => ({
    name: `${m._id.month}/${m._id.year.toString().slice(-2)}`,
    users: m.count,
  })) || [];

  return (
    <div className="page-container">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '2rem' }}>
        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FiShield style={{ color: '#EF4444' }} /> Admin Dashboard
        </h1>
        <p className="page-subtitle">Platform overview and management</p>
      </motion.div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        {[
          { label: 'Total Users', value: stats?.userCount || 0, icon: <FiUsers />, color: '#3B82F6' },
          { label: 'Total Trips', value: stats?.tripCount || 0, icon: <FiMap />, color: '#10B981' },
          { label: 'Total Expenses', value: `$${Math.round(stats?.totalExpenses || 0).toLocaleString()}`, icon: <FiDollarSign />, color: '#F59E0B' },
          { label: 'Transactions', value: stats?.expenseCount || 0, icon: <FiBarChart2 />, color: '#8B5CF6' },
        ].map((stat, i) => (
          <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.08 }} className="stat-card glass">
            <div style={{ color: stat.color, display: 'flex', justifyContent: 'center', marginBottom: '0.4rem' }}>{stat.icon}</div>
            <div className="stat-value" style={{ color: stat.color }}>{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
        {['overview', 'users'].map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={{ padding: '0.5rem 1.25rem', border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.95rem', fontWeight: 500, borderRadius: '8px 8px 0 0', color: activeTab === tab ? '#3B82F6' : 'rgba(255,255,255,0.5)', borderBottom: activeTab === tab ? '2px solid #3B82F6' : '2px solid transparent', textTransform: 'capitalize', transition: 'all 0.2s' }}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {chartData.length > 0 && (
              <GlassCard delay={0.2}>
                <h3 className="section-title">New Users (Monthly)</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background: 'rgba(15,32,39,0.95)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 10, color: '#fff' }} />
                    <Bar dataKey="users" fill="rgba(59,130,246,0.6)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </GlassCard>
            )}
            <GlassCard delay={0.25}>
              <h3 className="section-title">Recent Users</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {stats?.recentUsers?.map((u, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem', background: 'rgba(255,255,255,0.04)', borderRadius: 8 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #3B82F6, #00F5FF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 600, flexShrink: 0 }}>
                      {u.name?.[0]?.toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 500, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>{u.email}</p>
                    </div>
                    <span style={{ padding: '0.2rem 0.6rem', background: u.role === 'admin' ? 'rgba(239,68,68,0.2)' : 'rgba(59,130,246,0.2)', color: u.role === 'admin' ? '#EF4444' : '#3B82F6', borderRadius: 20, fontSize: '0.7rem', fontWeight: 600, flexShrink: 0 }}>
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </motion.div>
      )}

      {activeTab === 'users' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <GlassCard>
            <h3 className="section-title">All Users ({users.length})</h3>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, #3B82F6, #00F5FF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 600, flexShrink: 0 }}>
                            {u.name?.[0]?.toUpperCase()}
                          </div>
                          {u.name}
                        </div>
                      </td>
                      <td style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem' }}>{u.email}</td>
                      <td>
                        <select value={u.role} onChange={(e) => handleRoleUpdate(u._id, e.target.value)}
                          style={{ background: u.role === 'admin' ? 'rgba(239,68,68,0.15)' : 'rgba(59,130,246,0.15)', border: 'none', color: u.role === 'admin' ? '#EF4444' : '#3B82F6', borderRadius: 6, padding: '0.25rem 0.5rem', fontSize: '0.8rem', cursor: 'pointer', fontWeight: 600 }}>
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>
                        {u.createdAt ? format(new Date(u.createdAt), 'MMM d, yyyy') : '—'}
                      </td>
                      <td>
                        <button onClick={() => handleDeleteUser(u._id)}
                          style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#EF4444', borderRadius: 6, padding: '0.3rem 0.6rem', cursor: 'pointer', fontSize: '0.8rem' }}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </motion.div>
      )}
    </div>
  );
};

export default AdminDashboard;
