const statusColors = {
  booked: 'blue', 'checked-in': 'teal', 'in-consultation': 'orange', completed: 'green', cancelled: 'grey'
};

export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel, cancelling }) {
  const formattedDate = new Date(date).toLocaleDateString('en-GB', { timeZone: 'UTC' });
  return <article className="visit-card">
    <div className="card-head"><div><span className="field-label">Clinician</span><h2>{doctorName}</h2></div>
      <span className={'badge ' + statusColors[status]}>{status}</span></div>
    <dl className="facts">
      <div><dt>Date</dt><dd>{formattedDate}</dd></div>
      <div><dt>Time</dt><dd>{timeSlot}</dd></div>
      <div><dt>Visit type</dt><dd>{visitType === 'video' ? <span className="video-tag">VIDEO</span> : 'In-person'}</dd></div>
      <div><dt>Fee</dt><dd>₹{fee}</dd></div>
    </dl>
    <footer className="card-foot"><small title={appointmentNo}>{appointmentNo}</small>
      {status === 'booked' && <button className="cancel" disabled={cancelling} onClick={() => onCancel(appointmentNo)}>
        {cancelling ? 'Cancelling…' : 'Cancel'}</button>}
    </footer>
  </article>;
}
