import React, { useState, useEffect } from 'react';
import { Clock, Plus, Trash2, ToggleLeft, ToggleRight, Bell, AlertCircle } from 'lucide-react';
import { ScheduledUpdate } from '../types/weather';
import { SchedulerService } from '../services/schedulerService';
import { MessageService } from '../services/messageService';
import { NotificationService } from '../services/notificationService';
import PermissionModal from './PermissionModal';

const ScheduleManager: React.FC = () => {
  const [scheduledUpdates, setScheduledUpdates] = useState<ScheduledUpdate[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showPermissionModal, setShowPermissionModal] = useState(false);
  const [isRequestingPermission, setIsRequestingPermission] = useState(false);
  const [hasNotificationPermission, setHasNotificationPermission] = useState(false);
  const [newSchedule, setNewSchedule] = useState({
    location: '',
    time: '08:00',
    phoneNumber: '',
    frequency: 'daily' as 'daily' | 'weekly',
    isActive: true
  });

  useEffect(() => {
    loadScheduledUpdates();
    checkNotificationPermission();
    
    // Check permission status every 5 seconds in case user changes it in browser settings
    const permissionInterval = setInterval(checkNotificationPermission, 5000);
    return () => clearInterval(permissionInterval);
  }, []);

  const checkNotificationPermission = () => {
    setHasNotificationPermission(NotificationService.hasPermission());
  };

  const loadScheduledUpdates = () => {
    const updates = SchedulerService.getScheduledUpdates();
    setScheduledUpdates(updates);
  };

  const handleRequestPermission = async () => {
    setIsRequestingPermission(true);
    try {
      const granted = await NotificationService.requestPermission();
      setHasNotificationPermission(granted);
      setShowPermissionModal(false);
      
      if (granted) {
        // Show success notification
        await NotificationService.showNotification(
          'Notifications Enabled!',
          { body: 'You\'ll now receive scheduled weather updates.' }
        );
        // Proceed with adding the schedule
        addSchedule();
      } else {
        alert('Notification permission is required for scheduled updates. You can enable it in your browser settings.');
      }
    } catch (error) {
      console.error('Error requesting permission:', error);
      alert('Failed to request notification permission. Please try again.');
    } finally {
      setIsRequestingPermission(false);
    }
  };

  const handleAddSchedule = () => {
    if (!newSchedule.location.trim() || !newSchedule.phoneNumber.trim()) {
      alert('Please fill in all fields');
      return;
    }

    if (!MessageService.validatePhoneNumber(newSchedule.phoneNumber)) {
      alert('Please enter a valid phone number');
      return;
    }

    // Check if notifications are needed and permission is granted
    if (!hasNotificationPermission) {
      setShowPermissionModal(true);
      return;
    }

    addSchedule();
  };

  const addSchedule = () => {
    SchedulerService.addScheduledUpdate(newSchedule);
    loadScheduledUpdates();
    setShowAddForm(false);
    setNewSchedule({
      location: '',
      time: '08:00',
      phoneNumber: '',
      frequency: 'daily',
      isActive: true
    });

    // Show confirmation notification
    NotificationService.showNotification(
      'Schedule Added!',
      { 
        body: `Weather updates for ${newSchedule.location} scheduled for ${newSchedule.time} ${newSchedule.frequency}`,
        tag: 'schedule-added'
      }
    );
  };

  const toggleSchedule = (id: string, isActive: boolean) => {
    SchedulerService.updateScheduledUpdate(id, { isActive });
    loadScheduledUpdates();
  };

  const deleteSchedule = (id: string) => {
    if (window.confirm('Are you sure you want to delete this scheduled update?')) {
      SchedulerService.deleteScheduledUpdate(id);
      loadScheduledUpdates();
    }
  };

  const formatNextUpdate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = timestamp - now.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (diffDays === 0) {
      return `Today at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffDays === 1) {
      return `Tomorrow at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString([], { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Clock className="w-6 h-6 text-green-500 mr-3" />
          <h3 className="text-xl font-semibold text-gray-800">Scheduled Updates</h3>
        </div>
        <div className="flex items-center space-x-3">
          {!hasNotificationPermission && (
            <div className="flex items-center text-amber-600 text-sm">
              <AlertCircle className="w-4 h-4 mr-1" />
              <span>Notifications disabled</span>
            </div>
          )}
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Schedule
          </button>
        </div>
      </div>

      {!hasNotificationPermission && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-start">
            <Bell className="w-5 h-5 text-amber-600 mr-3 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-medium text-amber-800 mb-1">Enable Notifications</h4>
              <p className="text-sm text-amber-700 mb-3">
                To receive scheduled weather updates, please enable browser notifications.
              </p>
              <button
                onClick={() => setShowPermissionModal(true)}
                className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded text-sm font-medium transition-colors"
              >
                Enable Notifications
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddForm && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-800 mb-3">New Scheduled Update</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <input
                type="text"
                value={newSchedule.location}
                onChange={(e) => setNewSchedule({ ...newSchedule, location: e.target.value })}
                placeholder="e.g., London"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={newSchedule.phoneNumber}
                onChange={(e) => setNewSchedule({ ...newSchedule, phoneNumber: e.target.value })}
                placeholder="+1 234 567 8900"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Time
              </label>
              <input
                type="time"
                value={newSchedule.time}
                onChange={(e) => setNewSchedule({ ...newSchedule, time: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Frequency
              </label>
              <select
                value={newSchedule.frequency}
                onChange={(e) => setNewSchedule({ ...newSchedule, frequency: e.target.value as 'daily' | 'weekly' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end mt-4 space-x-2">
            <button
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAddSchedule}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Add Schedule
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {scheduledUpdates.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p>No scheduled updates yet</p>
            <p className="text-sm">Add your first schedule to get started</p>
          </div>
        ) : (
          scheduledUpdates.map((schedule) => (
            <div
              key={schedule.id}
              className={`p-4 rounded-lg border transition-all ${
                schedule.isActive ? 'bg-white border-green-200' : 'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-1">
                    <h4 className="font-medium text-gray-800 mr-2">{schedule.location}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      schedule.frequency === 'daily' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {schedule.frequency}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">{schedule.phoneNumber}</p>
                  <p className="text-sm text-gray-500">
                    Next update: {formatNextUpdate(schedule.nextUpdate)}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => toggleSchedule(schedule.id, !schedule.isActive)}
                    className={`p-1 rounded transition-colors ${
                      schedule.isActive ? 'text-green-600 hover:text-green-800' : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    {schedule.isActive ? (
                      <ToggleRight className="w-6 h-6" />
                    ) : (
                      <ToggleLeft className="w-6 h-6" />
                    )}
                  </button>
                  <button
                    onClick={() => deleteSchedule(schedule.id)}
                    className="p-1 text-red-500 hover:text-red-700 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <PermissionModal
        isOpen={showPermissionModal}
        onClose={() => setShowPermissionModal(false)}
        onGrantPermission={handleRequestPermission}
        isLoading={isRequestingPermission}
      />
    </div>
  );
};

export default ScheduleManager;