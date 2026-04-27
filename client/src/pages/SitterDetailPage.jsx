import { useState, useEffect } from 'react';
import {
  Box, Container, Grid, Typography, Avatar, Chip, Button,
  CircularProgress, Alert, Divider, Rating,
} from '@mui/material';
import { LocationOn, Pets, Chat, ArrowBack } from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { getSitterById } from '../services/sittersService';
import { createBooking } from '../services/bookingService';
import { getOrCreateChat } from '../services/chatService';
import BookingCalendar from '../components/booking/BookingCalendar';
import { useAuth } from '../context/AuthContext';

const ANIMAL_LABELS = { dogs: '🐶 Собаки', cats: '🐱 Коти' };

const SitterDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, getToken } = useAuth();

  const [sitter, setSitter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    getSitterById(id)
      .then(setSitter)
      .catch(() => setError('Сіттера не знайдено'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBooking = async (bookingData) => {
    setBookingLoading(true);
    setError('');
    try {
      const token = await getToken();
      await createBooking({
        ...bookingData,
        sitterId: id,
        sitterUserId: sitter.userId,
        sitterName: sitter.name,
        animalType: bookingData.animalType || (sitter.animalTypes?.[0] || ''),
      }, token);
      setSuccess('✅ Запит успішно надіслано! Сіттер зв\'яжеться з вами найближчим часом.');
    } catch (e) {
      setError('Помилка при відправці запиту. Спробуйте ще раз.');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleChat = async () => {
    if (!sitter?.userId) return;
    const chatId = await getOrCreateChat(user.uid, sitter.userId);
    navigate(`/chat/${chatId}`);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  if (error && !sitter) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Box sx={{ backgroundColor: 'background.default', minHeight: '100vh', pb: 6 }}>
      {/* Cover */}
      <Box
        sx={{
          height: 220,
          background: 'linear-gradient(135deg, #FF6B35 0%, #FFB74D 100%)',
          position: 'relative',
        }}
      >
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate(-1)}
          sx={{
            position: 'absolute', top: 20, left: 20,
            backgroundColor: 'rgba(255,255,255,0.9)',
            color: 'text.primary',
            '&:hover': { backgroundColor: 'white' },
            borderRadius: 2,
            px: 2,
          }}
        >
          Назад
        </Button>
      </Box>

      <Container maxWidth="lg" sx={{ mt: -8, position: 'relative', zIndex: 1 }}>
        <Grid container spacing={3}>
          {/* Left: Info */}
          <Grid item xs={12} md={7}>
            <Box
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: 4,
                backgroundColor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: '0 12px 40px rgba(0,0,0,0.06)',
              }}
            >
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'center', sm: 'flex-start' }, gap: 3, mb: 3 }}>
                <Avatar
                  sx={{
                    width: 120, height: 120,
                    border: '5px solid white',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                    backgroundColor: 'background.default',
                    color: 'text.primary',
                    fontSize: 60,
                    mt: { xs: -8, sm: -8 },
                  }}
                >
                  {sitter?.avatar || sitter?.name?.[0]}
                </Avatar>
                
                <Box sx={{ flex: 1, textAlign: { xs: 'center', sm: 'left' } }}>
                  <Typography variant="h4" fontWeight={800} sx={{ mb: 0.5 }}>{sitter?.name}</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'center', sm: 'flex-start' }, gap: 0.5, mb: 1 }}>
                    <LocationOn sx={{ fontSize: 18, color: 'text.secondary' }} />
                    <Typography variant="body1" color="text.secondary">{sitter?.city}</Typography>
                  </Box>
                  
                  {sitter?.rating > 0 && (
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: { xs: 'center', sm: 'flex-start' }, gap: 1 }}>
                      <Rating value={sitter.rating} size="small" readOnly precision={0.5} />
                      <Typography variant="body2" color="text.secondary" fontWeight={500}>
                        ({sitter.reviewsCount || 0} відгуків)
                      </Typography>
                    </Box>
                  )}
                </Box>
                
                <Box sx={{ textAlign: { xs: 'center', sm: 'right' }, mt: { xs: 1, sm: 0 } }}>
                  <Typography variant="h4" color="primary.main" fontWeight={800}>
                    {sitter?.pricePerDay} ₴
                  </Typography>
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>за день</Typography>
                </Box>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Animal types */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom fontWeight={600}>
                  Тварини:
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {sitter?.animalTypes?.map((type) => (
                    <Chip
                      key={type}
                      icon={<Pets />}
                      label={ANIMAL_LABELS[type] || type}
                      color="primary"
                      variant="outlined"
                    />
                  ))}
                </Box>
              </Box>

              {/* Description */}
              {sitter?.description && (
                <Box>
                  <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                    Про себе:
                  </Typography>
                  <Typography variant="body2" color="text.secondary" lineHeight={1.8}>
                    {sitter.description}
                  </Typography>
                </Box>
              )}

              {/* Chat button */}
              {user?.uid !== sitter?.userId && (
                <Button
                  variant="outlined"
                  startIcon={<Chat />}
                  onClick={handleChat}
                  fullWidth
                  sx={{ mt: 3 }}
                >
                  Написати сіттеру
                </Button>
              )}
            </Box>
          </Grid>

          {/* Right: Booking */}
          <Grid item xs={12} md={5}>
            {success ? (
              <Alert severity="success" sx={{ borderRadius: 3, p: 3 }}>
                <Typography variant="body1">{success}</Typography>
                <Button sx={{ mt: 1 }} onClick={() => navigate('/bookings')}>
                  Переглянути бронювання
                </Button>
              </Alert>
            ) : (
              <>
                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                {user?.uid !== sitter?.userId ? (
                  <BookingCalendar
                    sitter={sitter}
                    onSubmit={handleBooking}
                    loading={bookingLoading}
                  />
                ) : (
                  <Alert severity="info" sx={{ borderRadius: 3 }}>
                    Це ваш власний профіль сіттера
                  </Alert>
                )}
              </>
            )}
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default SitterDetailPage;
