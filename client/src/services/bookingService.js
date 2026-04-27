const API_URL = import.meta.env.VITE_API_URL;

// Отримати мої бронювання (власник)
export const getMyBookings = async (token) => {
  const res = await fetch(`${API_URL}/bookings/my`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Помилка завантаження бронювань');
  return res.json();
};

// Отримати бронювання для сіттера
export const getSitterBookings = async (token) => {
  const res = await fetch(`${API_URL}/bookings/sitter`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Помилка завантаження бронювань');
  return res.json();
};

// Створити бронювання
export const createBooking = async (data, token) => {
  const res = await fetch(`${API_URL}/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Помилка створення бронювання');
  return res.json();
};

// Змінити статус бронювання
export const updateBookingStatus = async (id, status, token) => {
  const res = await fetch(`${API_URL}/bookings/${id}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error('Помилка оновлення статусу');
  return res.json();
};
