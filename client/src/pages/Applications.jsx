import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const STATUS_OPTIONS = ['APPLIED', 'OA', 'INTERVIEWING', 'OFFER', 'REJECTED', 'WITHDRAWN'];

const STAMP_CLASS = {
  APPLIED: 'stamp stamp-applied',
  OA: 'stamp stamp-oa',
  INTERVIEWING: 'stamp stamp-interviewing',
  OFFER: 'stamp stamp-offer',
  REJECTED: 'stamp stamp-rejected',
  WITHDRAWN: 'stamp stamp-withdrawn',
};

function toDateInputValue(dateValue) {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  return d.toISOString().split('T')[0];
}

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [jobLink, setJobLink] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editCompany, setEditCompany] = useState('');
  const [editRole, setEditRole] = useState('');
  const [editJobLink, setEditJobLink] = useState('');
  const [editFollowUpDate, setEditFollowUpDate] = useState('');

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const fetchApplications = async () => {
    try {
      const response = await api.get('/applications');
      setApplications(response.data);
    } catch (err) {
      setError('Failed to load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleAddApplication = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await api.post('/applications', {
        company,
        role,
        status: 'APPLIED',
        jobLink: jobLink || undefined,
        followUpDate: followUpDate || undefined,
      });
      setCompany('');
      setRole('');
      setJobLink('');
      setFollowUpDate('');
      fetchApplications();
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to add application.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/applications/${id}`, { status: newStatus });
      fetchApplications();
    } catch (err) {
      alert('Failed to update status.');
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm('Delete this application? This cannot be undone.');
    if (!confirmed) return;
    try {
      await api.delete(`/applications/${id}`);
      fetchApplications();
    } catch (err) {
      alert('Failed to delete application.');
    }
  };

  const startEdit = (app) => {
    setEditingId(app.id);
    setEditCompany(app.company);
    setEditRole(app.role);
    setEditJobLink(app.jobLink || '');
    setEditFollowUpDate(toDateInputValue(app.followUpDate));
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = async (id) => {
    try {
      await api.put(`/applications/${id}`, {
        company: editCompany,
        role: editRole,
        jobLink: editJobLink || null,
        followUpDate: editFollowUpDate || null,
      });
      setEditingId(null);
      fetchApplications();
    } catch (err) {
      alert('Failed to save changes.');
    }
  };

  const clearFilters = () => {
    setSearchText('');
    setStatusFilter('ALL');
    setDateFrom('');
    setDateTo('');
  };

  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      searchText.trim() === '' ||
      app.company.toLowerCase().includes(searchText.toLowerCase()) ||
      app.role.toLowerCase().includes(searchText.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || app.status === statusFilter;

    const appDate = new Date(app.dateApplied);
    const matchesFrom = !dateFrom || appDate >= new Date(dateFrom);
    const matchesTo = !dateTo || appDate <= new Date(dateTo + 'T23:59:59');

    return matchesSearch && matchesStatus && matchesFrom && matchesTo;
  });

  return (
    <div className="page">
      <div className="page-header">
        <h2>My Applications</h2>
        <div>
          <Link to="/resumes" style={{ marginRight: '16px' }}>My Resumes</Link>
          <Link to="/dashboard">Back to Dashboard</Link>
        </div>
      </div>

      <div className="card">
        <h3>Add New Application</h3>
        <form onSubmit={handleAddApplication}>
          <div className="field-row" style={{ marginBottom: '12px' }}>
            <input
              type="text"
              placeholder="Company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              required
              style={{ flex: '1', minWidth: '150px' }}
            />
            <input
              type="text"
              placeholder="Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              style={{ flex: '1', minWidth: '150px' }}
            />
            <input
              type="url"
              placeholder="Job Link (optional)"
              value={jobLink}
              onChange={(e) => setJobLink(e.target.value)}
              style={{ flex: '1', minWidth: '150px' }}
            />
            <label style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '12px', color: 'var(--ink-soft)' }}>
              Follow-Up Date:{' '}
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
              />
            </label>
          </div>
          {formError && <p className="error-text">{formError}</p>}
          <button type="submit" disabled={submitting}>
            {submitting ? 'Adding...' : 'Add Application'}
          </button>
        </form>
      </div>

      <div className="card">
        <h3>Search & Filter</h3>
        <div className="field-row">
          <input
            type="text"
            placeholder="Search company or role..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ flex: '1', minWidth: '180px' }}
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
          <label style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '12px', color: 'var(--ink-soft)' }}>
            From:{' '}
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </label>
          <label style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: '12px', color: 'var(--ink-soft)' }}>
            To:{' '}
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </label>
          <button onClick={clearFilters} className="secondary">Clear</button>
        </div>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && !error && filteredApplications.length === 0 && (
        <p>No applications match your filters.</p>
      )}

      {!loading && !error && filteredApplications.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Company</th>
              <th>Role</th>
              <th>Status</th>
              <th>Date Applied</th>
              <th>Follow-Up</th>
              <th>Job Link</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredApplications.map((app) => (
              <tr key={app.id}>
                {editingId === app.id ? (
                  <>
                    <td>
                      <input
                        value={editCompany}
                        onChange={(e) => setEditCompany(e.target.value)}
                        style={{ width: '100%' }}
                      />
                    </td>
                    <td>
                      <input
                        value={editRole}
                        onChange={(e) => setEditRole(e.target.value)}
                        style={{ width: '100%' }}
                      />
                    </td>
                    <td><span className={STAMP_CLASS[app.status]}>{app.status}</span></td>
                    <td>{new Date(app.dateApplied).toLocaleDateString()}</td>
                    <td>
                      <input
                        type="date"
                        value={editFollowUpDate}
                        onChange={(e) => setEditFollowUpDate(e.target.value)}
                        style={{ width: '100%' }}
                      />
                    </td>
                    <td>
                      <input
                        value={editJobLink}
                        onChange={(e) => setEditJobLink(e.target.value)}
                        placeholder="Job Link"
                        style={{ width: '100%' }}
                      />
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button onClick={() => saveEdit(app.id)} style={{ marginRight: '6px' }}>Save</button>
                      <button onClick={cancelEdit} className="secondary">Cancel</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td>{app.company}</td>
                    <td>{app.role}</td>
                    <td>
                      <span className={STAMP_CLASS[app.status]} style={{ marginRight: '8px' }}>{app.status}</span>
                      <select
                        value={app.status}
                        onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        style={{ padding: '4px 6px', fontSize: '12px' }}
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    </td>
                    <td>{new Date(app.dateApplied).toLocaleDateString()}</td>
                    <td>{app.followUpDate ? new Date(app.followUpDate).toLocaleDateString() : '-'}</td>
                    <td>
                      {app.jobLink ? (
                        <a href={app.jobLink} target="_blank" rel="noreferrer">Link</a>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <Link to={`/applications/${app.id}`} style={{ marginRight: '6px' }}>Details</Link>
                      <button onClick={() => startEdit(app)} style={{ marginRight: '6px' }}>Edit</button>
                      <button onClick={() => handleDelete(app.id)} className="danger">Delete</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Applications;