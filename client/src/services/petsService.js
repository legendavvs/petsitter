const API_URL = import.meta.env.VITE_API_URL;

export const getMyPets = async (token) => {
  const res = await fetch(`${API_URL}/pets`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Помилка завантаження тварин');
  return res.json();
};

export const createPet = async (data, token) => {
  const res = await fetch(`${API_URL}/pets`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Помилка створення тварини');
  return res.json();
};

export const updatePet = async (id, data, token) => {
  const res = await fetch(`${API_URL}/pets/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Помилка оновлення тварини');
  return res.json();
};

export const deletePet = async (id, token) => {
  const res = await fetch(`${API_URL}/pets/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!res.ok) throw new Error('Помилка видалення тварини');
  return res.json();
};
