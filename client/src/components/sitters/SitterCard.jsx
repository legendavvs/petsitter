import {
  Card, CardContent, CardMedia, CardActions, Typography, Button,
  Chip, Box, Avatar, Rating,
} from '@mui/material';
import { LocationOn, Pets, Chat } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const ANIMAL_LABELS = {
  dogs: '🐶 Собаки',
  cats: '🐱 Коти',
};

const SitterCard = ({ sitter }) => {
  const navigate = useNavigate();
  const { id, name, city, pricePerDay, animalTypes = [], description, photoURL, avatar, rating } = sitter;

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardMedia
        component="div"
        sx={{
          height: 120,
          background: 'linear-gradient(135deg, #FF6B35 0%, #FFB74D 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        <Avatar 
          sx={{ 
            width: 80, height: 80, 
            fontSize: 40, 
            bgcolor: 'background.paper', 
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            position: 'absolute',
            bottom: -40,
            color: 'text.primary',
          }}
        >
          {avatar || name?.[0]}
        </Avatar>
      </CardMedia>

      <CardContent sx={{ flexGrow: 1, pb: 1, pt: 6 }}>
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1, justifyContent: 'center' }}>
          {animalTypes.map((type) => (
            <Chip
              key={type}
              label={ANIMAL_LABELS[type] || type}
              size="small"
              sx={{ backgroundColor: 'rgba(255,107,53,0.1)', color: 'primary.main', fontWeight: 600, fontSize: '0.7rem' }}
            />
          ))}
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
          <Box>
            <Typography variant="h6" fontWeight={700} lineHeight={1.2}>
              {name}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
              <LocationOn sx={{ fontSize: 14, color: 'text.secondary' }} />
              <Typography variant="caption" color="text.secondary">
                {city}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="h6" color="primary.main" fontWeight={700}>
              {pricePerDay} ₴
            </Typography>
            <Typography variant="caption" color="text.secondary">/ день</Typography>
          </Box>
        </Box>

        {rating > 0 && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
            <Rating value={rating} precision={0.5} size="small" readOnly />
            <Typography variant="caption" color="text.secondary">({rating})</Typography>
          </Box>
        )}

        {description && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {description}
          </Typography>
        )}
      </CardContent>

      <CardActions sx={{ px: 2, pb: 2, gap: 1 }}>
        <Button
          variant="contained"
          size="small"
          fullWidth
          startIcon={<Pets />}
          onClick={() => navigate(`/sitters/${id}`)}
        >
          Детальніше
        </Button>
      </CardActions>
    </Card>
  );
};

export default SitterCard;
