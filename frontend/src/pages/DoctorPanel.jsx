import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function DoctorPanel() {
  const { api } = useAuth();
  const [id, setId] = useState('');
  const [status, setStatus] = useState('checked-in');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function advance(e) {
    e.preventDefault(); setBusy(true); setError(''); setFeedback('');
    try {
      const { appointment } = await api('/appointments/' + id.trim() + '/status', { method: 'PATCH', body: { status } });
      setFeedback(appointment.appointmentNo + ' is now ' + appointment.status + '.');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <main className="shell"><header className="page-heading"><div><p className="eyebrow">Clinical workspace</p><h1>Doctor panel</h1></div></header>
    <form className="panel form-panel narrow" onSubmit={advance}><h2>Update visit status</h2>
      <label>Appointment ID<input value={id} onChange={e => setId(e.target.value)} required pattern="[0-9a-fA-F]{24}" title="24-character database ID" /></label>
      <label>Next status<select value={status} onChange={e => setStatus(e.target.value)}>
        <option value="checked-in">Checked-in</option><option value="in-consultation">In-consultation</option><option value="completed">Completed</option></select></label>
      {feedback && <p className="success" role="status">{feedback}</p>}{error && <p className="alert" role="alert">{error}</p>}
      <button className="primary" disabled={busy}>{busy ? 'Updating…' : 'Update status'}</button>
    </form></main>;
}
