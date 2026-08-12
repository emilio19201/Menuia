// src/context/AuthContext.js
import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginUser, loginUserFacial, registerUser, getUser } from '../services/api'; // ✅ Agrega loginUserFacial

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      const storedUserId = await AsyncStorage.getItem('userId');
      const storedUser = await AsyncStorage.getItem('user');
      if (storedUserId && storedUser) {
        setUserId(parseInt(storedUserId));
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (correo) => {
    try {
      const response = await loginUser(correo);
      if (response.success && response.usuario) {
        await AsyncStorage.setItem('userId', String(response.usuario.id));
        await AsyncStorage.setItem('user', JSON.stringify(response.usuario));
        setUser(response.usuario);
        setUserId(response.usuario.id);
        return { success: true };
      }
      return { success: false, error: response.message || 'Error al iniciar sesión' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  // ============ LOGIN FACIAL ============
  const loginWithFace = async (correo, imagenBase64) => {
    try {
      const response = await loginUserFacial(correo, imagenBase64);
      if (response.success && response.usuario) {
        await AsyncStorage.setItem('userId', String(response.usuario.id));
        await AsyncStorage.setItem('user', JSON.stringify(response.usuario));
        setUser(response.usuario);
        setUserId(response.usuario.id);
        return { success: true };
      }
      return { success: false, error: response.message || 'Rostro no reconocido' };
    } catch (error) {
      console.error('Facial login error:', error);
      return { success: false, error: error.message };
    }
  };

  const register = async (userData) => {
    try {
      const response = await registerUser({
        nombre: userData.nombre,
        correo: userData.correo,
        rol: userData.rol || 'cliente'
      });
      if (response.id) {
        return { success: true, user: response };
      }
      return { success: false, error: 'Error al crear cuenta' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('userId');
      await AsyncStorage.removeItem('user');
      setUser(null);
      setUserId(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userId,
        loading,
        login,
        loginWithFace, // ✅ Agregado
        register,
        logout,
        isAuthenticated: !!user && !!userId,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
};