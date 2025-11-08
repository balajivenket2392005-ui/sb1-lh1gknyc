import React from 'react';
import { Bell, Shield, Clock, X } from 'lucide-react';

interface PermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGrantPermission: () => Promise<void>;
  isLoading: boolean;
}

const PermissionModal: React.FC<PermissionModalProps> = ({
  isOpen,
  onClose,
  onGrantPermission,
  isLoading
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bell className="w-8 h-8 text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Enable Notifications</h2>
          <p className="text-gray-600">
            To receive scheduled weather updates, we need permission to send you notifications.
          </p>
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex items-start">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
              <Clock className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-800">Scheduled Updates</h3>
              <p className="text-sm text-gray-600">Get weather updates at your preferred times</p>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
              <Shield className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <h3 className="font-medium text-gray-800">Privacy Protected</h3>
              <p className="text-sm text-gray-600">We only send weather updates you've scheduled</p>
            </div>
          </div>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 text-gray-600 hover:text-gray-800 font-medium transition-colors"
          >
            Not Now
          </button>
          <button
            onClick={onGrantPermission}
            disabled={isLoading}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Requesting...
              </>
            ) : (
              <>
                <Bell className="w-4 h-4 mr-2" />
                Allow Notifications
              </>
            )}
          </button>
        </div>

        <p className="text-xs text-gray-500 text-center mt-4">
          You can change this permission anytime in your browser settings
        </p>
      </div>
    </div>
  );
};

export default PermissionModal;