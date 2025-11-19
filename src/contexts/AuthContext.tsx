import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { User, Admin, Tutor, Student } from "@/types";

interface AuthContextType {
  user: User | Admin | Tutor | Student | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (userData: any) => Promise<boolean>;
  updateUser: (userData: Partial<User>) => void;
  isLoading: boolean;
}

const API_URL = "http://localhost:8000/api";
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] =
    useState<User | Admin | Tutor | Student | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ===============================
  // CARGAR USUARIO CON TOKEN VÁLIDO
  // ===============================
  const loadUser = async () => {
    const token = localStorage.getItem("accessToken");

    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const res = await axios.get(`${API_URL}/accounts/me/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setUser(res.data);
    } catch (error) {
      console.error("Error cargando usuario:", error);
      setUser(null);
    }

    setIsLoading(false);
  };

  useEffect(() => {
    loadUser();
  }, []);

  // ===============================
  // LOGIN
  // ===============================
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await axios.post(`${API_URL}/accounts/token/`, {
        email,
        password,
      });

      const { access, refresh } = response.data;

      // Guardamos correctamente los tokens
      localStorage.setItem("accessToken", access);
      localStorage.setItem("refreshToken", refresh);

      // Cargar usuario real del backend
      await loadUser();

      return true;
    } catch (error: any) {
      console.error("Login error:", error.response?.data || error);
      return false;
    }
  };

  // ===============================
  // REGISTER
  // ===============================
  const register = async (userData: any): Promise<boolean> => {
    try {
      const payload: any = {
        full_name: userData.fullName,
        email: userData.email,
        phone: userData.phone,
        password: userData.password,
        role: userData.role,
      };

      if (userData.role === "tutor") {
        payload.specialty = userData.specialty;
        payload.experience = userData.experience;
        payload.education_level = userData.educationLevel;
        payload.bio = userData.bio;
        payload.hourly_rate = userData.hourlyRate;
        payload.modality = userData.modality;

        payload.subjects = Array.isArray(userData.subjects)
          ? userData.subjects.join(", ")
          : userData.subjects;
      }

      await axios.post(`${API_URL}/accounts/auth/register/`, payload);

      return true;
    } catch (error: any) {
      console.error("Error en el registro:", error.response?.data || error);
      return false;
    }
  };

  // ===============================
  // UPDATE USER INFO
  // ===============================
  const updateUser = (userData: Partial<User>) => {
    if (!user) return;
    const updatedUser = { ...user, ...userData };
    setUser(updatedUser);
  };

  // ===============================
  // LOGOUT
  // ===============================
  const logout = () => {
    setUser(null);
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  };

  return (
    <AuthContext.Provider
      value={{ user, login, logout, register, updateUser, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
