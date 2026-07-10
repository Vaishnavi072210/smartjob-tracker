import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import api from '../api/axios';

const TYPE_LABELS = {
  COVER_LETTER: 'Cover Letter',
  INTERVIEW_QUESTIONS: 'Interview Questions',
  RESUME_ANALYSIS: 'Resume Analysis',
};

const TYPE_COLORS = {
  COVER_LETTER: '#2E5C6E',
  INTERVIEW_QUESTIONS: '#B8862B',
  RESUME_ANALYSIS: '#3D6B4A',
};

function AIHistory() {
  const [generations, setGenerations] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('/ai/history');
        setGenerations(response.data.generations);
      } catch (err) {
        setError('Failed to load AI generation history.');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const toggleExpanded = (id) => {
    setExpandedId((current) => (current === id ? null : id));
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>AI Generation History</h2>
        <Link to="/dashboard">Back to Dashboard</Link>
      </div>

      <div className="card">
        {loading && <p>Loading...</p>}
        {error && <p className="error-text">{error}</p>}

        {!loading && !error && generations.length === 0 && (
          <p>No AI generations yet. Try generating a cover letter, interview questions, or a resume analysis from an application's detail page.</p>
        )}

        {!loading && !error && generations.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {generations.map((gen) => (
              <div
                key={gen.id}
                style={{
                  border: '1px solid #D8CFB8',
                  borderRadius: '6px',
                  padding: '12px 16px',
                }}
              >
                <div
                  onClick={() => toggleExpanded(gen.id)}
                  style={{
                    cursor: 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '8px',
                  }}
                >
                  <div>
                    <span
                      style={{
                        color: TYPE_COLORS[gen.type] || '#6B655A',
                        fontWeight: 600,
                        marginRight: '10px',
                      }}
                    >
                      {TYPE_LABELS[gen.type] || gen.type}
                    </span>
                    <span style={{ color: 'var(--ink)' }}>
                      {gen.inputSummary}
                    </span>
                  </div>
                  <span style={{ fontSize: '13px', color: '#6B655A' }}>
                    {new Date(gen.createdAt).toLocaleString()}
                  </span>
                </div>

                {expandedId === gen.id && (
                  <div
                    className="markdown-output"
                    style={{
                      marginTop: '10px',
                      paddingTop: '10px',
                      borderTop: '1px solid #D8CFB8',
                      fontFamily: "'Zilla Slab', serif",
                      fontSize: '15px',
                      lineHeight: '1.5',
                    }}
                  >
                    <ReactMarkdown>{gen.outputContent}</ReactMarkdown>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AIHistory;