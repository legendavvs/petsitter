import { db } from '../firebase/config';
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  getDocs,
  doc,
  getDoc,
  setDoc,
} from 'firebase/firestore';

// Отримати або створити чат між двома користувачами
export const getOrCreateChat = async (userId1, userId2) => {
  const chatsRef = collection(db, 'chats');

  // Шукаємо існуючий чат
  const q = query(chatsRef, where('participants', 'array-contains', userId1));
  const snap = await getDocs(q);

  for (const docSnap of snap.docs) {
    const data = docSnap.data();
    if (data.participants.includes(userId2)) {
      return docSnap.id;
    }
  }

  // Створюємо новий чат
  const newChat = await addDoc(chatsRef, {
    participants: [userId1, userId2],
    createdAt: serverTimestamp(),
    lastMessage: '',
    lastMessageAt: serverTimestamp(),
  });

  return newChat.id;
};

// Підписатись на повідомлення чату (real-time)
export const subscribeToMessages = (chatId, callback) => {
  const messagesRef = collection(db, 'chats', chatId, 'messages');
  const q = query(messagesRef, orderBy('createdAt', 'asc'));

  return onSnapshot(q, (snap) => {
    const messages = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(messages);
  });
};

// Надіслати повідомлення
export const sendMessage = async (chatId, senderId, text) => {
  const messagesRef = collection(db, 'chats', chatId, 'messages');
  await addDoc(messagesRef, {
    senderId,
    text,
    createdAt: serverTimestamp(),
  });

  // Оновити lastMessage в чаті
  const chatRef = doc(db, 'chats', chatId);
  await setDoc(chatRef, {
    lastMessage: text,
    lastMessageAt: serverTimestamp(),
  }, { merge: true });
};

// Отримати всі чати користувача
export const getUserChats = (userId, callback) => {
  const q = query(
    collection(db, 'chats'),
    where('participants', 'array-contains', userId),
    orderBy('lastMessageAt', 'desc')
  );

  return onSnapshot(q, (snap) => {
    const chats = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(chats);
  });
};
