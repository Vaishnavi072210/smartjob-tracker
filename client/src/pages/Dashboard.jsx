import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import api from '../api/axios';

const STATUS_COLORS = {
  APPLIED: '#6B655A',
  OA: '#B8862B',
  INTERVIEWING: '#2E5C6E',
  OFFER: '#3D6B4A',
  REJECTED: '#A13D2E',
  WITHDRAWN: '#4A5A50',
};

function isOverdue(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(dateStr) < today;
}

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/dashboard/stats');
        setStats(response.data);
      } catch (err) {
        setError('Failed to load dashboard stats.');
      }
    };
    fetchStats();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const pieData = stats
    ? Object.entries(stats.statusBreakdown).map(([status, count]) => ({
        name: status,
        value: count,
      }))
    : [];

  const lineData = stats
    ? Object.entries(stats.applicationsOverTime)
        .sort(([a], [b]) => new Date(a) - new Date(b))
        .map(([date, count]) => ({ date, count }))
    : [];

  const upcomingFollowUps = stats?.upcomingFollowUps || [];

  return (
    <div className="page">
      <div className="page-header">
        <h2>Dashboard</h2>
        <button onClick={handleLogout} className="secondary">Log Out</button>
      </div>

      <div className="card">
        <p><Link to="/applications">View My Applications</Link></p>
        <p><Link to="/history">View AI Generation History</Link></p>
        {error && <p className="error-text">{error}</p>}
        {!stats && !error && <p>Loading...</p>}

        {stats && (
          <div>
            <p style={{ fontSize: '18px', marginBottom: '10px' }}>
              <strong>Total Applications:</strong> {stats.total}
            </p>

            {upcomingFollowUps.length > 0 && (
              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ borderBottom: 'none', textTransform: 'none', letterSpacing: 'normal', fontFamily: "'Zilla Slab', serif", fontSize: '20px', color: 'var(--ink)' }}>
                  Upcoming Follow-Ups
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                  {upcomingFollowUps.map((app) => (
                    <div
                      key={app.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '8px',
                        border: '1px solid #D8CFB8',
                        borderRadius: '6px',
                        padding: '10px 14px',
                      }}
                    >
                      <div>
                        <Link to={`/applications/${app.id}`}>
                          {app.role} at {app.company}
                        </Link>
                      </div>
                      <span
                        style={{
                          fontSize: '13px',
                          color: isOverdue(app.followUpDate) ? '#A13D2E' : '#6B655A',
                          fontWeight: isOverdue(app.followUpDate) ? 600 : 400,
                        }}
                      >
                        {isOverdue(app.followUpDate) ? 'Overdue — ' : 'Due '}
                        {new Date(app.followUpDate).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap', marginTop: '20px' }}>
              <div style={{ width: '350px', height: '300px' }}>
                <h3 style={{ borderBottom: 'none', textTransform: 'none', letterSpacing: 'normal', fontFamily: "'Zilla Slab', serif", fontSize: '20px', color: 'var(--ink)' }}>Status Breakdown</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      label={(entry) => `${entry.name}: ${entry.value}`}
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#B8862B'} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div style={{ width: '450px', height: '300px' }}>
                <h3 style={{ borderBottom: 'none', textTransform: 'none', letterSpacing: 'normal', fontFamily: "'Zilla Slab', serif", fontSize: '20px', color: 'var(--ink)' }}>Applications Over Time</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#D8CFB8" />
                    <XAxis dataKey="date" stroke="#4A5A50" />
                    <YAxis allowDecimals={false} stroke="#4A5A50" />
                    <Tooltip />
                    <Line type="monotone" dataKey="count" stroke="#B8862B" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;