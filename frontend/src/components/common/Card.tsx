import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl shadow-md border border-gray-150 p-6 ${onClick ? 'cursor-pointer hover:shadow-lg transition-all transform hover:-translate-y-0.5' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;
