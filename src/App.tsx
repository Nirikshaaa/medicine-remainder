import React, { useState } from 'react';
import { AuthView } from './components/AuthView';
import { DashboardView } from './components/DashboardView';
import { getCurrentSessionUser, signOutDemoUser } from './services/storageService';
import { DemoUser } from './types';

export const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(() =>
    getCurrentSessionUser(),
  );

  const handleAuthenticated = (user: DemoUser) => {
    setCurrentUser(user);
  };

  const handleSignOut = () => {
    signOutDemoUser();
    setCurrentUser(null);
  };

  if (!currentUser) {
    return <AuthView onAuthenticated={handleAuthenticated} />;
  }

  return <DashboardView key={currentUser.id} user={currentUser} onSignOut={handleSignOut} />;
};

export default App;
