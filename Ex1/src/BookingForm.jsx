import {useEffect, useState} from 'react';

const EQUIPMENT_OPTIONS = ['Máy chiếu', 'Micro', 'Bảng trắng'];
const empty = {roomId: '1', owner: 'Nam', title: '', date: '2026-12-16', startTime: '09:00', endTime: '10:00'};

export default function BookingForm({initialRoomId}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({...empty, roomId: initialRoomId ? String(initialRoomId) : empty.roomId});
  const [equipment, setEquipment] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/rooms').then((response) => response.json()).then(setRooms);
  }, []);

  const field = (name) => ({value: form[name], onChange: (event) => setForm({...form, [name]: event.target.value})});

  const toggleEquipment = (item) => {
    setEquipment((prev) => {
      const next = new Set(prev);
      if (next.has(item)) {
        next.delete(item);
      } else {
        next.add(item);
      }
      return EQUIPMENT_OPTIONS.filter((option) => next.has(option));
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify({...form, equipment}),
    });
    const result = await response.json();
    setMessage(response.ok ? 'Đã đặt phòng' : result.error);
    if (response.ok) {
      setEquipment([]);
    }
  };

  return (
    <form onSubmit={submit}>
      <label>Phòng <select {...field('roomId')}>{rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
      <label>Nội dung <input {...field('title')} /></label>
      <label>Ngày <input type="date" {...field('date')} /></label>
      <label>Từ <input type="time" {...field('startTime')} /></label>
      <label>Đến <input type="time" {...field('endTime')} /></label>
      <fieldset className="equipment-group">
        <legend>Thiết bị cần chuẩn bị</legend>
        <div className="equipment-options">
          {EQUIPMENT_OPTIONS.map((item) => (
            <label key={item} className="equipment-option">
              <input
                type="checkbox"
                checked={equipment.includes(item)}
                onChange={() => toggleEquipment(item)}
              />
              <span>{item}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <button>Đặt phòng</button>
      {message && <p>{message}</p>}
    </form>
  );
}
