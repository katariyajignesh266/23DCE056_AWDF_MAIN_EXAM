import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { request } from '../api';

export default function LoginPage() {
  const { user, login } = useAuth();
  const [register, setRegister] = useState(false);
  const [fields, setFields] = useState({ name: '', phone: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (user?.role === 'doctor') return <Navigate to="/doctor" replace />;
  if (user?.role === 'patient') return <Navigate to="/my-appointments" replace />;
  if (user) return <main className="shell"><h1>Account access</h1><p>This clinic portal supports patient and doctor accounts.</p></main>;

  const change = e => setFields(previous => ({ ...previous, [e.target.name]: e.target.value }));
  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      if (register) await request('/auth/register', { method: 'POST', body: fields });
      await login(fields.email, fields.password);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <main className="shell login-layout">
    <section className="intro"><p className="eyebrow">Clinic appointments</p>
      <h1>Your care,<br /><em>on schedule.</em></h1>
      <p>Book an in-person or video consultation and follow your appointment from booking to completion.</p>
      <div className="clinic-hours"><span className="slot-symbol" aria-hidden="true">◷</span>
        <div><strong>Consultation slots</strong><span>09:00 – 12:30 · Every 30 minutes</span></div></div>
    </section>
    <section className="panel auth-panel"><h2>{register ? 'Create an account' : 'Welcome back'}</h2>
      <p>{register ? 'Register as a patient to book your first visit.' : 'Sign in to your clinic account.'}</p>
      <form onSubmit={submit}>
        {register && <><label>Full name<input required name="name" autoComplete="name" value={fields.name} onChange={change} /></label>
          <label>Phone number<input type="tel" required pattern="[0-9]{10}" title="Enter 10 digits" name="phone" autoComplete="tel-national" value={fields.phone} onChange={change} /></label></>}
        <label>Email address<input type="email" name="email" autoComplete="username" required value={fields.email} onChange={change} /></label>
        <label>Password<input type="password" name="password" autoComplete={register ? 'new-password' : 'current-password'} required value={fields.password} onChange={change} /></label>
        {error && <p className="alert" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
      </form>
      <button className="switch" disabled={busy} onClick={() => { setRegister(!register); setError(''); }}>
        {register ? 'Already registered? Sign in' : 'New patient? Create an account'}
      </button>
    </section>
  </main>;
}
