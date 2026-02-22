import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import {
  FiMap, FiHome, FiPlusCircle, FiUser, FiLogOut, FiShield, FiMenu, FiX, FiCompass
} from 'react-icons/fi';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: <FiHome /> },
    { to: '/trips/new', label: 'New Trip', icon: <FiPlusCircle /> },
    { to: '/profile', label: 'Profile', icon: <FiUser /> },
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Admin', icon: <FiShield /> }] : []),
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      height: 'var(--navbar-height)',
      background: 'rgba(15, 32, 39, 0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.1)',
      display: 'flex', alignItems: 'center',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 1.5rem', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Logo */}
        <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #3B82F6, #00F5FF)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FiCompass style={{ color: '#fff', fontSize: '1.1rem' }} />
          </div>
          <span style={{ fontWeight: 700, fontSize: '1.1rem', background: 'linear-gradient(135deg, #3B82F6, #00F5FF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            TravelAI
          </span>
        </Link>

        {/* Desktop nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} className="desktop-nav">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.4rem',
                padding: '0.5rem 1rem', borderRadius: 10,
                textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500,
                color: isActive(link.to) ? '#fff' : 'rgba(255,255,255,0.7)',
                background: isActive(link.to) ? 'rgba(59,130,246,0.2)' : 'transparent',
                border: isActive(link.to) ? '1px solid rgba(59,130,246,0.3)' : '1px solid transparent',
                transition: 'all 0.2s',
              }}
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginLeft: '0.5rem', paddingLeft: '0.75rem', borderLeft: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #3B82F6, #00F5FF)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 600 }}>
                  {user?.name?.[0]?.toUpperCase()}
                </div>
              )}
              <span style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>{user?.name?.split(' ')[0]}</span>
            </div>
            <button onClick={handleLogout} className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <FiLogOut /> Logout
            </button>
          </div>
        </div>

        {/* Mobile menu button */}
        <button onClick={() => setMenuOpen(!menuOpen)} style={{ display: 'none', background: 'none', border: 'none', color: '#fff', fontSize: '1.4rem', cursor: 'pointer' }} className="mobile-menu-btn">
          {menuOpen ? <FiX /> : <FiMenu />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            style={{
              position: 'absolute', top: 'var(--navbar-height)', left: 0, right: 0,
              background: 'rgba(15,32,39,0.97)', borderBottom: '1px solid rgba(255,255,255,0.1)',
              padding: '1rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem',
            }}
          >
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', borderRadius: 10, textDecoration: 'none', color: '#fff', background: isActive(link.to) ? 'rgba(59,130,246,0.2)' : 'transparent' }}>
                {link.icon} {link.label}
              </Link>
            ))}
            <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', borderRadius: 10, fontSize: '1rem' }}>
              <FiLogOut /> Logout
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
