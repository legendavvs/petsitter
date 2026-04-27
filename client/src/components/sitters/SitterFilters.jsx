import {
  Box, TextField, MenuItem, Select, FormControl, InputLabel,
  Slider, Typography, Button, Paper, InputAdornment, Grid,
} from '@mui/material';
import { Search, FilterList, Clear } from '@mui/icons-material';

const CITIES = ['Київ', 'Львів', 'Харків', 'Одеса', 'Дніпро', 'Запоріжжя', 'Вінниця', 'Полтава'];

const SitterFilters = ({ filters, onChange, onReset }) => {
  const handleChange = (field) => (e) => {
    onChange({ ...filters, [field]: e.target.value });
  };

  const handlePriceChange = (_, value) => {
    onChange({ ...filters, maxPrice: value });
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'background.paper',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2.5 }}>
        <FilterList color="primary" />
        <Typography variant="subtitle1" fontWeight={600}>Фільтри пошуку</Typography>
      </Box>

      <Box 
        sx={{ 
          display: 'grid', 
          gridTemplateColumns: { 
            xs: '1fr', 
            sm: '1fr 1fr', 
            md: '1.5fr 1fr 1fr 1.5fr' 
          }, 
          gap: 2.5,
          alignItems: 'center'
        }}
      >
        {/* Пошук за іменем */}
        <TextField
          fullWidth
          size="small"
          label="Пошук за ім'ям"
          value={filters.search || ''}
          onChange={handleChange('search')}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search fontSize="small" color="action" />
              </InputAdornment>
            ),
          }}
        />

        {/* Місто */}
        <FormControl fullWidth size="small">
          <InputLabel>Місто</InputLabel>
          <Select value={filters.city || ''} label="Місто" onChange={handleChange('city')}>
            <MenuItem value="">Всі міста</MenuItem>
            {CITIES.map((city) => (
              <MenuItem key={city} value={city}>{city}</MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Тип тварини */}
        <FormControl fullWidth size="small">
          <InputLabel>Тварина</InputLabel>
          <Select value={filters.animalType || ''} label="Тварина" onChange={handleChange('animalType')}>
            <MenuItem value="">Всі</MenuItem>
            <MenuItem value="dogs">🐶 Собаки</MenuItem>
            <MenuItem value="cats">🐱 Коти</MenuItem>
          </Select>
        </FormControl>

        {/* Ціна */}
        <Box sx={{ px: 1 }}>
          <Typography variant="caption" color="text.secondary" gutterBottom sx={{ display: 'block', mb: 1 }}>
            Макс. ціна: <strong>{filters.maxPrice || 2000} ₴</strong>/день
          </Typography>
          <Slider
            value={filters.maxPrice || 2000}
            onChange={handlePriceChange}
            min={100}
            max={2000}
            step={50}
            color="primary"
            sx={{ py: 0 }}
          />
        </Box>
      </Box>

      {/* Кнопка скидання */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <Button
          variant="text"
          color="inherit"
          size="small"
          startIcon={<Clear />}
          onClick={onReset}
          sx={{ color: 'text.secondary', fontWeight: 600 }}
        >
          Скинути фільтри
        </Button>
      </Box>
    </Paper>
  );
};

export default SitterFilters;
