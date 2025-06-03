import React from 'react';
import { useChat } from '@/context/ChatContext';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';

type ChatWindowProps = {
  className?: string;
};

export const ChatWindow: React.FC<ChatWindowProps> = ({ className = '' }) => {
  const { 
    currentChat, 
    messages, 
    sendMessage, 
    markAsRead,
    loading 
  } = useChat();

  const currentUserId = React.useMemo(() => {
    return localStorage.getItem('currentUserId');
  }, []);

  React.useEffect(() => {
    if (currentChat) {
      markAsRead(currentChat);
    }
  }, [currentChat, markAsRead]);

  const handleSendMessage = async (text: string) => {
    if (!currentChat) return;
    await sendMessage(text);
  };

  if (!currentChat) {
    return (
      <div className={`flex flex-1 items-center justify-center bg-white ${className}`}>
        <div className="text-center p-6 max-w-sm">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 mb-3">
            <svg
              className="h-6 w-6 text-blue-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">No chat selected</h3>
          <p className="text-gray-500">Select a conversation or start a new one</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full ${className}`}>
      <div className="flex-1 overflow-hidden">
        <MessageList 
          messages={messages} 
          currentUserId={currentUserId} 
        />
      </div>
      <div className="border-t border-gray-200">
        <MessageInput 
          onSend={handleSendMessage} 
          disabled={loading || !currentChat} 
        />
      </div>
    </div>
  );
};
