import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

const port = Number(process.env.PORT || 5191);

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms').all());
  }
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const conditions = [];
    const values = [];
    if (url.searchParams.has('owner')) {
      conditions.push('b.owner = ?');
      values.push(url.searchParams.get('owner'));
    }
    if (url.searchParams.has('date')) {
      conditions.push("b.date = ? AND b.status = 'booked'");
      values.push(url.searchParams.get('date'));
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const bookings = db.prepare(`
      SELECT b.*, r.name AS room_name, r.capacity
      FROM bookings b JOIN rooms r ON r.id = b.room_id
      ${where}
      ORDER BY b.date, b.start_time, b.id
    `).all(...values);
    return send(response, 200, bookings);
  }
  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if (request.method === 'POST' && cancelMatch) {
    const owner = url.searchParams.get('owner');
    if (!owner) return send(response, 400, {error: 'Thiếu thông tin người đặt lịch'});
    const booking = db.prepare('SELECT id, status FROM bookings WHERE id = ? AND owner = ?').get(Number(cancelMatch[1]), owner);
    if (!booking) return send(response, 404, {error: 'Không tìm thấy lịch đặt phòng'});
    if (booking.status !== 'booked') return send(response, 409, {error: 'Lịch này đã được hủy'});
    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(booking.id);
    return send(response, 200, {ok: true});
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    let booking;
    try {
      booking = JSON.parse(raw);
    } catch {
      return send(response, 400, {error: 'Dữ liệu đặt phòng không hợp lệ'});
    }
    const {roomId, owner, title, date, startTime, endTime} = booking;
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const clash = db
      .prepare("SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status = 'booked' AND start_time < ? AND end_time > ?")
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare("INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?, 'booked')").run(
      roomId, owner, title, date, startTime, endTime,
    );
    return send(response, 201, {ok: true});
  }
  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(port, () => console.log(`API: http://localhost:${port}`));
