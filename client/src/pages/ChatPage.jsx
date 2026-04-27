import { useState, useEffect } from 'react';
import {
  Box, Container, Grid, Typography, Paper, Avatar, List, ListItem,
  ListItemAvatar, ListItemText, Divider, CircularProgress, Alert,
} from '@mui/material';
import { Chat } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { getUserChats } from '../services/chatService';
import ChatWindow from '../components/chat/ChatWindow';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import dayjs from 'dayjs';

const ChatPage = () => {
  const { user } = useAuth();
  const { chatId: paramChatId } = useParams();
  const navigate = useNavigate();

  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(paramChatId || null);
  const [otherUsers, setOtherUsers] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const unsub = getUserChats(user.uid, async (chatList) => {
      setChats(chatList);
      setLoading(false);

      // Завантажити профілі інших учасників
      const userMap = {};
      for (const chat of chatList) {
        const otherId = chat.participants.find(p => p !== user.uid);
        if (otherId && !otherUsers[otherId]) {
          const snap = await getDoc(doc(db, 'users', otherId));
          if (snap.exists()) userMap[otherId] = snap.data();
        }
      }
      setOtherUsers(prev => ({ ...prev, ...userMap }));
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (paramChatId) setSelectedChat(paramChatId);
  }, [paramChatId]);

  const getOtherUser = (chat) => {
    const otherId = chat.participants?.find(p => p !== user?.uid);
    return { id: otherId, ...otherUsers[otherId] };
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  const currentChat = chats.find(c => c.id === selectedChat);
  const currentOther = currentChat ? getOtherUser(currentChat) : null;

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <Chat color="primary" />
        <Typography variant="h5" fontWeight={700}>Повідомлення</Typography>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, height: '75vh', gap: 2 }}>
        {/* Chat list */}
        <Box sx={{ width: { xs: '100%', md: '35%' }, height: '100%' }}>
          <Paper elevation={0} sx={{ height: '100%', borderRadius: 3, border: '1px solid', borderColor: 'divider', overflow: 'auto' }}>
            {chats.length === 0 ? (
              <Box sx={{ p: 3, textAlign: 'center' }}>
                <Chat sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                <Typography variant="body2" color="text.secondary">
                  Поки немає чатів. Знайдіть сіттера та напишіть йому!
                </Typography>
              </Box>
            ) : (
              <List disablePadding>
                {chats.map((chat, i) => {
                  const other = getOtherUser(chat);
                  const isSelected = chat.id === selectedChat;
                  return (
                    <Box key={chat.id}>
                      <ListItem
                        button
                        onClick={() => { setSelectedChat(chat.id); navigate(`/chat/${chat.id}`); }}
                        sx={{
                          backgroundColor: isSelected ? 'primary.50' : 'transparent',
                          borderLeft: isSelected ? '3px solid' : '3px solid transparent',
                          borderLeftColor: 'primary.main',
                          py: 1.5,
                        }}
                      >
                        <ListItemAvatar>
                          <Avatar src={other?.photoURL}>{other?.displayName?.[0]}</Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={other?.displayName || 'Користувач'}
                          secondary={chat.lastMessage || 'Почніть розмову'}
                          primaryTypographyProps={{ fontWeight: isSelected ? 600 : 400 }}
                          secondaryTypographyProps={{
                            sx: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 140 },
                          }}
                        />
                      </ListItem>
                      {i < chats.length - 1 && <Divider />}
                    </Box>
                  );
                })}
              </List>
            )}
          </Paper>
        </Box>

        {/* Chat window */}
        <Box sx={{ width: { xs: '100%', md: '65%' }, height: '100%' }}>
          {selectedChat ? (
            <ChatWindow
              chatId={selectedChat}
              otherUserName={currentOther?.displayName || 'Користувач'}
              otherUserPhoto={currentOther?.photoURL}
            />
          ) : (
            <Paper elevation={0} sx={{
              height: '100%', borderRadius: 3, border: '1px solid', borderColor: 'divider',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 2,
            }}>
              <Chat sx={{ fontSize: 64, color: 'text.disabled' }} />
              <Typography color="text.secondary">Оберіть чат зі списку</Typography>
            </Paper>
          )}
        </Box>
      </Box>
    </Container>
  );
};

export default ChatPage;
