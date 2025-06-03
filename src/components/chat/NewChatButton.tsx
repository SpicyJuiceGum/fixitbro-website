import React, { useState } from 'react';
import { useChat } from '@/context/ChatContext';

type NewChatButtonProps = {
  className?: string;
  variant?: 'button' | 'icon';
  onChatStart?: () => void;
};

export const NewChatButton: React.FC<NewChatButtonProps> = ({
  className = '',
  variant = 'button',
  onChatStart,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<Array<{
    id: string;
    name: string;
    type: 'client' | 'worker';
  }>>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const { startNewChat } = useChat();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    
    setIsLoading(true);
    try {
      // TODO: Implement actual search functionality
      // This is a placeholder - you'll need to implement the actual search
      // against your Firestore database
      console.log('Searching for:', searchTerm);
      // Mock results for now
      setSearchResults([
        { id: '1', name: 'John Doe', type: 'client' },
        { id: '2', name: 'Jane Smith', type: 'worker' },
      ]);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartChat = async (userId: string, userName: string) => {
    try {
      await startNewChat(userId, userName);
      setSearchTerm('');
      setSearchResults([]);
      setIsOpen(false);
      if (onChatStart) onChatStart();
    } catch (error) {
      console.error('Error starting chat:', error);
    }
  };

  if (variant === 'icon') {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={`p-2 rounded-full bg-blue-500 text-white hover:bg-blue-600 transition-colors ${className}`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
      </button>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        New Chat
      </button>

      {isOpen && (
        <div className="absolute z-10 mt-2 w-64 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5">
          <div className="p-2">
            <form onSubmit={handleSearch} className="mb-2">
              <div className="relative">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search users..."
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  <svg
                    className="h-5 w-5 text-gray-400"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
            </form>

            {isLoading ? (
              <div className="py-2 text-center text-sm text-gray-500">Searching...</div>
            ) : searchResults.length > 0 ? (
              <div className="max-h-60 overflow-y-auto">
                {searchResults.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => handleStartChat(user.id, user.name)}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                  >
                    <span className="truncate">{user.name}</span>
                    <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-500">
                      {user.type}
                    </span>
                  </button>
                ))}
              </div>
            ) : searchTerm ? (
              <div className="py-2 text-center text-sm text-gray-500">
                No users found
              </div>
            ) : (
              <div className="py-2 text-center text-sm text-gray-500">
                Search for users to start a chat
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
