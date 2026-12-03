import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User, Lock, ShieldCheck, Store, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

const accounts = [
  { role: 'customer', label: 'Customer', home: '/', signup: '/register', signupLabel: 'Create a customer account', demo: ['nimal', 'user123'] },
  { role: 'owner', label: 'Pharmacy owner', home: '/owner', signup: '/register-pharmacy', signupLabel: 'Register a pharmacy', demo: ['cityhealth', 'owner123'] },
  { role: 'admin', label: 'Admin', home: '/admin', signup: '/register-admin', signupLabel: 'Create admin account' },
];

function accountForPath(path) {
  if (path === '/admin' || path?.startsWith('/admin/')) return accounts[2];
  if (path === '/owner' || path?.startsWith('/owner/')) return accounts[1];
  return accounts[0];
}

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const { state } = useLocation();
  const from = state?.from;
  const [mode, setMode] = useState('signin');
  const [account, setAccount] = useState(() => accountForPath(from));
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      await login(form.username, form.password, account.role);
      nav(from && accountForPath(from).role === account.role ? from : account.home);
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  const fillDemo = () => {
    const [username, password] = account.demo;
    setForm({ username, password });
    setError('');
  };

  return (
    <div className="auth">
      <div className="auth-art">
        <Logo light />
        <h2>Welcome to MediVault.</h2>
        <ul>
          <li><ShoppingBag size={18} /> Customers: search, order and track medicine</li>
          <li><Store size={18} /> Owners: manage orders, inventory and sales</li>
          <li><ShieldCheck size={18} /> Admins: approve pharmacies and view analytics</li>
        </ul>
      </div>
      <div className="auth-form-wrap">
        <div className="auth-form">
          <div className="account-options" role="group" aria-label="Account action">
            <button type="button" className={`btn ${mode === 'signin' ? '' : 'outline'}`} aria-pressed={mode === 'signin'} disabled={busy} onClick={() => setMode('signin')}>Sign in</button>
            <button type="button" className={`btn ${mode === 'signup' ? '' : 'outline'}`} aria-pressed={mode === 'signup'} disabled={busy} onClick={() => setMode('signup')}>Sign up</button>
          </div>
          <div className="account-options" role="group" aria-label="Account type">
            {accounts.map((option) => (
              <button key={option.role} type="button" className={`btn ${account === option ? '' : 'outline'}`} aria-pressed={account === option} disabled={busy} onClick={() => {
                if (account === option) return;
                setAccount(option);
                setForm({ username: '', password: '' });
                setError('');
              }}>{option.label}</button>
            ))}
          </div>
          {mode === 'signin' ? (
            <form className="auth-form" onSubmit={submit}>
              {from === '/admin/create-account' && account.role === 'admin' && (
                <p className="muted">Sign in as an existing administrator to create another admin account.</p>
              )}
              {error && <div className="notice error" role="alert">{error}</div>}
              <label className="input-icon"><User size={18} /><input aria-label="Username or email" autoComplete="username" placeholder="Username or email" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required /></label>
              <label className="input-icon"><Lock size={18} /><input aria-label="Password" autoComplete="current-password" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>
              <button className="btn lg block" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
              {account.demo && (
                <div className="demo">
                  <button type="button" disabled={busy} onClick={fillDemo}>
                    Use demo {account.label.toLowerCase()} account
                  </button>
                </div>
              )}
            </form>
          ) : (
            <>
              <Link className="btn lg block" to={account.signup}>{account.signupLabel}</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
