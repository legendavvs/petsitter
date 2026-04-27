import { useState } from 'react';
import { Box, Typography, TextField, Button, Paper, Alert } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { CalendarMonth, CheckCircle } from '@mui/icons-material';
import dayjs from 'dayjs';
import 'dayjs/locale/uk';

const BookingCalendar = ({ sitter, onSubmit, loading }) => {
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [animalName, setAnimalName] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const totalDays = startDate && endDate ? endDate.diff(startDate, 'day') : 0;
  const totalPrice = totalDays * (sitter?.pricePerDay || 0);

  const handleSubmit = () => {
    if (!startDate || !endDate) {
      setError('Оберіть дати початку та закінчення');
      return;
    }
    if (endDate.isBefore(startDate) || endDate.isSame(startDate)) {
      setError('Дата закінчення має бути після початку');
      return;
    }
    if (!animalName.trim()) {
      setError('Вкажіть ім\'я вашої тваринки');
      return;
    }
    setError('');
    onSubmit({
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      animalName,
      message,
    });
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="uk">
      <Paper
        elevation={0}
        sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
          <CalendarMonth color="primary" />
          <Typography variant="h6" fontWeight={600}>Оформити бронювання</Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

        <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
          <DatePicker
            label="Дата початку"
            value={startDate}
            onChange={setStartDate}
            minDate={dayjs()}
            slotProps={{
              textField: { size: 'small', sx: { flex: 1, minWidth: 150 } },
            }}
          />
          <DatePicker
            label="Дата закінчення"
            value={endDate}
            onChange={setEndDate}
            minDate={startDate || dayjs()}
            slotProps={{
              textField: { size: 'small', sx: { flex: 1, minWidth: 150 } },
            }}
          />
        </Box>

        <TextField
          fullWidth
          size="small"
          label="Ім'я вашої тваринки"
          value={animalName}
          onChange={(e) => setAnimalName(e.target.value)}
          sx={{ mb: 2 }}
        />

        <TextField
          fullWidth
          size="small"
          label="Повідомлення сіттеру (необов'язково)"
          multiline
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          sx={{ mb: 3 }}
        />

        {totalDays > 0 && (
          <Box
            sx={{
              p: 2,
              borderRadius: 2,
              backgroundColor: 'primary.50',
              border: '1px solid',
              borderColor: 'primary.light',
              mb: 2,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Тривалість: <strong>{totalDays} {totalDays === 1 ? 'день' : 'днів'}</strong>
            </Typography>
            <Typography variant="h6" color="primary.main" fontWeight={700}>
              Разом: {totalPrice} ₴
            </Typography>
          </Box>
        )}

        <Button
          fullWidth
          variant="contained"
          size="large"
          startIcon={<CheckCircle />}
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? 'Відправка...' : 'Надіслати запит'}
        </Button>
      </Paper>
    </LocalizationProvider>
  );
};

export default BookingCalendar;
