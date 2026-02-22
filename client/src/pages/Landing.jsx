import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCompass, FiMapPin, FiDollarSign, FiCpu, FiArrowRight } from 'react-icons/fi';

const features = [
  { icon: <FiCpu size={24} />, title: 'AI-Powered Planning', desc: 'Generate complete itineraries in seconds with our advanced AI.' },
  { icon: <FiDollarSign size={24} />, title: 'Smart Budget Tracking', desc: 'Track expenses in real-time and stay within your budget.' },
  { icon: <FiMapPin size={24} />, title: 'Destination Insights', desc: 'Get insider tips and recommendations for any destination.' },
];

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', overflow: 'hidden' }}>
      {/* Hero */}
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', textAlign: 'center', position: 'relative' }}>
        {/* Background blobs */}
        <div style={{ position: 'absolute', top: '15%', left: '10%', width: 400, height: 400, background: 'rgba(59,130,246,0.15)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '20%', right: '10%', width: 350, height: 350, background: 'rgba(0,245,255,0.1)', borderRadius: '50%', filter: 'blur(80px)', pointerEvents: 'none' }} />

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          {/* Logo icon */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
            <div style={{ width: 72, height: 72, borderRadius: 20, background: 'linear-gradient(135deg, #3B82F6, #00F5FF)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 20px 40px rgba(59,130,246,0.4)' }}>
              <FiCompass size={36} color="#fff" />
            </div>
          </div>

          <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 800, lineHeight: 1.15, marginBottom: '1.5rem' }}>
            Plan Smarter,{' '}
            <span style={{ background: 'linear-gradient(135deg, #3B82F6, #00F5FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Travel Better
            </span>
          </h1>
          <p style={{ fontSize: 'clamp(1rem, 2vw, 1.25rem)', color: 'rgba(255,255,255,0.7)', maxWidth: 600, margin: '0 auto 2.5rem', lineHeight: 1.7 }}>
            AI-powered travel planning with smart expense tracking. Create personalized itineraries, manage budgets, and make every trip unforgettable.
          </p>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 8px 30px rgba(59,130,246,0.5)' }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/register')}
              style={{ padding: '0.9rem 2rem', borderRadius: 14, background: '#3B82F6', color: '#fff', border: 'none', fontSize: '1rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              Start Planning Free <FiArrowRight />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/login')}
              style={{ padding: '0.9rem 2rem', borderRadius: 14, background: 'rgba(255,255,255,0.08)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', fontSize: '1rem', fontWeight: 600, cursor: 'pointer' }}
            >
              Sign In
            </motion.button>
          </div>

          {/* Social proof */}
          <div style={{ marginTop: '3rem', display: 'flex', gap: '2rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {[['10K+', 'Travelers'], ['50K+', 'Trips Planned'], ['4.9★', 'Rating']].map(([val, label], i) => (
              <div key={i} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#3B82F6' }}>{val}</div>
                <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>{label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Features */}
      <div style={{ padding: '4rem 2rem', maxWidth: 1100, margin: '0 auto' }}>
        <motion.h2
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
          style={{ textAlign: 'center', fontSize: '2rem', fontWeight: 700, marginBottom: '3rem' }}
        >
          Everything you need for{' '}
          <span style={{ background: 'linear-gradient(135deg, #3B82F6, #00F5FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            perfect trips
          </span>
        </motion.h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          {features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              style={{
                background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.15)', borderRadius: 20, padding: '2rem',
              }}
            >
              <div style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3B82F6', marginBottom: '1rem' }}>
                {f.icon}
              </div>
              <h3 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>{f.title}</h3>
              <p style={{ color: 'rgba(255,255,255,0.6)', lineHeight: 1.6, fontSize: '0.9rem' }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{ padding: '4rem 2rem', textAlign: 'center' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
          style={{ maxWidth: 600, margin: '0 auto', background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 24, padding: '3rem 2rem' }}
        >
          <h2 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '1rem' }}>Ready to start your adventure?</h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', marginBottom: '2rem' }}>Join thousands of travelers using AI to plan better trips.</p>
          <button onClick={() => navigate('/register')} style={{ padding: '0.9rem 2.5rem', borderRadius: 14, background: 'linear-gradient(135deg, #3B82F6, #2563EB)', color: '#fff', border: 'none', fontSize: '1rem', fontWeight: 600, cursor: 'pointer' }}>
            Get Started — It&apos;s Free
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default Landing;
