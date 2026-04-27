import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#FF6B35', // Deeper, more vibrant orange
      light: '#FF8A65',
      dark: '#E64A19',
      contrastText: '#fff',
    },
    secondary: {
      main: '#2EC4B6', // Fresh teal for secondary actions
      light: '#CBF3F0',
      dark: '#1A938A',
      contrastText: '#fff',
    },
    background: {
      default: '#F7F9FA', // Slightly cool, off-white background
      paper: '#FFFFFF',
    },
    success: {
      main: '#66BB6A',
    },
    text: {
      primary: '#1A1A1A',
      secondary: '#6E7681',
    },
  },
  typography: {
    fontFamily: '"Outfit", "Inter", "Roboto", "Helvetica", sans-serif',
    h1: { fontWeight: 700, letterSpacing: '-0.02em' },
    h2: { fontWeight: 700, letterSpacing: '-0.01em' },
    h3: { fontWeight: 600 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600, letterSpacing: '0.01em' },
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          padding: '8px 24px',
          boxShadow: 'none',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 16px rgba(255,107,53,0.25)',
          },
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #FF6B35 0%, #FF8A65 100%)',
        },
        outlined: {
          borderWidth: '2px',
          '&:hover': { borderWidth: '2px' },
        }
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 24,
          boxShadow: '0 4px 20px rgba(0,0,0,0.04)',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          border: '1px solid rgba(255,255,255,0.4)',
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(10px)',
          '&:hover': {
            transform: 'translateY(-6px)',
            boxShadow: '0 12px 30px rgba(0,0,0,0.08)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 20,
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: { 
          borderRadius: 10, 
          fontWeight: 500,
          transition: 'all 0.2s ease',
        },
        filled: {
          '&:hover': {
            transform: 'scale(1.05)',
          }
        }
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            transition: 'all 0.2s ease',
            backgroundColor: '#ffffff',
            '&.Mui-focused': {
              boxShadow: '0 4px 12px rgba(255,107,53,0.15)',
            }
          },
        },
      },
    },
  },
});

export default theme;
