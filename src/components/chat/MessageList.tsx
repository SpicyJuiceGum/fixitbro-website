import React from 'react';
import { Message } from '@/context/ChatContext';
import { format } from 'date-fns';

type MessageListProps = {
  messages: Message[];
  currentUserId: string | null;
};

export const MessageList: React.FC<MessageListProps> = ({ messages, currentUserId }) => {
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-gray-500">
        No messages yet. Start the conversation!
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message) => {
        const isCurrentUser = message.senderId === currentUserId;
        const messageTime = message.timestamp?.toDate 
          ? message.timestamp.toDate() 
          : new Date(message.timestamp);

        return (
          <div
            key={message.id}
            className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[70%] rounded-lg px-4 py-2 ${
                isCurrentUser
                  ? 'bg-blue-500 text-white rounded-br-none'
                  : 'bg-gray-200 text-gray-800 rounded-bl-none'
              }`}
            >
              {!isCurrentUser && (
                <div className="font-medium text-sm text-blue-600">
                  {message.senderName}
                </div>
              )}
              <div className="whitespace-pre-wrap break-words">{message.text}</div>
              <div className="text-xs opacity-70 mt-1 text-right">
                {format(messageTime, 'h:mm a')}
              </div>
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
};
