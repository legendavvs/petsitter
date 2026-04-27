const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase');
const { verifyToken } = require('../middleware/authMiddleware');

// GET /api/pets - отримати всіх тварин поточного користувача
router.get('/', verifyToken, async (req, res) => {
  try {
    const snapshot = await db.collection('pets')
      .where('ownerId', '==', req.user.uid)
      .get();
      
    const pets = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(pets);
  } catch (error) {
    console.error('Помилка отримання тварин:', error);
    res.status(500).json({ error: 'Помилка сервера' });
  }
});

// POST /api/pets - додати нову тварину
router.post('/', verifyToken, async (req, res) => {
  try {
    const { name, type, age, description, photoURL } = req.body;

    if (!name || !type) {
      return res.status(400).json({ error: "Ім'я та тип тварини обов'язкові" });
    }

    const newPet = {
      ownerId: req.user.uid,
      name,
      type, // 'dog' або 'cat'
      age: age || '',
      description: description || '',
      photoURL: photoURL || '',
      createdAt: new Date(),
    };

    const docRef = await db.collection('pets').add(newPet);
    res.status(201).json({ id: docRef.id, ...newPet });
  } catch (error) {
    console.error('Помилка додавання тварини:', error);
    res.status(500).json({ error: 'Помилка сервера' });
  }
});

// PUT /api/pets/:id - оновити інформацію про тварину
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const docRef = db.collection('pets').doc(req.params.id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Тварину не знайдено' });
    }
    
    if (doc.data().ownerId !== req.user.uid) {
      return res.status(403).json({ error: 'Немає прав для редагування' });
    }

    const { name, type, age, description, photoURL } = req.body;
    await docRef.update({ name, type, age, description, photoURL });

    res.json({ id: req.params.id, ...req.body });
  } catch (error) {
    console.error('Помилка оновлення тварини:', error);
    res.status(500).json({ error: 'Помилка сервера' });
  }
});

// DELETE /api/pets/:id - видалити тварину
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const docRef = db.collection('pets').doc(req.params.id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Тварину не знайдено' });
    }

    if (doc.data().ownerId !== req.user.uid) {
      return res.status(403).json({ error: 'Немає дозволу на видалення' });
    }

    await docRef.delete();
    res.json({ message: 'Тварину видалено' });
  } catch (error) {
    console.error('Помилка видалення тварини:', error);
    res.status(500).json({ error: 'Помилка сервера' });
  }
});

module.exports = router;
