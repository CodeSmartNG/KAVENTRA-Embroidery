import { useState } from 'react';
import { authApi } from '../services/api';

export default function Auth({ onAuth }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'customer',
    storeName: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload =
        mode === 'login'
          ? { email: form.email, password: form.password }
          : form;
      const data =
        mode === 'login'
          ? await authApi.login(payload)
          : await authApi.register(payload);
      localStorage.setItem('kaventra_token', data.token);
      onAuth(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <h2>{mode === 'login' ? 'Sign in' : 'Create account'}</h2>
      <p className="muted">KAVENTRA Embroidery Market</p>

      <form onSubmit={submit}>
        {mode === 'register' && (
          <input
            name="name"
            placeholder="Full name"
            value={form.name}
            onChange={update}
            required
          />
        )}
        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={update}
          required
        />
        <input
          name="password"
          type="password"
          placeholder="Password (min 6 chars)"
          value={form.password}
          onChange={update}
          required
        />

        {mode === 'register' && (
          <>
            <select name="role" value={form.role} onChange={update}>
              <option value="customer">Customer</option>
              <option value="seller">Seller</option>
            </select>
            {form.role === 'seller' && (
              <input
                name="storeName"
                placeholder="Store name"
                value={form.storeName}
                onChange={update}
                required
              />
            )}
          </>
        )}

        {error && <p className="error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Register'}
        </button>
      </form>

      <button
        className="link"
        type="button"
        onClick={() => {
          setMode(mode === 'login' ? 'register' : 'login');
          setError('');
        }}
      >
        {mode === 'login'
          ? 'No account? Register'
          : 'Already registered? Sign in'}
      </button>
    </div>
  );
}
