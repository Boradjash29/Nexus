import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      const url = isLogin ? '/auth/login' : '/auth/register';
      const body = isLogin ? { email: form.email, password: form.password }
                           : { username: form.username, email: form.email, password: form.password };
      const { data } = await api.post(url, body);

      if (isLogin) {
        login(data.user, data.token);
        nav('/app');
      } else {
        setMessage({ type: 'success', text: 'Registration successful! Please log in.' });
        setTimeout(() => nav('/login'), 1500);
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Something went wrong' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div style={{ fontSize: 32, marginBottom: 12, textAlign: 'center' }}>💬</div>
        <h2 style={{ textAlign: 'center' }}>{isLogin ? 'Welcome back!' : 'Create account'}</h2>
        <div className="subtitle" style={{ textAlign: 'center' }}>
          {isLogin ? 'Login to continue to Nexus' : 'Start chatting in seconds'}
        </div>

        {message && <div className={`alert ${message.type}`}>{message.text}</div>}

        <form onSubmit={submit}>
          {!isLogin && (
            <div className="form-group">
              <label>Username</label>
              <input name="username" value={form.username} onChange={handle} placeholder="e.g. CoolDude" autoComplete="username" />
            </div>
          )}
          <div className="form-group">
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={handle} placeholder="you@example.com" autoComplete="email" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input name="password" type="password" value={form.password} onChange={handle} placeholder="••••••••" autoComplete={isLogin ? 'current-password' : 'new-password'} />
          </div>
          <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
            {loading ? 'Loading...' : isLogin ? 'Login' : 'Create Account'}
          </button>
        </form>

        <div className="auth-switch" onClick={() => nav(isLogin ? '/register' : '/login')}>
          {isLogin ? "Don't have an account? Register" : 'Already have an account? Login'}
        </div>
        <Link to="/" className="back-link">← Back to Home</Link>
      </div>
    </div>
  );
}
