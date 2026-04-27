import { useState } from 'react';
import {
  AppBar, Toolbar, Typography, Button, IconButton, Box, Avatar,
  Menu, MenuItem, Divider, Chip, useTheme, useMediaQuery, Drawer,
  List, ListItem, ListItemText, ListItemIcon,
} from '@mui/material';
import {
  Pets, Menu as MenuIcon, Chat, BookOnline, Person, Logout,
  Home, Search,
} from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, userProfile, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [anchorEl, setAnchorEl] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleLogout = async () => {
    handleMenuClose();
    await logout();
    navigate('/login');
  };

  const navLinks = [
    { label: 'Головна', path: '/', icon: <Home /> },
    { label: 'Чат', path: '/chat', icon: <Chat /> },
    { label: 'Бронювання', path: '/bookings', icon: <BookOnline /> },
    { label: 'Профіль', path: '/profile', icon: <Person /> },
  ];

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: 'rgba(255,255,255,0.95)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Toolbar sx={{ maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 2, md: 3 } }}>
        {/* Logo */}
        <Box
          component={Link}
          to="/"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            textDecoration: 'none',
            flexGrow: isMobile ? 1 : 0,
          }}
        >
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #FF7043, #FF8A65)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Pets sx={{ color: 'white', fontSize: 22 }} />
          </Box>
          <Typography
            variant="h6"
            sx={{
              color: 'primary.main',
              fontWeight: 700,
              letterSpacing: '-0.5px',
              display: { xs: 'none', sm: 'block' },
            }}
          >
            PetCare UA
          </Typography>
        </Box>

        {/* Desktop nav */}
        {!isMobile && user && (
          <Box sx={{ display: 'flex', gap: 1, ml: 4, flexGrow: 1 }}>
            {navLinks.map((link) => (
              <Button
                key={link.path}
                component={Link}
                to={link.path}
                startIcon={link.icon}
                sx={{ color: 'text.primary', '&:hover': { color: 'primary.main', bgcolor: 'primary.50' } }}
              >
                {link.label}
              </Button>
            ))}
          </Box>
        )}

        {/* User section */}
        {user ? (
          <>
            {userProfile?.role && (
              <Chip
                label={userProfile.role === 'sitter' ? '🐾 Сіттер' : '🐶 Власник'}
                size="small"
                sx={{ mr: 2, display: { xs: 'none', md: 'flex' } }}
                color={userProfile.role === 'sitter' ? 'primary' : 'secondary'}
                variant="outlined"
              />
            )}
            <IconButton onClick={handleMenuOpen} sx={{ p: 0 }}>
              <Avatar
                src={user.photoURL}
                alt={user.displayName}
                sx={{ width: 38, height: 38, border: '2px solid', borderColor: 'primary.main' }}
              />
            </IconButton>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              PaperProps={{ sx: { borderRadius: 3, mt: 1, minWidth: 200 } }}
            >
              <Box sx={{ px: 2, py: 1 }}>
                <Typography variant="subtitle2" fontWeight={600}>{user.displayName}</Typography>
                <Typography variant="caption" color="text.secondary">{user.email}</Typography>
              </Box>
              <Divider />
              <MenuItem onClick={() => { handleMenuClose(); navigate('/profile'); }}>
                <Person fontSize="small" sx={{ mr: 1 }} /> Мій профіль
              </MenuItem>
              <MenuItem onClick={() => { handleMenuClose(); navigate('/bookings'); }}>
                <BookOnline fontSize="small" sx={{ mr: 1 }} /> Бронювання
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                <Logout fontSize="small" sx={{ mr: 1 }} /> Вийти
              </MenuItem>
            </Menu>

            {/* Mobile menu button */}
            {isMobile && (
              <IconButton onClick={() => setDrawerOpen(true)} sx={{ ml: 1 }}>
                <MenuIcon />
              </IconButton>
            )}
          </>
        ) : (
          <Button
            variant="contained"
            component={Link}
            to="/login"
            startIcon={<Pets />}
          >
            Увійти
          </Button>
        )}
      </Toolbar>

      {/* Mobile Drawer */}
      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: 260, borderRadius: '16px 0 0 16px' } }}
      >
        <Box sx={{ p: 2 }}>
          <Typography variant="h6" color="primary" fontWeight={700}>PetCare UA</Typography>
        </Box>
        <Divider />
        <List>
          {navLinks.map((link) => (
            <ListItem
              key={link.path}
              button
              component={Link}
              to={link.path}
              onClick={() => setDrawerOpen(false)}
            >
              <ListItemIcon sx={{ color: 'primary.main' }}>{link.icon}</ListItemIcon>
              <ListItemText primary={link.label} />
            </ListItem>
          ))}
          <Divider sx={{ my: 1 }} />
          <ListItem button onClick={handleLogout}>
            <ListItemIcon sx={{ color: 'error.main' }}><Logout /></ListItemIcon>
            <ListItemText primary="Вийти" sx={{ color: 'error.main' }} />
          </ListItem>
        </List>
      </Drawer>
    </AppBar>
  );
};

export default Navbar;
