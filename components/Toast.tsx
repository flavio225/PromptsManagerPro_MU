
import React, { useEffect } from 'react';
import { CheckIcon } from './icons/CheckIcon';

interface ToastProps {
  message: string;
  isVisible: boolean;
  onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, isVisible, onClose }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(onClose, 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  return (
    <div 
      className={`fixed top-6 left-1/2 -translate-x-1/2 z-[100] transition-all duration-500 transform ${
        isVisible ? 'translate-y-0 opacity-100' : '-translate-y-12 opacity-0'
      }`}
    >
      <div className="bg-gray-800/90 backdrop-blur-md border border-emerald-500/50 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 min-w-[300px]">
        <div className={`bg-emerald-500 p-1 rounded-full shadow-lg shadow-emerald-500/40 ${isVisible ? 'animate-[bounce_0.5s_ease-in-out_1]' : ''}`}>
          <CheckIcon className="w-5 h-5 text-white" strokeWidth={3} />
        </div>
        <span className="font-semibold text-sm tracking-wide">{message}</span>
      </div>
    </div>
  );
};

export default Toast;
