
import React, { useState } from 'react';
import { User } from '../App';

interface AuthPageProps {
  onAuthSuccess: (user: User) => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onAuthSuccess }) => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const getUsers = (): User[] => {
    try {
      const users = localStorage.getItem('users');
      return users ? JSON.parse(users) : [];
    } catch {
      return [];
    }
  };

  const saveUsers = (users: User[]) => {
    localStorage.setItem('users', JSON.stringify(users));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Veuillez remplir tous les champs.');
      return;
    }

    if (isLoginView) {
      handleLogin();
    } else {
      handleSignUp();
    }
  };

  const handleLogin = () => {
    const users = getUsers();
    const user = users.find(u => u.email === email);

    // This is a simplified check. In a real app, use hashed passwords.
    if (user && (user as any).password === password) {
      onAuthSuccess({ email: user.email });
    } else {
      setError('Email ou mot de passe incorrect.');
    }
  };

  const handleSignUp = () => {
    const users = getUsers();
    if (users.some(u => u.email === email)) {
      setError('Cet email est déjà utilisé.');
      return;
    }

    const newUser = { email, password };
    const updatedUsers = [...users, newUser];
    saveUsers(updatedUsers);
    onAuthSuccess({ email: newUser.email });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 dark:bg-gray-900 transition-colors duration-300 p-4">
      <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-3 justify-center">
              <span className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-sm text-white shadow-lg shadow-indigo-500/20">PM</span>
              Prompts Manager Pro
          </h2>
      </div>

      <div className="w-full max-w-md p-8 space-y-8 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-gray-700">
        <div className="text-center">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                {isLoginView ? 'Se connecter' : 'Créer un compte'}
            </h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-gray-400">
                {isLoginView ? 'Heureux de vous revoir !' : 'Rejoignez-nous pour commencer à gérer vos prompts.'}
            </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email-address" className="sr-only">Email</label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-slate-300 dark:border-gray-600 placeholder-slate-500 dark:placeholder-gray-400 text-slate-900 dark:text-white bg-white dark:bg-gray-700 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Adresse e-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">Mot de passe</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-3 border border-slate-300 dark:border-gray-600 placeholder-slate-500 dark:placeholder-gray-400 text-slate-900 dark:text-white bg-white dark:bg-gray-700 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-500 text-center">{error}</p>}

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-lg shadow-indigo-500/20"
            >
              {isLoginView ? 'Se connecter' : "S'inscrire"}
            </button>
          </div>
        </form>
        <div className="text-sm text-center">
            <button onClick={() => { setIsLoginView(!isLoginView); setError(''); }} className="font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500">
                {isLoginView ? 'Pas de compte ? Créez un compte' : 'Déjà un compte ? Se connecter'}
            </button>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
