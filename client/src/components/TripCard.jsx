import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { FiMapPin, FiCalendar, FiDollarSign, FiTrash2, FiArrowRight } from 'react-icons/fi';

const statusColors = {
  planning: '#3B82F6',
  active: '#10B981',
  completed: '#8B5CF6',
  cancelled: '#EF4444',
};

const coverImages = {
  default: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&q=80',
};

const TripCard = ({ trip, onDelete, index = 0 }) => {
  const navigate = useNavigate();
  const progress = trip.budget > 0 ? Math.min((trip.totalExpenses / trip.budget) * 100, 100) : 0;
  const progressColor = progress > 90 ? '#EF4444' : progress > 70 ? '#F59E0B' : '#10B981';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      whileHover={{ y: -4, boxShadow: '0 20px 50px rgba(0,0,0,0.4)' }}
      style={{
        background: 'rgba(255,255,255,0.08)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255,255,255,0.15)',
        borderRadius: 20,
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      }}
      onClick={() => navigate(`/trips/${trip._id}`)}
    >
      {/* Cover image placeholder */}
      <div style={{
        height: 140,
        background: `linear-gradient(135deg, rgba(59,130,246,0.4), rgba(0,245,255,0.3)), url(${coverImages.default}) center/cover`,
        position: 'relative',
        display: 'flex', alignItems: 'flex-end', padding: '1rem',
      }}>
        <div style={{
          background: 'rgba(0,0,0,0.4)',
          backdropFilter: 'blur(10px)',
          borderRadius: 8,
          padding: '0.3rem 0.7rem',
          fontSize: '0.75rem',
          fontWeight: 600,
          color: statusColors[trip.status] || '#fff',
          border: `1px solid ${statusColors[trip.status] || 'rgba(255,255,255,0.3)'}`,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}>
          {trip.status}
        </div>
        {onDelete && (
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(trip._id); }}
            style={{
              position: 'absolute', top: '0.75rem', right: '0.75rem',
              background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.4)',
              borderRadius: 8, padding: '0.35rem', color: '#EF4444', cursor: 'pointer',
              display: 'flex', alignItems: 'center',
            }}
          >
            <FiTrash2 size={14} />
          </button>
        )}
      </div>

      <div style={{ padding: '1.25rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <FiMapPin style={{ color: '#3B82F6', flexShrink: 0 }} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{trip.destination}</span>
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>
            <FiCalendar />
            {trip.startDate ? format(new Date(trip.startDate), 'MMM d') : '--'} –{' '}
            {trip.endDate ? format(new Date(trip.endDate), 'MMM d, yyyy') : '--'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>
            <FiDollarSign />
            Budget: <span style={{ color: '#fff', fontWeight: 500 }}>${trip.budget?.toLocaleString()}</span>
          </div>
        </div>

        {/* Budget progress */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.35rem' }}>
            <span style={{ color: 'rgba(255,255,255,0.5)' }}>Spent: ${trip.totalExpenses?.toLocaleString() || 0}</span>
            <span style={{ color: progressColor, fontWeight: 600 }}>{progress.toFixed(0)}%</span>
          </div>
          <div style={{ height: 5, background: 'rgba(255,255,255,0.1)', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${progress}%`, background: progressColor, borderRadius: 3, transition: 'width 0.5s ease' }} />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <span style={{ fontSize: '0.85rem', color: '#3B82F6', display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 500 }}>
            View Details <FiArrowRight size={14} />
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default TripCard;
