import { motion } from 'framer-motion';

const GlassCard = ({
  children,
  className = '',
  style = {},
  padding = '1.5rem',
  onClick,
  hover = false,
  animate = true,
  delay = 0,
}) => {
  const cardStyle = {
    background: 'rgba(255,255,255,0.08)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '20px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
    padding,
    transition: 'all 0.2s ease',
    cursor: onClick || hover ? 'pointer' : 'default',
    ...style,
  };

  const motionProps = animate
    ? {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.3, delay },
        whileHover: hover || onClick ? { y: -4, boxShadow: '0 16px 40px rgba(0,0,0,0.4)', borderColor: 'rgba(255,255,255,0.25)' } : undefined,
      }
    : {};

  return (
    <motion.div
      className={className}
      style={cardStyle}
      onClick={onClick}
      {...motionProps}
    >
      {children}
    </motion.div>
  );
};

export default GlassCard;
