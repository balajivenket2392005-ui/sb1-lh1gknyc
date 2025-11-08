import React, { useState } from 'react';
import { Send, Phone, MessageCircle } from 'lucide-react';
import { WeatherService } from '../services/weatherService';
import { MessageService } from '../services/messageService';
import { WeatherData } from '../types/weather';

interface MessageComposerProps {
  weather: WeatherData;
  onMessageSent: () => void;
}

const MessageComposer: React.FC<MessageComposerProps> = ({ weather, onMessageSent }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [useCustomMessage, setUseCustomMessage] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [greeting, setGreeting] = useState('Good morning');

  const greetings = [
    'Good morning',
    'Good afternoon',
    'Good evening',
    'Hello',
    'Hi there'
  ];

  const defaultMessage = WeatherService.formatWeatherMessage(weather, greeting);
  const messageToSend = useCustomMessage ? customMessage : defaultMessage;

  const handleSendMessage = async () => {
    if (!MessageService.validatePhoneNumber(phoneNumber)) {
      alert('Please enter a valid phone number');
      return;
    }

    if (!messageToSend.trim()) {
      alert('Please enter a message');
      return;
    }

    setIsSending(true);
    try {
      await MessageService.sendMessage(phoneNumber, messageToSend, weather);
      onMessageSent();
      
      // Reset form
      setPhoneNumber('');
      setCustomMessage('');
      setUseCustomMessage(false);
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center mb-6">
        <MessageCircle className="w-6 h-6 text-blue-500 mr-3" />
        <h3 className="text-xl font-semibold text-gray-800">Send Weather Update</h3>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Phone Number
          </label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+1 234 567 8900"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Message Content
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={useCustomMessage}
                onChange={(e) => setUseCustomMessage(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-600">Custom message</span>
            </label>
          </div>

          {!useCustomMessage && (
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Greeting
              </label>
              <select
                value={greeting}
                onChange={(e) => setGreeting(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                {greetings.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          )}

          <textarea
            value={useCustomMessage ? customMessage : defaultMessage}
            onChange={(e) => useCustomMessage && setCustomMessage(e.target.value)}
            readOnly={!useCustomMessage}
            rows={4}
            className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none ${
              !useCustomMessage ? 'bg-gray-50' : ''
            }`}
            placeholder="Enter your custom message..."
          />
        </div>

        <button
          onClick={handleSendMessage}
          disabled={isSending || !phoneNumber.trim() || !messageToSend.trim()}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center"
        >
          {isSending ? (
            <>
              <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Sending...
            </>
          ) : (
            <>
              <Send className="w-5 h-5 mr-2" />
              Send Message
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default MessageComposer;