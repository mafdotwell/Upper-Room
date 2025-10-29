import { useState, useEffect } from 'react';
import { authService } from '../services/auth.service';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChange((user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email, password) => {
    return await authService.signIn(email, password);
  };

  const signUp = async (email, password, displayName) => {
    return await authService.signUp(email, password, displayName);
  };

  const signOut = async () => {
    return await authService.signOut();
  };

  return {
    user,
    loading,
    signIn,
    signUp,
    signOut
  };
};