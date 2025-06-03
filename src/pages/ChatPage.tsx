import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useWorkerAuth } from '@/context/WorkerAuthContext';
import { ChatProvider } from '@/context/ChatContext';
import { ChatList } from '@/components/chat/ChatList';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { NewChatButton } from '@/components/chat/NewChatButton';

// Using a simple layout wrapper since we don't have the Layout component
const Layout = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen bg-gray-50">
    {children}
  </div>
);

export const ChatPage: React.FC = () => {
  const { user } = useAuth();
  const { worker } = useWorkerAuth();
  const navigate = useNavigate();

  // Redirect to login if not authenticated
  if (!user && !worker) {
    navigate('/login');
    return null;
  }

  return (
    <Layout>
      <ChatProvider>
        <div className="flex h-[calc(100vh-64px)] bg-white">
          {/* Sidebar */}
          <div className="w-80 border-r border-gray-200 flex flex-col bg-white">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-white">
              <h2 className="text-lg font-semibold">Messages</h2>
              <NewChatButton variant="icon" />
            </div>
            <div className="flex-1 overflow-y-auto bg-gray-50">
              <ChatList 
                onSelectChat={(chatId) => {
                  // Update URL to reflect the current chat
                  navigate(`/chat/${chatId}`);
                }} 
              />
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col bg-white">
            <ChatWindow />
          </div>
        </div>
      </ChatProvider>
    </Layout>
  );
};

export default ChatPage;
