import { useState, useEffect } from 'react';
import {
  Box, Container, Typography, Grid, Paper, Avatar, Button,
  TextField, MenuItem, Select, FormControl, InputLabel,
  Alert, CircularProgress, Divider, Chip, Switch, FormControlLabel,
} from '@mui/material';
import { Person, Pets, Edit, Save, Add, Delete } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { getMySitterProfile, createSitter, updateSitter } from '../services/sittersService';
import { getMyPets, createPet, deletePet } from '../services/petsService';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { motion } from 'framer-motion';

const CITIES = ['Київ', 'Львів', 'Харків', 'Одеса', 'Дніпро', 'Запоріжжя', 'Вінниця', 'Полтава'];

const ProfilePage = () => {
  const { user, userProfile, updateUserRole, getToken } = useAuth();
  const [sitterProfile, setSitterProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    city: '',
    pricePerDay: '',
    animalTypes: [],
    avatar: '👨‍🦱',
    description: '',
  });

  const [pets, setPets] = useState([]);
  const [petForm, setPetForm] = useState({ name: '', type: 'dogs', age: '', description: '' });
  const [addingPet, setAddingPet] = useState(false);
  const [petLoading, setPetLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    
    const loadProfileData = async () => {
      try {
        const profile = await getMySitterProfile(user.uid);
        if (profile) {
          setSitterProfile(profile);
          setForm({
            name: profile.name || '',
            city: profile.city || '',
            pricePerDay: profile.pricePerDay || '',
            animalTypes: profile.animalTypes || [],
            avatar: profile.avatar || '👨‍🦱',
            description: profile.description || '',
          });
        }
        const token = await getToken();
        const userPets = await getMyPets(token);
        setPets(userPets);
      } catch (e) {
        console.error('Помилка завантаження даних профілю', e);
      } finally {
        setLoading(false);
      }
    };
    loadProfileData();
  }, [user]);

  const handleAddPet = async () => {
    if (!petForm.name) return;
    setPetLoading(true);
    try {
      const token = await getToken();
      const newPet = await createPet(petForm, token);
      setPets([...pets, newPet]);
      setAddingPet(false);
      setPetForm({ name: '', type: 'dogs', age: '', description: '' });
      setSuccess('Улюбленця додано!');
    } catch (e) {
      setError('Помилка додавання улюбленця');
    } finally {
      setPetLoading(false);
    }
  };

  const handleDeletePet = async (petId) => {
    if (!window.confirm('Видалити улюбленця?')) return;
    try {
      const token = await getToken();
      await deletePet(petId, token);
      setPets(pets.filter(p => p.id !== petId));
      setSuccess('Улюбленця видалено');
    } catch (e) {
      setError('Помилка видалення');
    }
  };

  const handleAnimalToggle = (type) => {
    setForm(prev => ({
      ...prev,
      animalTypes: prev.animalTypes.includes(type)
        ? prev.animalTypes.filter(t => t !== type)
        : [...prev.animalTypes, type],
    }));
  };

  const handleSave = async () => {
    if (!form.name || !form.city || !form.pricePerDay || form.animalTypes.length === 0) {
      setError('Заповніть всі обов\'язкові поля та оберіть тип тварин');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const token = await getToken();
      if (sitterProfile) {
        await updateSitter(sitterProfile.id, form, token);
        setSitterProfile({ ...sitterProfile, ...form });
      } else {
        const newProfile = await createSitter({
          ...form,
          photoURL: user.photoURL,
        }, token);
        setSitterProfile(newProfile);
        await updateUserRole('sitter');
      }
      setSuccess('Профіль збережено успішно!');
      setEditMode(false);
    } catch (e) {
      setError('Помилка збереження. Спробуйте ще раз.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        👤 Мій профіль
      </Typography>

      {success && <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>{success}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

      <Grid container spacing={3}>
        {/* User info */}
        <Grid item xs={12}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar src={user?.photoURL} sx={{ width: 64, height: 64 }} />
              <Box>
                <Typography variant="h6" fontWeight={600}>{user?.displayName}</Typography>
                <Typography variant="body2" color="text.secondary">{user?.email}</Typography>
                <Chip
                  size="small"
                  label={userProfile?.role === 'sitter' ? '🐾 Пет-сіттер' : '🐶 Власник тварини'}
                  color={userProfile?.role === 'sitter' ? 'primary' : 'secondary'}
                  sx={{ mt: 0.5 }}
                />
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Sitter profile section */}
        <Grid item xs={12}>
          <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Pets color="primary" />
                <Typography variant="h6" fontWeight={600}>
                  {sitterProfile ? 'Профіль сіттера' : 'Стати пет-сіттером'}
                </Typography>
              </Box>
              {sitterProfile && !editMode && (
                <Button startIcon={<Edit />} variant="outlined" size="small" onClick={() => setEditMode(true)}>
                  Редагувати
                </Button>
              )}
            </Box>

            {!sitterProfile && !editMode ? (
              <Box sx={{ textAlign: 'center', py: 3 }}>
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  У вас ще немає профілю сіттера. Заповніть форму, щоб пропонувати свої послуги.
                </Typography>
                <Button variant="contained" startIcon={<Pets />} onClick={() => setEditMode(true)} sx={{ mt: 2 }}>
                  Створити профіль сіттера
                </Button>
              </Box>
            ) : editMode ? (
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Ваше ім'я *"
                    value={form.name}
                    onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth>
                    <InputLabel>Місто *</InputLabel>
                    <Select value={form.city} label="Місто *" onChange={(e) => setForm(p => ({ ...p, city: e.target.value }))}>
                      {CITIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth>
                    <InputLabel>Аватар</InputLabel>
                    <Select value={form.avatar} label="Аватар" onChange={(e) => setForm(p => ({ ...p, avatar: e.target.value }))}>
                      {['👨‍🦱','👩‍🦰','🧑‍⚕️','🦸','🧚','🧙','🐾','🐶','🐱','🐻'].map(a => <MenuItem key={a} value={a}>{a}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Ціна за день (₴) *"
                    type="number"
                    value={form.pricePerDay}
                    onChange={(e) => setForm(p => ({ ...p, pricePerDay: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>Тварини *</Typography>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    {['dogs', 'cats'].map((type) => (
                      <Chip
                        key={type}
                        label={type === 'dogs' ? '🐶 Собаки' : '🐱 Коти'}
                        onClick={() => handleAnimalToggle(type)}
                        color={form.animalTypes.includes(type) ? 'primary' : 'default'}
                        variant={form.animalTypes.includes(type) ? 'filled' : 'outlined'}
                        clickable
                      />
                    ))}
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Розкажіть про себе"
                    multiline
                    rows={4}
                    value={form.description}
                    onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
                    placeholder="Досвід роботи з тваринами, підхід до догляду..."
                  />
                </Grid>
                <Grid item xs={12} sx={{ display: 'flex', gap: 2 }}>
                  <Button
                    variant="contained"
                    startIcon={<Save />}
                    onClick={handleSave}
                    disabled={saving}
                  >
                    {saving ? 'Збереження...' : 'Зберегти'}
                  </Button>
                  {sitterProfile && (
                    <Button variant="outlined" onClick={() => { setEditMode(false); setError(''); }}>
                      Скасувати
                    </Button>
                  )}
                </Grid>
              </Grid>
            ) : (
              <Grid container spacing={2}>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Ім'я</Typography><Typography fontWeight={600}>{sitterProfile.name}</Typography></Grid>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Місто</Typography><Typography fontWeight={600}>{sitterProfile.city}</Typography></Grid>
                <Grid item xs={6}><Typography variant="body2" color="text.secondary">Ціна</Typography><Typography fontWeight={600} color="primary">{sitterProfile.pricePerDay} ₴/день</Typography></Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Аватар</Typography>
                  <Typography fontSize={24}>{sitterProfile.avatar || '👨‍🦱'}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Тварини</Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                    {sitterProfile.animalTypes?.map(t => (
                      <Chip key={t} size="small" label={t === 'dogs' ? '🐶' : '🐱'} />
                    ))}
                  </Box>
                </Grid>
                {sitterProfile.description && (
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">Опис</Typography>
                    <Typography>{sitterProfile.description}</Typography>
                  </Grid>
                )}
              </Grid>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Pet Owner section */}
      <Grid item xs={12} sx={{ mt: 3 }}>
        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Pets color="secondary" />
              <Typography variant="h6" fontWeight={600}>
                Мої улюбленці
              </Typography>
            </Box>
            {!addingPet && (
              <Button startIcon={<Add />} variant="contained" color="secondary" size="small" onClick={() => setAddingPet(true)}>
                Додати
              </Button>
            )}
          </Box>

          {addingPet && (
            <Box component={motion.div} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} sx={{ mb: 4, p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Ім'я улюбленця *" value={petForm.name} onChange={(e) => setPetForm(p => ({ ...p, name: e.target.value }))} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Тип *</InputLabel>
                    <Select value={petForm.type} label="Тип *" onChange={(e) => setPetForm(p => ({ ...p, type: e.target.value }))}>
                      <MenuItem value="dogs">Собака 🐶</MenuItem>
                      <MenuItem value="cats">Кіт 🐱</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Вік" value={petForm.age} onChange={(e) => setPetForm(p => ({ ...p, age: e.target.value }))} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Особливості/Опис" value={petForm.description} onChange={(e) => setPetForm(p => ({ ...p, description: e.target.value }))} />
                </Grid>
                <Grid item xs={12} sx={{ display: 'flex', gap: 2 }}>
                  <Button variant="contained" color="secondary" onClick={handleAddPet} disabled={petLoading || !petForm.name}>
                    {petLoading ? 'Додаємо...' : 'Зберегти улюбленця'}
                  </Button>
                  <Button variant="outlined" color="inherit" onClick={() => setAddingPet(false)}>Скасувати</Button>
                </Grid>
              </Grid>
            </Box>
          )}

          {pets.length === 0 && !addingPet ? (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
              У вас ще немає доданих тварин.
            </Typography>
          ) : (
            <Grid container spacing={2}>
              {pets.map((pet) => (
                <Grid item xs={12} sm={6} key={pet.id}>
                  <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography fontWeight={600} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {pet.type === 'dogs' ? '🐶' : '🐱'} {pet.name}
                      </Typography>
                      {pet.age && <Typography variant="body2" color="text.secondary">Вік: {pet.age}</Typography>}
                      {pet.description && <Typography variant="body2" color="text.secondary">{pet.description}</Typography>}
                    </Box>
                    <Button color="error" size="small" onClick={() => handleDeletePet(pet.id)}>
                      <Delete fontSize="small" />
                    </Button>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          )}
        </Paper>
      </Grid>
    </Container>
  );
};

export default ProfilePage;
