const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');
const { verifyToken } = require('../middleware/authMiddleware');

// GET /api/sitters - отримати всіх сіттерів з фільтрацією
router.get('/', async (req, res) => {
  try {
    const { city, animalType, maxPrice } = req.query;
    let query = db.collection('sitters');

    if (city) {
      query = query.where('city', '==', city);
    }

    const snapshot = await query.get();
    let sitters = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // Фільтрація на рівні сервера
    if (animalType) {
      sitters = sitters.filter(s => s.animalTypes && s.animalTypes.includes(animalType));
    }
    if (maxPrice) {
      sitters = sitters.filter(s => s.pricePerDay <= Number(maxPrice));
    }

    res.json(sitters);
  } catch (error) {
    console.error('Помилка отримання сіттерів:', error);
    res.status(500).json({ error: 'Помилка сервера' });
  }
});

// GET /api/sitters/:id - отримати одного сіттера
router.get('/:id', async (req, res) => {
  try {
    const doc = await db.collection('sitters').doc(req.params.id).get();
    if (!doc.exists) {
      return res.status(404).json({ error: 'Сіттера не знайдено' });
    }
    res.json({ id: doc.id, ...doc.data() });
  } catch (error) {
    res.status(500).json({ error: 'Помилка сервера' });
  }
});

// POST /api/sitters - створити профіль сіттера
router.post('/', verifyToken, async (req, res) => {
  try {
    const { name, city, pricePerDay, animalTypes, description, photoURL, avatar } = req.body;

    if (!name || !city || !pricePerDay || !animalTypes) {
      return res.status(400).json({ error: 'Заповніть всі обов\'язкові поля' });
    }

    const sitterData = {
      userId: req.user.uid,
      name,
      city,
      pricePerDay: Number(pricePerDay),
      animalTypes,
      description: description || '',
      photoURL: photoURL || '',
      avatar: avatar || '👨‍🦱',
      rating: 0,
      reviewsCount: 0,
      createdAt: new Date(),
    };

    const docRef = await db.collection('sitters').add(sitterData);
    res.status(201).json({ id: docRef.id, ...sitterData });
  } catch (error) {
    console.error('Помилка створення сіттера:', error);
    res.status(500).json({ error: 'Помилка сервера' });
  }
});

// PUT /api/sitters/:id - оновити профіль сіттера
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const docRef = db.collection('sitters').doc(req.params.id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Сіттера не знайдено' });
    }
    if (doc.data().userId !== req.user.uid) {
      return res.status(403).json({ error: 'Немає прав для редагування' });
    }

    const { name, city, pricePerDay, animalTypes, description, avatar } = req.body;
    await docRef.update({ name, city, pricePerDay: Number(pricePerDay), animalTypes, description, avatar });

    res.json({ id: req.params.id, ...req.body });
  } catch (error) {
    res.status(500).json({ error: 'Помилка сервера' });
  }
});

module.exports = router;
