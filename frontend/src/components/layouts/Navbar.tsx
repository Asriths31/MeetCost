import React from 'react';
import { useMeetingStore, selectActiveTab, selectSetActiveTab } from '../../store/meetingStore';
import { FiDollarSign, FiActivity, FiFolder } from 'react-icons/fi';

export const Navbar: React.FC = () => {
  const activeTab = useMeetingStore(selectActiveTab);
  const setActiveTab = useMeetingStore(selectSetActiveTab);

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="bg-primary text-white p-2 rounded-xl">
              <FiDollarSign className="text-xl" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-gray-900">
              Meet<span className="text-primary">Cost</span>
            </span>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex gap-4">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <FiActivity className="text-base" />
              Calculator
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                activeTab === 'history'
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <FiFolder className="text-base" />
              History & Analytics
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
