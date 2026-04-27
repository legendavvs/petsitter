import { Box, Container, Typography, Link, Divider } from '@mui/material';
import { Pets } from '@mui/icons-material';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        mt: 'auto',
        py: 4,
        backgroundColor: '#FFF8F5',
        borderTop: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 1 }}>
          <Pets sx={{ color: 'primary.main', fontSize: 20 }} />
          <Typography variant="subtitle1" fontWeight={700} color="primary">
            PetCare UA
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" align="center">
          Турбота про ваших улюбленців — наш пріоритет
        </Typography>
        <Typography variant="caption" color="text.disabled" align="center" display="block" sx={{ mt: 1 }}>
          © {new Date().getFullYear()} PetCare UA. Всі права захищено.
        </Typography>
      </Container>
    </Box>
  );
};

export default Footer;
