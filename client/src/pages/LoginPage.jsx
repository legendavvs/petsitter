import { Box, Container, Typography, Button, Paper, CircularProgress, Alert } from '@mui/material';
import { Google, Pets } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

const LoginPage = () => {
  const { user, signInWithGoogle, loading, authError } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/');
  }, [user, navigate]);


  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FFF3EE 0%, #FFF8F5 50%, #E3F2FD 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      {/* Decorative circles */}
      <Box sx={{
        position: 'fixed', top: -100, right: -100, width: 400, height: 400,
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,112,67,0.15), transparent)',
        pointerEvents: 'none',
      }} />
      <Box sx={{
        position: 'fixed', bottom: -100, left: -100, width: 350, height: 350,
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(66,165,245,0.12), transparent)',
        pointerEvents: 'none',
      }} />

      <Container maxWidth="sm">
        <Paper
          elevation={0}
          sx={{
            p: { xs: 4, md: 6 },
            borderRadius: 4,
            textAlign: 'center',
            border: '1px solid',
            borderColor: 'divider',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.08)',
          }}
        >
          {/* Logo */}
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #FF7043, #FF8A65)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 3,
              boxShadow: '0 8px 24px rgba(255,112,67,0.35)',
            }}
          >
            <Pets sx={{ color: 'white', fontSize: 42 }} />
          </Box>

          <Typography variant="h4" fontWeight={700} gutterBottom>
            PetCare UA
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4, lineHeight: 1.7 }}>
            Платформа для знаходження надійних доглядальників за вашими улюбленцями в Україні
          </Typography>

          {/* Features */}
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 3, mb: 4, flexWrap: 'wrap' }}>
            {['🐶 Собаки', '🐱 Коти', '📅 Бронювання', '💬 Чат'].map((f) => (
              <Typography key={f} variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                {f}
              </Typography>
            ))}
          </Box>

          {authError && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2, textAlign: 'left' }}>
              {authError}
            </Alert>
          )}

          {loading ? (
            <CircularProgress />
          ) : (
            <Button
              variant="contained"
              size="large"
              startIcon={<Google />}
              onClick={signInWithGoogle}
              sx={{
                py: 1.5,
                px: 4,
                fontSize: '1rem',
                background: 'white',
                color: '#333',
                border: '1px solid #ddd',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                '&:hover': {
                  background: '#f8f8f8',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                  transform: 'translateY(-1px)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              Увійти через Google
            </Button>
          )}

          <Typography variant="caption" color="text.disabled" display="block" sx={{ mt: 3 }}>
            Безпечний вхід через Google
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
};

export default LoginPage;
