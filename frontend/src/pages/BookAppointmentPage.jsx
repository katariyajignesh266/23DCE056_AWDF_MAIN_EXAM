import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { api } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const doctor = doctors.find(d => d._id === doctorId);
  const fee = doctor && (visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee);

  useEffect(() => {
    const controller = new AbortController();
    api('/doctors', { signal: controller.signal }).then(data => setDoctors(data.doctors))
      .catch(e => { if (!controller.signal.aborted) setError(e.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [api]);

  async function book(e) {
    e.preventDefault(); setSaving(true); setError(''); setConfirmation('');
    try {
      const { appointment } = await api('/appointments', { method: 'POST', body: { doctorId, date, timeSlot, visitType } });
      setConfirmation(appointment.appointmentNo);
      setTimeSlot('');
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  return <main className="shell"><header className="page-heading"><div><p className="eyebrow">Patient portal</p><h1>Book a visit</h1></div></header>
    {loading ? <p className="notice" role="status">Loading doctors…</p> :
      <div className="booking-grid"><form className="panel form-panel" onSubmit={book}><h2>Consultation details</h2>
        <label>Doctor<select required value={doctorId} onChange={e => setDoctorId(e.target.value)}>
          <option value="">Choose a doctor</option>{doctors.map(d => <option key={d._id} value={d._id} disabled={!d.isAvailable}>
            {d.name} · {d.specialization}{d.isAvailable ? '' : ' · Unavailable'}</option>)}</select></label>
        <div className="pair"><label>Date<input type="date" required min={new Date().toISOString().slice(0, 10)} value={date} onChange={e => setDate(e.target.value)} /></label>
          <label>Time slot<select required value={timeSlot} onChange={e => setTimeSlot(e.target.value)}>
            <option value="">Choose time</option>{slots.map(s => <option key={s}>{s}</option>)}</select></label></div>
        <label>Visit type<select value={visitType} onChange={e => setVisitType(e.target.value)}>
          <option value="in-person">In-person</option><option value="video">Video</option></select></label>
        {error && <p className="alert" role="alert">{error}</p>}
        {confirmation && <div className="success" role="status">Booking confirmed · {confirmation}<br /><Link to="/my-appointments">View my appointments</Link></div>}
        <button className="primary" disabled={saving || !doctor?.isAvailable}>{saving ? 'Booking…' : 'Confirm booking'}</button>
      </form><aside className="fee-panel"><p className="eyebrow">Visit summary</p><h2>{doctor?.name || 'Choose a doctor'}</h2>
        <p>{doctor?.specialization || 'Your consultation details will appear here.'}</p>
        <div className="payable" aria-live="polite">Payable fee: <strong>{doctor ? '₹' + fee : '—'}</strong></div>
        <p>Video consultations are billed at 80% of the regular fee.</p>
      </aside></div>}
  </main>;
}
