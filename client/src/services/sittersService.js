import { db } from '../firebase/config';
import {
  collection,
  getDocs,
  getDoc,
  doc,
  query,
  where,
  addDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';

const API_URL = import.meta.env.VITE_API_URL;

// Отримати всіх сіттерів (через backend API)
export const getSitters = async (filters = {}) => {
  const params = new URLSearchParams();
  if (filters.city) params.append('city', filters.city);
  if (filters.animalType) params.append('animalType', filters.animalType);
  if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);

  const res = await fetch(`${API_URL}/sitters?${params.toString()}`);
  if (!res.ok) throw new Error('Помилка завантаження сіттерів');
  return res.json();
};

// Отримати одного сіттера
export const getSitterById = async (id) => {
  const res = await fetch(`${API_URL}/sitters/${id}`);
  if (!res.ok) throw new Error('Сіттера не знайдено');
  return res.json();
};

// Створити профіль сіттера
export const createSitter = async (data, token) => {
  const res = await fetch(`${API_URL}/sitters`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Помилка створення профілю');
  return res.json();
};

// Оновити профіль сіттера
export const updateSitter = async (id, data, token) => {
  const res = await fetch(`${API_URL}/sitters/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Помилка оновлення профілю');
  return res.json();
};

// Отримати профіль сіттера поточного користувача (Firestore напряму)
export const getMySitterProfile = async (userId) => {
  const q = query(collection(db, 'sitters'), where('userId', '==', userId));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() };
};
