import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Paper, Chip, Button, CircularProgress,
  Alert, Tabs, Tab,
} from '@mui/material';
import { BookOnline, CheckCircle, Cancel, Pending } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { getMyBookings, getSitterBookings, updateBookingStatus } from '../services/bookingService';
import dayjs from 'dayjs';
import 'dayjs/locale/uk';

dayjs.locale('uk');

const STATUS_CONFIG = {
  pending: { label: 'Очікує', color: 'warning', icon: <Pending fontSize="small" /> },
  confirmed: { label: 'Підтверджено', color: 'success', icon: <CheckCircle fontSize="small" /> },
  cancelled: { label: 'Скасовано', color: 'error', icon: <Cancel fontSize="small" /> },
};

const BookingCard = ({ booking, isSitter, onStatusChange }) => {
  const status = STATUS_CONFIG[booking.status] || STATUS_CONFIG.pending;
  const start = dayjs(booking.startDate?._seconds ? booking.startDate._seconds * 1000 : booking.startDate);
  const end = dayjs(booking.endDate?._seconds ? booking.endDate._seconds * 1000 : booking.endDate);

  return (
    <Paper elevation={0} sx={{ p: 2.5, borderRadius: 3, border: '1px solid', borderColor: 'divider', mb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
        <Box>
          <Typography variant="subtitle1" fontWeight={600}>
            {isSitter ? `🐶 ${booking.ownerName}` : `🐾 ${booking.sitterName}`}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {start.format('DD MMM')} — {end.format('DD MMM YYYY')}
          </Typography>
          {booking.animalName && (
            <Typography variant="body2" color="text.secondary">
              Тваринка: {booking.animalName}
            </Typography>
          )}
        </Box>
        <Chip icon={status.icon} label={status.label} color={status.color} size="small" variant="outlined" />
      </Box>
      {booking.message && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1, fontStyle: 'italic' }}>
          "{booking.message}"
        </Typography>
      )}
      {isSitter && booking.status === 'pending' && (
        <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
          <Button size="small" variant="contained" color="success" startIcon={<CheckCircle />}
            onClick={() => onStatusChange(booking.id, 'confirmed')}>
            Підтвердити
          </Button>
          <Button size="small" variant="outlined" color="error" startIcon={<Cancel />}
            onClick={() => onStatusChange(booking.id, 'cancelled')}>
            Відхилити
          </Button>
        </Box>
      )}
    </Paper>
  );
};

const BookingsPage = () => {
  const { userProfile, getToken } = useAuth();
  const [tab, setTab] = useState(0);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const isSitter = userProfile?.role === 'sitter';

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      setError('');
      try {
        const token = await getToken();
        const data = tab === 0 ? await getMyBookings(token) : await getSitterBookings(token);
        setBookings(data);
      } catch {
        setError('Помилка завантаження бронювань');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [tab]);

  const handleStatusChange = async (id, status) => {
    try {
      const token = await getToken();
      await updateBookingStatus(id, status, token);
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
    } catch {
      setError('Помилка зміни статусу');
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <BookOnline color="primary" />
        <Typography variant="h5" fontWeight={700}>Бронювання</Typography>
      </Box>
      {isSitter && (
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
          <Tab label="Мої запити" />
          <Tab label="Запити до мене" />
        </Tabs>
      )}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>
      ) : bookings.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <BookOnline sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
          <Typography color="text.secondary">Бронювань поки немає</Typography>
        </Box>
      ) : (
        bookings.map(b => (
          <BookingCard key={b.id} booking={b} isSitter={tab === 1} onStatusChange={handleStatusChange} />
        ))
      )}
    </Container>
  );
};

export default BookingsPage;
