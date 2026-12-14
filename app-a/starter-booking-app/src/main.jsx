import {createRoot} from 'react-dom/client';
import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import './styles.css';

const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

function App() {
  const [hash, setHash] = useState(window.location.hash || '#booking');

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash || '#booking');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const [page, query = ''] = hash.slice(1).split('?');
  const params = new URLSearchParams(query);
  const activePage = ['booking', 'rooms', 'my-bookings'].includes(page) ? page : 'booking';
  const selectedRoom = params.get('room') || '1';
  const selectedDate = params.get('date') || today();

  return (
    <>
      <header className="topbar">
        <a className="brand" href="#booking">Đặt phòng họp</a>
        <nav aria-label="Điều hướng chính">
          <a className={activePage === 'booking' ? 'active' : ''} href="#booking">Đặt phòng</a>
          <a className={activePage === 'rooms' ? 'active' : ''} href="#rooms">Phòng họp</a>
          <a className={activePage === 'my-bookings' ? 'active' : ''} href="#my-bookings">Lịch của tôi</a>
        </nav>
      </header>
      <main>
        {activePage === 'rooms' && <RoomsPage />}
        {activePage === 'my-bookings' && <MyBookingsPage />}
        {activePage === 'booking' && (
          <BookingForm key={`${selectedRoom}-${selectedDate}`} initialRoomId={selectedRoom} initialDate={selectedDate} />
        )}
      </main>
    </>
  );
}

function RoomsPage() {
  const [date, setDate] = useState(today);
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.all([
      fetch('/api/rooms').then(readResponse),
      fetch(`/api/bookings?date=${encodeURIComponent(date)}`).then(readResponse),
    ])
      .then(([roomList, bookingList]) => {
        if (active) {
          setRooms(roomList);
          setBookings(bookingList);
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [date]);

  return (
    <>
      <h1>Phòng họp</h1>
      <label className="date-filter">Ngày: {formatDate(date)}
        <input aria-label="Chọn ngày xem phòng" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      </label>
      {error && <p className="notice error" role="alert">{error}</p>}
      {loading ? <p>Đang tải danh sách phòng…</p> : (
        <section className="card-grid" aria-label="Danh sách phòng họp">
          {rooms.map((room) => {
            const roomBookings = bookings.filter((booking) => booking.room_id === room.id);
            return (
              <article className="card" key={room.id}>
                <h2>{room.name}</h2>
                <p>Sức chứa: {room.capacity} người</p>
                {roomBookings.length ? roomBookings.map((booking) => (
                  <p className="booking-time" key={booking.id}>
                    {booking.start_time}–{booking.end_time} đã đặt
                  </p>
                )) : <p>Còn trống cả ngày</p>}
                <a className="button primary" href={`#booking?room=${room.id}&date=${date}`}>Đặt phòng này</a>
              </article>
            );
          })}
          {!rooms.length && <p>Chưa có phòng họp.</p>}
        </section>
      )}
    </>
  );
}

function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadBookings = () => {
    setLoading(true);
    setError('');
    fetch('/api/bookings?owner=Nam')
      .then(readResponse)
      .then(setBookings)
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const cancelBooking = async (booking) => {
    if (!window.confirm(`Bạn có chắc muốn hủy lịch “${booking.title}” không?`)) return;
    setError('');
    try {
      const response = await fetch(`/api/bookings/${booking.id}/cancel?owner=Nam`, {method: 'POST'});
      await readResponse(response);
      loadBookings();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <>
      <h1>Lịch của tôi</h1>
      {error && <p className="notice error" role="alert">{error}</p>}
      {loading ? <p>Đang tải lịch…</p> : (
        <section className="card-grid" aria-label="Lịch đã đặt">
          {bookings.map((booking) => (
            <article className="card" key={booking.id}>
              <h2>{booking.title}</h2>
              <p>{booking.room_name}</p>
              <p>{formatDate(booking.date)} · {booking.start_time}–{booking.end_time}</p>
              <span className={`status ${booking.status === 'cancelled' ? 'cancelled' : 'booked'}`}>
                {booking.status === 'cancelled' ? 'Đã hủy' : 'Đã đặt'}
              </span>
              {booking.status === 'booked' && (
                <button className="button secondary" type="button" onClick={() => cancelBooking(booking)}>Hủy lịch</button>
              )}
            </article>
          ))}
          {!bookings.length && <p>Bạn chưa có lịch đặt phòng nào.</p>}
        </section>
      )}
    </>
  );
}

async function readResponse(response) {
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Không thể tải dữ liệu. Vui lòng thử lại.');
  return result;
}

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

createRoot(document.getElementById('root')).render(<App />);
