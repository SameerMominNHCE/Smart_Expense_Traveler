import { motion } from 'framer-motion';
import { FiClock, FiMapPin, FiDollarSign } from 'react-icons/fi';

const categoryColors = {
  sightseeing: '#3B82F6',
  food: '#F59E0B',
  adventure: '#EF4444',
  culture: '#8B5CF6',
  shopping: '#EC4899',
  transport: '#6B7280',
  accommodation: '#10B981',
  other: '#6B7280',
};

const ItineraryCard = ({ day, activities = [], index = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      style={{
        background: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: '1rem',
      }}
    >
      <div style={{
        background: 'linear-gradient(135deg, rgba(59,130,246,0.3), rgba(0,245,255,0.2))',
        padding: '0.75rem 1.25rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>Day {day?.day || index + 1}</h3>
        <span style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)' }}>{day?.date || ''}</span>
      </div>

      <div style={{ padding: '1rem 1.25rem' }}>
        {activities.length === 0 ? (
          <p style={{ color: 'rgba(255,255,255,0.4)', textAlign: 'center', padding: '1rem 0' }}>
            No activities planned
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {activities.map((activity, i) => (
              <div key={i} style={{
                display: 'flex', gap: '1rem',
                padding: '0.75rem',
                background: 'rgba(255,255,255,0.04)',
                borderRadius: 10,
                borderLeft: `3px solid ${categoryColors[activity.category] || '#3B82F6'}`,
              }}>
                <div style={{ minWidth: 60, fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', paddingTop: 2 }}>
                  {activity.time}
                </div>
                <div style={{ flex: 1 }}>
                  <h4 style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: '0.25rem' }}>{activity.title}</h4>
                  <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>{activity.description}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                    {activity.location && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>
                        <FiMapPin /> {activity.location}
                      </span>
                    )}
                    {activity.duration && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' }}>
                        <FiClock /> {activity.duration}
                      </span>
                    )}
                    {activity.estimatedCost > 0 && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: '#10B981' }}>
                        <FiDollarSign /> ${activity.estimatedCost}
                      </span>
                    )}
                  </div>
                  {activity.tips && (
                    <p style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#F59E0B', fontStyle: 'italic' }}>
                      💡 {activity.tips}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ItineraryCard;
