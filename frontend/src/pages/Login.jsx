import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, error } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('producer@demo.com');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    const ok = await login(email, password);
    setLoading(false);
    if (ok) navigate('/');
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="h2-mark" style={{ marginBottom: 16 }}>H2</div>
        <h1>Hydrogen Tracker</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: -8 }}>
          Sign in to your dashboard
        </p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <div className="error-text">{error}</div>}

          <button className="btn" type="submit" style={{ width: '100%', marginTop: 20 }} disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <div className="hint-text">
          Demo accounts (after running the seed script), password for all: <code>password123</code>
          <br />
          producer@demo.com · logistics@demo.com · customer@demo.com · admin@demo.com
        </div>
      </div>
    </div>
  );
}
