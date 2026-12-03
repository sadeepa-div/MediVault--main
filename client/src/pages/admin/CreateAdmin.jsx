import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api';
import Logo from '../../components/Logo';
import { Field } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';

export default function CreateAdmin({ standalone = false }) {
  const nav = useNavigate();
  const { showToast } = useAuth();
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    const body = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setBusy(true);
    try {
      const { message } = await api('/auth/register-admin', { method: 'POST', body });
      if (standalone) {
        setConfirmation(message);
      } else {
        showToast(message);
        nav('/admin/users');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const form = confirmation ? (
    <div className="auth-form">
      <h1>Admin account created</h1>
      <p role="status">{confirmation}</p>
      <button className="btn lg block" onClick={() => nav('/login', { state: { from: '/admin' } })}>Go to admin sign-in</button>
    </div>
  ) : (
    <form className="auth-form" onSubmit={submit}>
      <h1>Create admin account</h1>
      {error && <div className="notice error" role="alert">{error}</div>}
      <fieldset className="admin-account-fields" disabled={busy} aria-label="New administrator details">
        <Field label="Full name"><input name="full_name" maxLength={120} required /></Field>
        <Field label="Phone number"><input name="phone" type="tel" maxLength={20} required /></Field>
        <Field label="Address"><textarea name="address" maxLength={255} rows={2} required /></Field>
        <Field label="ID number"><input name="id_no" maxLength={20} required /></Field>
        <Field label="Username"><input name="username" maxLength={50} required /></Field>
        <Field label="Email"><input name="email" type="email" maxLength={120} required /></Field>
        <Field label="Password">
          <input name="password" type="password" autoComplete="new-password" minLength={12} required />
        </Field>
        <button className="btn lg block">{busy ? 'Creating account…' : 'Create admin account'}</button>
      </fieldset>
    </form>
  );

  if (!standalone) return form;

  return (
    <div className="auth">
      <div className="auth-art"><Logo light /></div>
      <div className="auth-form-wrap">{form}</div>
    </div>
  );
}
