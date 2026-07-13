import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { Mail, Lock, Eye, EyeOff, Bot, Briefcase, TrendingUp, Sparkles } from 'lucide-react';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', response.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split">
      <div className="auth-formside">
        <div className="auth-card-wrap">
          <div className="auth-page">
            <div className="auth-form-header">
              <h2>Log In</h2>
              <span className="auth-form-id">FORM NO. 07-A</span>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="field-block">
                <label>Email</label>
                <div className="input-with-icon">
                  <span className="field-icon">
                    <Mail size={16} />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="field-block">
                <label>Password</label>
                <div className="input-with-icon">
                  <span className="field-icon">
                    <Lock size={16} />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && <p className="error-text">{error}</p>}

              <button
                type="submit"
                className="btn-primary-lg"
                style={{ width: '100%', marginTop: '8px' }}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="btn-spinner"></span>
                    Logging in...
                  </>
                ) : (
                  'Log In'
                )}
              </button>
            </form>

            <p style={{ marginTop: '16px' }}>
              Don't have an account? <Link to="/signup">Sign up</Link>
            </p>

            <p className="auth-trust-line">
             Secure login - Your job data stays private
            </p>
          </div>
        </div>
      </div>

      <div className="auth-branding">
        <div className="auth-logo">
          <span className="auth-logo-mark">
            <Bot size={16} />
          </span>
          TrackIt AI
        </div>

       <div className="auth-illustration">
          <span className="auth-orbit-icon oi-2"><Briefcase size={34} /></span>
          <span className="auth-orbit-icon oi-3"><TrendingUp size={34} /></span>
          <span className="auth-orbit-icon oi-4"><Sparkles size={34} /></span>
          <span className="auth-orbit-icon oi-5"><Bot size={40} /></span>
        </div>

        <p className="auth-tagline-lg">
          Land your <span className="accent">dream job</span> with AI.<br />
          Track applications. Optimize resumes. Crack interviews.
        </p>
      </div>
    </div>
  );
}

export default Login;