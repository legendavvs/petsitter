require('dotenv').config();
const express = require('express');
const cors = require('cors');

const sittersRouter = require('./src/routes/sitters');
const bookingsRouter = require('./src/routes/bookings');
const petsRouter = require('./src/routes/pets');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

// Routes
app.use('/api/sitters', sittersRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/pets', petsRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'PetCare UA API працює' });
});

app.listen(PORT, () => {
  console.log(`✅ Сервер запущено на порту ${PORT}`);
});
