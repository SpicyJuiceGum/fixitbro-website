import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { db } from '@/server/firebase';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp, doc, updateDoc, getDocs } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { useWorkerAuth } from './WorkerAuthContext';

interface ChatProviderProps {
  children: ReactNode;
}

export type Message = {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  timestamp: any;
  read: boolean;
};

type Chat = {
  id: string;
  participants: string[];
  participantNames: Record<string, string>;
  lastMessage?: string;
  lastMessageTime?: any;
  unreadCount: number;
};

interface ChatContextType {
  currentChat: string | null;
  setCurrentChat: (chatId: string | null) => void;
  messages: Message[];
  sendMessage: (text: string) => Promise<void>;
  chats: Chat[];
  startNewChat: (participantId: string, participantName: string) => Promise<string | undefined>;
  markAsRead: (chatId: string) => Promise<void>;
  loading: boolean;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<ChatProviderProps> = ({ children }) => {
  const { user: authUser, userProfile } = useAuth();
  const { worker } = useWorkerAuth();
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [currentUserName, setCurrentUserName] = useState<string>('');

  // Update current user info when auth state changes
  useEffect(() => {
    if (authUser && userProfile) {
      setCurrentUserId(authUser.uid);
      setCurrentUserName(`${userProfile.firstName} ${userProfile.lastName}`);
      localStorage.setItem('currentUserId', authUser.uid);
    } else if (worker) {
      setCurrentUserId(worker.id);
      setCurrentUserName(`${worker.firstName} ${worker.lastName}`);
      localStorage.setItem('currentUserId', worker.id);
    } else {
      setCurrentUserId(null);
      setCurrentUserName('');
      localStorage.removeItem('currentUserId');
    }
  }, [authUser, userProfile, worker]);
  const [currentChat, setCurrentChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);

  // Listen for chats
  useEffect(() => {
    if (!currentUserId) return;

    const chatsQuery = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', currentUserId),
      orderBy('lastMessageTime', 'desc')
    );

    const unsubscribe = onSnapshot(chatsQuery, (snapshot) => {
      const chatsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Chat[];
      setChats(chatsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [currentUserId]);

  // Listen for messages in current chat
  useEffect(() => {
    if (!currentChat || !currentUserId) return;

    const messagesQuery = query(
      collection(db, 'chats', currentChat, 'messages'),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
      const messagesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setMessages(messagesData);
      
      // Mark messages as read if they're from the other participant
      if (messagesData.some(msg => !msg.read && msg.senderId !== currentUserId)) {
        markAsRead(currentChat);
      }
    });

    return () => unsubscribe();
  }, [currentChat, currentUserId]);

  const sendMessage = useCallback(async (text: string) => {
    if (!currentChat || !currentUserId || !currentUserName) {
      console.error('Cannot send message: Missing required data');
      return;
    }

    try {
      const messageData = {
        text,
        senderId: currentUserId,
        senderName: currentUserName,
        timestamp: serverTimestamp(),
        read: false
      };

      // Add message to messages subcollection
      await addDoc(collection(db, 'chats', currentChat, 'messages'), messageData);

      // Update chat's last message
      await updateDoc(doc(db, 'chats', currentChat), {
        lastMessage: text,
        lastMessageTime: serverTimestamp(),
        unreadCount: 1
      });
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }, [currentChat, currentUserId, currentUserName]);

  const startNewChat = useCallback(async (participantId: string, participantName: string) => {
    if (!currentUserId || !currentUserName) {
      console.error('Cannot start chat: No current user');
      return;
    }

    try {
      // Check if chat already exists
      const chatsQuery = query(
        collection(db, 'chats'),
        where('participants', 'array-contains', currentUserId)
      );
      
      const querySnapshot = await getDocs(chatsQuery);
      let existingChat: (Chat & { id: string }) | null = null as (Chat & { id: string }) | null;

      querySnapshot.forEach((doc) => {
        const chat = doc.data() as Chat;
        if (chat.participants.includes(participantId) && chat.participants.includes(currentUserId)) {
          existingChat = { ...chat, id: doc.id };
        }
      });

      if (existingChat) {
        setCurrentChat(existingChat.id);
        return existingChat.id;
      }

      // Create new chat
      const chatData = {
        participants: [currentUserId, participantId],
        participantNames: {
          [currentUserId]: currentUserName,
          [participantId]: participantName
        },
        lastMessage: '',
        lastMessageTime: serverTimestamp(),
        unreadCount: 0
      };

      const chatRef = await addDoc(collection(db, 'chats'), chatData);
      setCurrentChat(chatRef.id);
      return chatRef.id;
    } catch (error) {
      console.error('Error starting new chat:', error);
      throw error;
    }
  }, [currentUserId, currentUserName]);

  const markAsRead = useCallback(async (chatId: string) => {
    if (!currentUserId) {
      console.error('Cannot mark as read: No current user');
      return;
    }

    try {
      // Mark all unread messages as read
      const messagesQuery = query(
        collection(db, 'chats', chatId, 'messages'),
        where('read', '==', false),
        where('senderId', '!=', currentUserId)
      );

      const querySnapshot = await getDocs(messagesQuery);
      const batch: Promise<void>[] = [];
      
      querySnapshot.forEach((doc) => {
        batch.push(updateDoc(doc.ref, { read: true }));
      });

      await Promise.all(batch);

      // Update chat's unread count
      await updateDoc(doc(db, 'chats', chatId), {
        unreadCount: 0
      });
    } catch (error) {
      console.error('Error marking messages as read:', error);
      throw error;
    }
  }, [currentUserId]);

  const value = React.useMemo(() => ({
    currentChat,
    setCurrentChat,
    messages,
    sendMessage,
    chats,
    startNewChat,
    markAsRead,
    loading,
    currentUserId,
    currentUserName
  }), [currentChat, messages, chats, loading, startNewChat, markAsRead, currentUserId, currentUserName]);

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
