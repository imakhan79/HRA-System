import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';
import { INITIAL_USERS } from '../data/mockData';

interface AuthContextType {
  user: UserProfile | null;
  allUsers: UserProfile[];
  loading: boolean;
  switchRole: (role: UserRole) => void;
  setUserById: (id: string) => void;
  updateProfile: (updated: Partial<UserProfile>) => void;
  registerUser: (name: string, email: string, role: UserRole) => UserProfile;
}

const AuthContext = createContext<AuthContextType>({
  user: INITIAL_USERS[0],
  allUsers: INITIAL_USERS,
  loading: false,
  switchRole: () => {},
  setUserById: () => {},
  updateProfile: () => {},
  registerUser: () => INITIAL_USERS[0]
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [allUsers, setAllUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem('iq200_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    const saved = localStorage.getItem('iq200_current_user_id');
    return saved || INITIAL_USERS[0].id;
  });

  useEffect(() => {
    localStorage.setItem('iq200_users', JSON.stringify(allUsers));
  }, [allUsers]);

  useEffect(() => {
    localStorage.setItem('iq200_current_user_id', currentUserId);
  }, [currentUserId]);

  const user = allUsers.find(u => u.id === currentUserId) || allUsers[0];

  const switchRole = (role: UserRole) => {
    const target = allUsers.find(u => u.role === role);
    if (target) {
      setCurrentUserId(target.id);
    } else {
      // Create a default user for that role
      const newUser: UserProfile = {
        id: `user-${role}-${Date.now()}`,
        email: `${role}@iq200.io`,
        full_name: `${role.charAt(0).toUpperCase() + role.slice(1)} User`,
        role: role,
        skills: ['React', 'Node.js', 'TypeScript'],
        created_at: new Date().toISOString()
      };
      setAllUsers(prev => [...prev, newUser]);
      setCurrentUserId(newUser.id);
    }
  };

  const setUserById = (id: string) => {
    if (allUsers.some(u => u.id === id)) {
      setCurrentUserId(id);
    }
  };

  const updateProfile = (updated: Partial<UserProfile>) => {
    setAllUsers(prev => prev.map(u => u.id === currentUserId ? { ...u, ...updated } : u));
  };

  const registerUser = (name: string, email: string, role: UserRole): UserProfile => {
    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      email,
      full_name: name,
      role,
      skills: ['React', 'TypeScript', 'Node.js'],
      created_at: new Date().toISOString()
    };
    setAllUsers(prev => [...prev, newUser]);
    setCurrentUserId(newUser.id);
    return newUser;
  };

  return (
    <AuthContext.Provider value={{
      user,
      allUsers,
      loading: false,
      switchRole,
      setUserById,
      updateProfile,
      registerUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
