import { useState, useEffect, useCallback } from 'react';
import {
  Box, Container, Typography, Grid, CircularProgress, Alert, Button
} from '@mui/material';
import { motion } from 'framer-motion';
import SitterCard from '../components/sitters/SitterCard';
import SitterFilters from '../components/sitters/SitterFilters';
import { getSitters } from '../services/sittersService';
import { seedMockSitters } from '../services/mockDataService';
import { useAuth } from '../context/AuthContext';
import { Pets, AutoFixHigh } from '@mui/icons-material';

const DEFAULT_FILTERS = { search: '', city: '', animalType: '', maxPrice: 2000 };

const HomePage = () => {
  const { getToken } = useAuth();
  const [sitters, setSitters] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [seeding, setSeeding] = useState(false);

  const fetchSitters = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getSitters({
        city: filters.city || undefined,
        animalType: filters.animalType || undefined,
        maxPrice: filters.maxPrice < 2000 ? filters.maxPrice : undefined,
      });
      setSitters(data);
    } catch (e) {
      setError('Не вдалося завантажити сіттерів. Перевірте з\'єднання з сервером.');
    } finally {
      setLoading(false);
    }
  }, [filters.city, filters.animalType, filters.maxPrice]);

  useEffect(() => {
    fetchSitters();
  }, [fetchSitters]);

  // Клієнтська фільтрація за ім'ям
  const displayed = filters.search
    ? sitters.filter(s => s.name?.toLowerCase().includes(filters.search.toLowerCase()))
    : sitters;

  const handleSeedData = async () => {
    setSeeding(true);
    try {
      const token = await getToken();
      await seedMockSitters(token);
      await fetchSitters();
    } catch (e) {
      setError('Помилка генерації даних');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      {/* Hero */}
      <Box
        component={motion.div}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        sx={{
          background: 'linear-gradient(135deg, #FF6B35 0%, #FF8A65 50%, #FFB74D 100%)',
          color: 'white',
          py: { xs: 6, md: 10 },
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          borderRadius: { xs: '0 0 24px 24px', md: '0 0 48px 48px' },
          boxShadow: '0 10px 30px rgba(255, 107, 53, 0.2)'
        }}
      >
        <Box
          component={motion.div}
          animate={{ rotate: 360 }}
          transition={{ duration: 100, repeat: Infinity, ease: "linear" }}
          sx={{
            position: 'absolute', top: -100, right: -50, width: 400, height: 400,
            borderRadius: '50%', background: 'rgba(255,255,255,0.1)',
          }} 
        />
        <Box sx={{
          position: 'absolute', bottom: -40, left: -40, width: 200, height: 200,
          borderRadius: '50%', background: 'rgba(255,255,255,0.08)',
        }} />
        <Container maxWidth="md" sx={{ position: 'relative' }}>
          <Typography variant="h3" fontWeight={800} gutterBottom sx={{ letterSpacing: '-0.02em' }}>
            🐾 Знайдіть ідеального пет-сіттера
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9, fontWeight: 400, mb: 2 }}>
            Надійні доглядальники для ваших улюбленців по всій Україні
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.75 }}>
            Собаки • Коти • Зручний пошук • Онлайн-бронювання
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        {/* Filters */}
        <Box sx={{ mb: 4 }}>
          <SitterFilters
            filters={filters}
            onChange={setFilters}
            onReset={() => setFilters(DEFAULT_FILTERS)}
          />
        </Box>

        {/* Results count */}
        {!loading && !error && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Знайдено сіттерів: <strong>{displayed.length}</strong>
          </Typography>
        )}

        {/* Content */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={48} />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ borderRadius: 2 }}>{error}</Alert>
        ) : displayed.length === 0 ? (
          <Box 
            component={motion.div} 
            initial={{ opacity: 0, scale: 0.9 }} 
            animate={{ opacity: 1, scale: 1 }} 
            sx={{ textAlign: 'center', py: 10 }}
          >
            <Pets sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h5" fontWeight={600} gutterBottom>
              Поки що тут порожньо...
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Немає сіттерів за вашим запитом, або сайт щойно створений. 
              Станьте першим сіттером або згенеруйте тестові дані!
            </Typography>
            <Button 
              variant="contained" 
              color="secondary" 
              startIcon={<AutoFixHigh />} 
              onClick={handleSeedData}
              disabled={seeding}
              sx={{ px: 4, py: 1.5 }}
            >
              {seeding ? 'Генерація...' : 'Згенерувати тестові дані'}
            </Button>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {displayed.map((sitter, i) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={sitter.id}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                >
                  <SitterCard sitter={sitter} />
                </motion.div>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </Box>
  );
};

export default HomePage;
