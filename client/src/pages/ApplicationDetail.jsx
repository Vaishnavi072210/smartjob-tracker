import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import ReactMarkdown from 'react-markdown';

function ApplicationDetail() {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [questions, setQuestions] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState('');
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [coverLetter, setCoverLetter] = useState(null);
  const [generatingLetter, setGeneratingLetter] = useState(false);
  const [letterError, setLetterError] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [generatingAnalysis, setGeneratingAnalysis] = useState(false);
  const [analysisError, setAnalysisError] = useState('');

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const response = await api.get(`/applications/${id}`);
        setApplication(response.data);
      } catch (err) {
        setError('Failed to load application.');
      } finally {
        setLoading(false);
      }
    };
    fetchApplication();
  }, [id]);

  useEffect(() => {
    const fetchResumes = async () => {
      try {
        const response = await api.get('/resumes');
        setResumes(response.data.resumes);
      } catch (err) {
        // silently ignore - AI cards will just show no resumes available
      }
    };
    fetchResumes();
  }, []);

  const handleGenerateQuestions = async () => {
    setGenerating(true);
    setGenerateError('');
    try {
      const response = await api.post('/ai/interview-questions', {
        applicationId: id,
      });
      setQuestions(response.data.questions);
    } catch (err) {
      setGenerateError(err.response?.data?.error || 'Failed to generate questions.');
    } finally {
      setGenerating(false);
    }
  };

  const getSelectedResumeText = async () => {
    if (!selectedResumeId) {
      throw new Error('Please select a resume first.');
    }
    const resumeResponse = await api.get(`/resumes/${selectedResumeId}`);
    return resumeResponse.data.resume.textContent;
  };

  const handleGenerateCoverLetter = async () => {
    setLetterError('');
    setGeneratingLetter(true);
    try {
      const resumeText = await getSelectedResumeText();
      const response = await api.post('/ai/cover-letter', {
        applicationId: id,
        resumeText,
      });
      setCoverLetter(response.data.coverLetter);
    } catch (err) {
      setLetterError(err.message || err.response?.data?.error || 'Failed to generate cover letter.');
    } finally {
      setGeneratingLetter(false);
    }
  };

  const handleGenerateAnalysis = async () => {
    setAnalysisError('');
    setGeneratingAnalysis(true);
    try {
      const resumeText = await getSelectedResumeText();
      const response = await api.post('/ai/resume-analysis', {
        applicationId: id,
        resumeText,
      });
      setAnalysis(response.data.analysis);
    } catch (err) {
      setAnalysisError(err.message || err.response?.data?.error || 'Failed to analyze resume.');
    } finally {
      setGeneratingAnalysis(false);
    }
  };

  if (loading) return <div className="page"><p>Loading...</p></div>;
  if (error) return <div className="page"><p className="error-text">{error}</p></div>;
  if (!application) return null;

  return (
    <div className="page">
      <div className="page-header">
        <h2>{application.company} - {application.role}</h2>
        <Link to="/applications">Back to Applications</Link>
      </div>

      <div className="card">
        <h3>Application Details</h3>
        <p><strong>Status:</strong> {application.status}</p>
        <p><strong>Date Applied:</strong> {new Date(application.dateApplied).toLocaleDateString()}</p>
        {application.jobLink && (
          <p><strong>Job Link:</strong> <a href={application.jobLink} target="_blank" rel="noreferrer">{application.jobLink}</a></p>
        )}
        {application.notes && (
          <p><strong>Notes:</strong> {application.notes}</p>
        )}
      </div>

      <div className="card">
        <h3>Interview Questions</h3>
        <p>Generate likely interview questions for this role using AI.</p>
        <button onClick={handleGenerateQuestions} disabled={generating}>
          {generating ? 'Generating...' : 'Generate Interview Questions'}
        </button>
        {generateError && <p className="error-text">{generateError}</p>}
        {questions && (
          <div
            style={{
              marginTop: '16px',
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: '14px',
              lineHeight: '1.6',
            }}
          >
            <ReactMarkdown>{questions}</ReactMarkdown>
          </div>
        )}
      </div>

      <div className="card">
        <h3>Resume</h3>
        <p>Select a saved resume to use for the Cover Letter and Resume Analysis tools below.</p>
        {resumes.length === 0 ? (
          <p>
            No saved resumes yet. <Link to="/resumes">Upload one first</Link>.
          </p>
        ) : (
          <div className="field-row">
            <select
              value={selectedResumeId}
              onChange={(e) => setSelectedResumeId(e.target.value)}
              style={{ flex: '1', minWidth: '200px' }}
            >
              <option value="">Select a resume...</option>
              {resumes.map((resume) => (
                <option key={resume.id} value={resume.id}>
                  {resume.label ? `${resume.label} (${resume.fileName})` : resume.fileName}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="card">
        <h3>Cover Letter</h3>
        <p>Generate a tailored cover letter draft using AI, based on the resume selected above.</p>
        <button onClick={handleGenerateCoverLetter} disabled={generatingLetter || resumes.length === 0}>
          {generatingLetter ? 'Generating...' : 'Generate Cover Letter'}
        </button>
        {letterError && <p className="error-text">{letterError}</p>}
        {coverLetter && (
          <textarea
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            style={{
              marginTop: '16px',
              width: '100%',
              minHeight: '300px',
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: '14px',
              lineHeight: '1.6',
              padding: '12px',
            }}
          />
        )}
      </div>

      <div className="card">
        <h3>Resume Analysis</h3>
        <p>Get an AI assessment of how well the resume selected above matches this role.</p>
        <button onClick={handleGenerateAnalysis} disabled={generatingAnalysis || resumes.length === 0}>
          {generatingAnalysis ? 'Analyzing...' : 'Analyze Resume'}
        </button>
        {analysisError && <p className="error-text">{analysisError}</p>}
        {analysis && (
          <div
            style={{
              marginTop: '16px',
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: '14px',
              lineHeight: '1.6',
            }}
          >
            <ReactMarkdown>{analysis}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}

export default ApplicationDetail;