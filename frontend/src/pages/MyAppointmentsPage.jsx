import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const statuses = ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'];

export default function MyAppointmentsPage() {
  const { api } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');
  const [pending, setPending] = useState([]);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    api('/appointments/my', { signal: controller.signal }).then(data => setAppointments(data.appointments))
      .catch(() => { if (!controller.signal.aborted) setError('Unable to load your appointments. Please try again.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [api, attempt]);

  async function cancel(appointmentNo) {
    const item = appointments.find(a => a.appointmentNo === appointmentNo);
    if (!item) return;
    setActionError(''); setPending(ids => [...ids, item._id]);
    try {
      const { appointment } = await api('/appointments/' + item._id + '/cancel', { method: 'PATCH' });
      setAppointments(rows => rows.map(a => a._id === appointment._id ? appointment : a));
    } catch (err) { setActionError(err.message); }
    finally { setPending(ids => ids.filter(id => id !== item._id)); }
  }

  const visible = appointments.filter(a => (status === 'All' || status === a.status) && (type === 'All' || type === a.visitType));
  return <main className="shell"><header className="page-heading"><div><p className="eyebrow">Patient portal</p><h1>My appointments</h1></div>
    <Link to="/book" className="primary">Book a visit <span aria-hidden="true">↗</span></Link></header>
    <div className="filter-bar"><label>Status<select value={status} onChange={e => setStatus(e.target.value)}>
      <option>All</option>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Visit type<select value={type} onChange={e => setType(e.target.value)}>
        <option>All</option><option value="in-person">In-person</option><option value="video">Video</option></select></label>
      {!loading && !error && <span className="count">{visible.length} {visible.length === 1 ? 'appointment' : 'appointments'}</span>}</div>
    {loading ? <p className="notice" role="status">Loading your appointments…</p> : error ?
      <div className="alert" role="alert">{error} <button className="text-button" onClick={() => setAttempt(n => n + 1)}>Retry</button></div> :
      <>{actionError && <p className="alert" role="alert">{actionError}</p>}
        {visible.length ? <div className="cards">{visible.map(a => <AppointmentCard key={a._id} appointmentNo={a.appointmentNo}
          doctorName={a.doctorId?.name || 'Unknown clinician'} date={a.date} timeSlot={a.timeSlot} visitType={a.visitType}
          status={a.status} fee={a.fee} onCancel={cancel} cancelling={pending.includes(a._id)} />)}</div> :
          <div className="empty"><h2>{appointments.length ? 'No matching appointments' : 'No appointments yet'}</h2>
            <p>{appointments.length ? 'Change a filter to see more visits.' : 'Choose a doctor and time for your first consultation.'}</p></div>}</>}
  </main>;
}
