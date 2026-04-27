import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import theme from './theme/theme';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import SitterDetailPage from './pages/SitterDetailPage';
import ProfilePage from './pages/ProfilePage';
import BookingsPage from './pages/BookingsPage';
import ChatPage from './pages/ChatPage';

// Захищений маршрут
const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

const AppLayout = ({ children }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
    <Navbar />
    <Box component="main" sx={{ flex: 1 }}>
      {children}
    </Box>
    <Footer />
  </Box>
);

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={
        <PrivateRoute>
          <AppLayout><HomePage /></AppLayout>
        </PrivateRoute>
      } />
      <Route path="/sitters/:id" element={
        <PrivateRoute>
          <AppLayout><SitterDetailPage /></AppLayout>
        </PrivateRoute>
      } />
      <Route path="/profile" element={
        <PrivateRoute>
          <AppLayout><ProfilePage /></AppLayout>
        </PrivateRoute>
      } />
      <Route path="/bookings" element={
        <PrivateRoute>
          <AppLayout><BookingsPage /></AppLayout>
        </PrivateRoute>
      } />
      <Route path="/chat" element={
        <PrivateRoute>
          <AppLayout><ChatPage /></AppLayout>
        </PrivateRoute>
      } />
      <Route path="/chat/:chatId" element={
        <PrivateRoute>
          <AppLayout><ChatPage /></AppLayout>
        </PrivateRoute>
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
