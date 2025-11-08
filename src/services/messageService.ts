import { Message, WeatherData } from '../types/weather';

export class MessageService {
  static async sendMessage(phoneNumber: string, content: string, weatherData: WeatherData): Promise<Message> {
    // Simulate message sending
    await new Promise(resolve => setTimeout(resolve, 1500));

    const message: Message = {
      id: Date.now().toString(),
      location: weatherData.location,
      phoneNumber,
      content,
      timestamp: Date.now(),
      status: Math.random() > 0.1 ? 'sent' : 'failed', // 90% success rate
      weatherData
    };

    // Store in localStorage for persistence
    const existingMessages = this.getMessages();
    existingMessages.unshift(message);
    localStorage.setItem('weather_messages', JSON.stringify(existingMessages));

    return message;
  }

  static getMessages(): Message[] {
    const stored = localStorage.getItem('weather_messages');
    return stored ? JSON.parse(stored) : [];
  }

  static validatePhoneNumber(phoneNumber: string): boolean {
    // Basic phone number validation
    const phoneRegex = /^\+?[\d\s-()]+$/;
    return phoneRegex.test(phoneNumber) && phoneNumber.replace(/\D/g, '').length >= 10;
  }
}