import React, { useState } from 'react';
import { Cloud, Calendar, History } from 'lucide-react';
import LocationSearch from './components/LocationSearch';
import WeatherCard from './components/WeatherCard';
import MessageComposer from './components/MessageComposer';
import ScheduleManager from './components/ScheduleManager';
import MessageHistory from './components/MessageHistory';
import { WeatherService } from './services/weatherService';
import { SchedulerService } from './services/schedulerService';
import { NotificationService } from './services/notificationService';
import { WeatherData } from './types/weather';

type Tab = 'weather' | 'schedule' | 'history';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('weather');
  const [currentWeather, setCurrentWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Start the scheduler when the app loads
  React.useEffect(() => {
    SchedulerService.startScheduler();
    
    // Request notification permission on app load
    const initializeNotifications = async () => {
      try {
        const hasPermission = await NotificationService.requestPermission();
        if (hasPermission) {
          // Show welcome notification
          setTimeout(() => {
            NotificationService.showNotification(
              'Weather Messenger Ready!',
              { 
                body: 'You can now schedule weather updates and receive notifications.',
                tag: 'welcome'
              }
            );
          }, 2000);
        }
      } catch (error) {
        console.log('Notification permission not granted:', error);
      }
    };
    
    initializeNotifications();
  }, []);

  const handleLocationSelect = async (location: string) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const weatherData = await WeatherService.getCurrentWeather(location);
      setCurrentWeather(weatherData);
    } catch (err) {
      setError('Failed to fetch weather data. Please try again.');
      console.error('Weather fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMessageSent = () => {
    // Optionally refresh data or show success notification
    console.log('Message sent successfully');
  };

  const tabs = [
    { id: 'weather', label: 'Weather', icon: Cloud },
    { id: 'schedule', label: 'Schedule', icon: Calendar },
    { id: 'history', label: 'History', icon: History }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-blue-600 p-3 rounded-full mr-4">
              <Cloud className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-800">Weather Messenger</h1>
          </div>
          <p className="text-gray-600 text-lg">AI-powered weather updates delivered right to your phone</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-xl shadow-lg p-2">
            <nav className="flex space-x-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as Tab)}
                    className={`flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5 mr-2" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-6xl mx-auto">
          {activeTab === 'weather' && (
            <div className="space-y-8">
              {/* Location Search */}
              <div className="max-w-md mx-auto">
                <LocationSearch
                  onLocationSelect={handleLocationSelect}
                  placeholder="Search for a location..."
                  className="w-full"
                />
              </div>

              {/* Loading State */}
              {isLoading && (
                <div className="flex justify-center items-center py-12">
                  <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-gray-600">Fetching weather data...</p>
                  </div>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="max-w-md mx-auto">
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                    <p className="text-red-600">{error}</p>
                  </div>
                </div>
              )}

              {/* Weather Display */}
              {currentWeather && !isLoading && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <WeatherCard weather={currentWeather} />
                  <MessageComposer weather={currentWeather} onMessageSent={handleMessageSent} />
                </div>
              )}

              {/* Welcome State */}
              {!currentWeather && !isLoading && !error && (
                <div className="text-center py-16">
                  <div className="mb-6">
                    <div className="inline-block p-4 bg-blue-100 rounded-full mb-4">
                      <Cloud className="w-12 h-12 text-blue-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome to Weather Messenger</h2>
                    <p className="text-gray-600 max-w-md mx-auto">
                      Search for any location to get started with real-time weather updates and messaging
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                    <div className="bg-white p-6 rounded-lg shadow-md">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                        <Cloud className="w-6 h-6 text-blue-600" />
                      </div>
                      <h3 className="font-semibold text-gray-800 mb-2">Real-time Weather</h3>
                      <p className="text-sm text-gray-600">Get accurate weather data including temperature, humidity, and wind speed</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-md">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                        <Calendar className="w-6 h-6 text-green-600" />
                      </div>
                      <h3 className="font-semibold text-gray-800 mb-2">Scheduled Updates</h3>
                      <p className="text-sm text-gray-600">Set up daily or weekly weather updates delivered automatically</p>
                    </div>
                    <div className="bg-white p-6 rounded-lg shadow-md">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                        <History className="w-6 h-6 text-purple-600" />
                      </div>
                      <h3 className="font-semibold text-gray-800 mb-2">Message History</h3>
                      <p className="text-sm text-gray-600">Track all your sent messages with delivery status</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'schedule' && <ScheduleManager />}
          {activeTab === 'history' && <MessageHistory />}
        </div>
      </div>
    </div>
  );
}

export default App;