import React from 'react';
import { useChat } from '@/context/ChatContext';
import { formatDistanceToNow } from 'date-fns';

type ChatListProps = {
  onSelectChat: (chatId: string) => void;
};

export const ChatList: React.FC<ChatListProps> = ({ onSelectChat }) => {
  const { chats, currentChat, loading } = useChat();
  const currentUserId = React.useMemo(() => {
    return localStorage.getItem('currentUserId');
  }, []);

  if (loading) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  if (chats.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        No conversations yet. Start a new chat!
      </div>
    );
  }

  return (
    <div className="divide-y divide-gray-200">
      {chats.map((chat) => {
        const otherParticipantId = chat.participants.find(id => id !== currentUserId);
        const otherParticipantName = otherParticipantId 
          ? chat.participantNames[otherParticipantId] 
          : 'Unknown User';
        
        const unreadCount = chat.unreadCount || 0;
        const isActive = chat.id === currentChat;
        
        return (
          <div 
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            className={`p-4 hover:bg-gray-50 cursor-pointer ${isActive ? 'bg-blue-50' : ''}`}
          >
            <div className="flex justify-between items-start">
              <div className="font-medium">{otherParticipantName}</div>
              {chat.lastMessageTime && (
                <span className="text-xs text-gray-500">
                  {formatDistanceToNow(chat.lastMessageTime?.toDate(), { addSuffix: true })}
                </span>
              )}
            </div>
            <div className="flex justify-between items-center mt-1">
              <p className="text-sm text-gray-600 truncate max-w-[200px]">
                {chat.lastMessage || 'No messages yet'}
              </p>
              {unreadCount > 0 && (
                <span className="bg-blue-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
