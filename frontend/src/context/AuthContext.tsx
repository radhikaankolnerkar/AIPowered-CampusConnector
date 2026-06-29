import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

export interface UserType {
  id: string;
  fullName: string;
  name: string; // Compatibility alias
  email: string;
  phone: string;
  role: 'student' | 'faculty' | 'placement' | 'admin';
  department: string;
  profilePhoto: string;
  branch?: string;
  semester?: number;
  section?: string;
  enrollmentNumber?: string;
  studentProfile?: {
    rollNumber: string;
    batch: string;
    course: string;
    cgpa?: number;
    achievements: string[];
    bio?: string;
    skills: string[];
    attendancePredictions?: {
      predictedPercentage: number;
      classesCanMiss: number;
    };
  };
  facultyProfile?: {
    facultyId: string;
    designation: string;
    officeHours?: string;
    subjects: string[];
  };
}

interface AuthContextType {
  user: UserType | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<any>;
  register: (data: any) => Promise<any>;
  verifyPhoneOTP: (phone: string, code: string) => Promise<any>;
  resendPhoneOTP: (phone: string) => Promise<any>;
  verifyEmailLink: (token: string) => Promise<any>;
  logout: () => void;
  updateUser: (updatedUser: UserType) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserType | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Silent Token Refresh on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await api.post('/auth/refresh');
        const { accessToken } = res.data;
        setToken(accessToken);
        localStorage.setItem('cc_token', accessToken);
        
        const savedUser = localStorage.getItem('cc_user');
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          if (!parsedUser.name && parsedUser.fullName) {
            parsedUser.name = parsedUser.fullName;
          }
          setUser(parsedUser);
        }
      } catch {
        localStorage.removeItem('cc_user');
        localStorage.removeItem('cc_token');
      } finally {
        setLoading(false);
      }
    };
    checkSession();
  }, []);

  const login = async (email: string, password: string, rememberMe = false) => {
    const res = await api.post('/auth/login', { email, password, rememberMe });
    const { accessToken, user: loggedUser } = res.data;

    // Attach name compatibility alias
    if (loggedUser && !loggedUser.name) {
      loggedUser.name = loggedUser.fullName;
    }
    
    setToken(accessToken);
    setUser(loggedUser);
    localStorage.setItem('cc_user', JSON.stringify(loggedUser));
    localStorage.setItem('cc_token', accessToken);
    return res.data;
  };

  const register = async (formData: any) => {
    const res = await api.post('/auth/register', formData);
    return res.data;
  };

  const verifyPhoneOTP = async (phone: string, code: string) => {
    const res = await api.post('/auth/verify-otp', { phone, code });
    return res.data;
  };

  const resendPhoneOTP = async (phone: string) => {
    const res = await api.post('/auth/resend-otp', { phone });
    return res.data;
  };

  const verifyEmailLink = async (verifyToken: string) => {
    const res = await api.post('/auth/verify-email', { token: verifyToken });
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('Logout error', err);
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem('cc_user');
    localStorage.removeItem('cc_token');
  };

  const updateUser = (updatedUser: UserType) => {
    if (updatedUser && !updatedUser.name) {
      updatedUser.name = updatedUser.fullName;
    }
    setUser(updatedUser);
    localStorage.setItem('cc_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      login,
      register,
      verifyPhoneOTP,
      resendPhoneOTP,
      verifyEmailLink,
      logout,
      updateUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
