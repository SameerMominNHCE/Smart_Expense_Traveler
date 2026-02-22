import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = {
  food: '#F59E0B',
  transport: '#3B82F6',
  accommodation: '#8B5CF6',
  activities: '#10B981',
  shopping: '#EC4899',
  health: '#EF4444',
  other: '#6B7280',
};

const RADIAN = Math.PI / 180;
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const ExpenseChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem', color: 'rgba(255,255,255,0.4)' }}>
        No expense data to display
      </div>
    );
  }

  const chartData = data.map((item) => ({
    name: item._id || item.name,
    value: item.total || item.value,
    color: COLORS[item._id || item.name] || '#6B7280',
  }));

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const entry = payload[0];
      return (
        <div style={{
          background: 'rgba(15,32,39,0.95)',
          border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: 10,
          padding: '0.75rem 1rem',
          backdropFilter: 'blur(10px)',
        }}>
          <p style={{ color: entry.payload.color, fontWeight: 600, textTransform: 'capitalize' }}>
            {entry.name}
          </p>
          <p style={{ color: '#fff' }}>${entry.value?.toFixed(2)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          outerRadius={110}
          innerRadius={55}
          dataKey="value"
          labelLine={false}
          label={renderCustomLabel}
        >
          {chartData.map((entry, index) => (
            <Cell key={index} fill={entry.color} stroke="rgba(0,0,0,0.1)" strokeWidth={2} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={(value) => <span style={{ color: 'rgba(255,255,255,0.8)', textTransform: 'capitalize', fontSize: '0.85rem' }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default ExpenseChart;
