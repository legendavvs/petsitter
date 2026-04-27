const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');
const { verifyToken } = require('../middleware/authMiddleware');

// GET /api/bookings/my - мої бронювання (власника)
router.get('/my', verifyToken, async (req, res) => {
  try {
    const snapshot = await db.collection('bookings')
      .where('ownerId', '==', req.user.uid)
      .get();

    const bookings = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => {
        const timeA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
        const timeB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
        return timeB - timeA;
      });
    res.json(bookings);
  } catch (error) {
    console.error('Помилка отримання бронювань:', error);
    res.status(500).json({ error: 'Помилка сервера' });
  }
});

// GET /api/bookings/sitter - бронювання для сіттера
router.get('/sitter', verifyToken, async (req, res) => {
  try {
    const snapshot = await db.collection('bookings')
      .where('sitterUserId', '==', req.user.uid)
      .get();

    const bookings = snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .sort((a, b) => {
        const timeA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
        const timeB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
        return timeB - timeA;
      });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: 'Помилка сервера' });
  }
});

// POST /api/bookings - створити бронювання
router.post('/', verifyToken, async (req, res) => {
  try {
    const { sitterId, sitterUserId, sitterName, startDate, endDate, animalName, animalType, message } = req.body;

    if (!sitterId || !startDate || !endDate) {
      return res.status(400).json({ error: 'Вкажіть сіттера та дати' });
    }

    const bookingData = {
      ownerId: req.user.uid,
      ownerName: req.user.name || req.user.email,
      sitterId,
      sitterUserId,
      sitterName: sitterName || '',
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      animalName: animalName || '',
      animalType: animalType || '',
      message: message || '',
      status: 'pending',
      createdAt: new Date(),
    };

    const docRef = await db.collection('bookings').add(bookingData);
    res.status(201).json({ id: docRef.id, ...bookingData });
  } catch (error) {
    console.error('Помилка створення бронювання:', error);
    res.status(500).json({ error: 'Помилка сервера' });
  }
});

// PATCH /api/bookings/:id/status - змінити статус бронювання
router.patch('/:id/status', verifyToken, async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['pending', 'confirmed', 'cancelled'];

    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Недійсний статус' });
    }

    const docRef = db.collection('bookings').doc(req.params.id);
    await docRef.update({ status });
    res.json({ id: req.params.id, status });
  } catch (error) {
    res.status(500).json({ error: 'Помилка сервера' });
  }
});

module.exports = router;
