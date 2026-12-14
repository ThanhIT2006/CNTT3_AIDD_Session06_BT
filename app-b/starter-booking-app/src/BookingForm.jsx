import {useEffect, useState} from 'react';

export default function BookingForm({initialRoomId, initialDate}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({
    roomId: initialRoomId,
    owner: 'Nam',
    title: '',
    date: initialDate,
    startTime: '09:00',
    endTime: '10:00',
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/rooms')
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Không thể tải danh sách phòng.');
        setRooms(result);
      })
      .catch((error) => setMessage(error.message));
  }, []);

  const field = (name) => ({value: form[name], onChange: (event) => setForm({...form, [name]: event.target.value})});

  const submit = async (event) => {
    event.preventDefault();
    setMessage('');
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Không thể đặt phòng. Vui lòng thử lại.');
      setMessage('Đã đặt phòng thành công.');
    } catch (error) {
      setMessage(error.message || 'Không thể kết nối máy chủ. Vui lòng thử lại.');
    }
  };

  return (
    <>
      <h1>Đặt phòng</h1>
      <form className="booking-form" onSubmit={submit}>
        <label>Phòng
          <select {...field('roomId')}>{rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}</select>
        </label>
        <label>Nội dung
          <input required value={form.title} onChange={(event) => setForm({...form, title: event.target.value})} />
        </label>
        <label>Ngày <input required type="date" {...field('date')} /></label>
        <div className="time-fields">
          <label>Từ <input required type="time" {...field('startTime')} /></label>
          <label>Đến <input required type="time" {...field('endTime')} /></label>
        </div>
        <button className="button primary">Đặt phòng</button>
        {message && <p className="notice" role="status">{message}</p>}
      </form>
    </>
  );
}
