import { createContext } from "react";

export interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  avatar_seed: string;
  created_at: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (user: User) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);
