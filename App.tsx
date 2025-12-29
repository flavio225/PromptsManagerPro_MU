
import React, { useState, useEffect } from 'react';
import PromptManager from './components/PromptManager';
import AuthPage from './components/AuthPage';
import { useLocalStorage } from './hooks/useLocalStorage';

export interface User {
  email: string;
}

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useLocalStorage<User | null>('currentUser', null);
  const [isDarkMode, setIsDarkMode] = useLocalStorage<boolean>(
    `darkMode_${currentUser?.email || 'guest'}`, 
    true
  );

  // Apply theme class to html element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleLogout = () => {
    setCurrentUser(null);
  };
  
  if (!currentUser) {
    return <AuthPage onAuthSuccess={setCurrentUser} />;
  }

  return (
    <PromptManager 
      currentUser={currentUser} 
      onLogout={handleLogout}
      isDarkMode={isDarkMode}
      setIsDarkMode={setIsDarkMode}
    />
  );
};

export default App;
