import React from 'react';
import { useMeetingStore, selectSetActiveTab } from '../store/meetingStore';
import { Button } from '../components/common/Button';

export const NotFound: React.FC = () => {
  const setActiveTab = useMeetingStore(selectSetActiveTab);

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <h1 className="text-6xl font-extrabold text-primary mb-4">404</h1>
      <p className="text-xl text-gray-650 font-semibold mb-6">Page Not Found</p>
      <p className="text-gray-500 mb-8 max-w-md">
        The page you are looking for does not exist. Let's get you back to the calculator!
      </p>
      <Button onClick={() => setActiveTab('dashboard')} size="lg">
        Go to Calculator
      </Button>
    </div>
  );
};

export default NotFound;
