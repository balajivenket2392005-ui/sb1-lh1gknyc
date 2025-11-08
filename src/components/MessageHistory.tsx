import React, { useState, useEffect } from 'react';
import { MessageCircle, Phone, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Message } from '../types/weather';
import { MessageService } from '../services/messageService';

const MessageHistory: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    loadMessages();
    // Poll for updates every 5 seconds
    const interval = setInterval(loadMessages, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadMessages = () => {
    const messageHistory = MessageService.getMessages();
    setMessages(messageHistory);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'pending':
        return <AlertCircle className="w-4 h-4 text-yellow-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - timestamp;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) {
      return 'Just now';
    } else if (diffMins < 60) {
      return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    } else if (diffDays < 7) {
      return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center mb-6">
        <MessageCircle className="w-6 h-6 text-purple-500 mr-3" />
        <h3 className="text-xl font-semibold text-gray-800">Message History</h3>
      </div>

      <div className="space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No messages sent yet</p>
            <p className="text-sm">Your message history will appear here</p>
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center">
                  <Phone className="w-4 h-4 text-gray-400 mr-2" />
                  <span className="font-medium text-gray-800">{message.phoneNumber}</span>
                  <span className="mx-2 text-gray-300">•</span>
                  <span className="text-sm text-gray-600">{message.location}</span>
                </div>
                <div className="flex items-center">
                  {getStatusIcon(message.status)}
                  <span className="ml-1 text-sm text-gray-500 capitalize">{message.status}</span>
                </div>
              </div>
              
              <p className="text-gray-700 mb-3 bg-gray-50 p-3 rounded-lg text-sm">
                {message.content}
              </p>
              
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{formatTimestamp(message.timestamp)}</span>
                <div className="flex items-center space-x-4">
                  <span>{message.weatherData.temperature}°C</span>
                  <span>{message.weatherData.condition}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MessageHistory;