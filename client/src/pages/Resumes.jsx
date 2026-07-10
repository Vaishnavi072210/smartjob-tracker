import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

function Resumes() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [file, setFile] = useState(null);
  const [label, setLabel] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const fetchResumes = async () => {
    try {
      const response = await api.get('/resumes');
      setResumes(response.data.resumes);
    } catch (err) {
      setError('Failed to load resumes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setUploadError('');

    if (!file) {
      setUploadError('Please choose a file first.');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);
    if (label) {
      formData.append('label', label);
    }

    setUploading(true);
    try {
      await api.post('/resumes/upload', formData);
      setFile(null);
      setLabel('');
      e.target.reset();
      fetchResumes();
    } catch (err) {
      setUploadError(err.response?.data?.error || 'Failed to upload resume.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>My Resumes</h2>
        <Link to="/applications">Back to Applications</Link>
      </div>

      <div className="card">
        <h3>Upload a Resume</h3>
        <form onSubmit={handleUpload}>
          <div className="field-row" style={{ marginBottom: '12px' }}>
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileChange}
            />
            <input
              type="text"
              placeholder="Label (optional, e.g. 'General SWE resume')"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              style={{ flex: '1', minWidth: '200px' }}
            />
          </div>
          {uploadError && <p className="error-text">{uploadError}</p>}
          <button type="submit" disabled={uploading}>
            {uploading ? 'Uploading...' : 'Upload Resume'}
          </button>
        </form>
      </div>

      <div className="card">
        <h3>Saved Resumes</h3>
        {loading && <p>Loading...</p>}
        {error && <p className="error-text">{error}</p>}
        {!loading && !error && resumes.length === 0 && (
          <p>No resumes uploaded yet.</p>
        )}
        {!loading && !error && resumes.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>File Name</th>
                <th>Label</th>
                <th>Uploaded</th>
              </tr>
            </thead>
            <tbody>
              {resumes.map((resume) => (
                <tr key={resume.id}>
                  <td>{resume.fileName}</td>
                  <td>{resume.label || '-'}</td>
                  <td>{new Date(resume.uploadedAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Resumes;