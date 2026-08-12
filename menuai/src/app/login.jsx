// src/app/login.jsx
import { useState } from 'react';
import { router } from 'expo-router';
import { 
  View, 
  Text, 
  TextInput, 
  Pressable, 
  Alert, 
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { useAuth } from '../../context/AuthContext.js';
import { Ionicons } from '@expo/vector-icons';

export default function Login() {
  const [correo, setCorreo] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleLogin = async () => {
    if (!correo.trim()) {
      Alert.alert('Error', 'Por favor ingresa tu correo electrónico');
      return;
    }

    setLoading(true);
    const result = await login(correo.trim().toLowerCase());
    setLoading(false);

    if (result.success) {
      router.replace('/products');
    } else {
      Alert.alert('Error', result.error || 'Credenciales incorrectas');
    }
  };

  const handleFacialLogin = () => {
    if (!correo.trim()) {
      Alert.alert('Error', 'Ingresa tu correo antes del reconocimiento facial');
      return;
    }
    router.push({
      pathname: '/camera',
      params: { mode: 'login', correo: correo.trim().toLowerCase() }
    });
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView 
        className="flex-1 bg-white"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View className="flex-1 justify-center px-8">
          {/* Logo */}
          <View className="items-center mb-8">
            <View className="w-24 h-24 bg-blue-100 rounded-2xl items-center justify-center mb-4">
              <Ionicons name="cafe" size={48} color="#2563EB" />
            </View>
            <Text className="text-3xl font-bold text-gray-900">Cafetería IA</Text>
            <Text className="text-gray-500 mt-1">Inicia sesión para continuar</Text>
          </View>

          {/* Email */}
          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-1">Correo electrónico</Text>
            <View className="flex-row items-center bg-gray-50 rounded-xl px-4 border border-gray-200">
              <Ionicons name="mail-outline" size={20} color="#6B7280" />
              <TextInput
                className="flex-1 py-4 px-3 text-base text-gray-900"
                placeholder="ejemplo@correo.com"
                placeholderTextColor="#9CA3AF"
                keyboardType="email-address"
                autoCapitalize="none"
                value={correo}
                onChangeText={setCorreo}
              />
            </View>
          </View>

          {/* Login Button */}
          <Pressable
            className={`w-full rounded-2xl py-4 ${loading ? 'bg-blue-400' : 'bg-blue-600'}`}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-center text-lg font-semibold text-white">
                Iniciar sesión
              </Text>
            )}
          </Pressable>

          {/* Register Link */}
          <View className="flex-row justify-center mt-6">
            <Text className="text-gray-600">¿No tienes cuenta? </Text>
            <Pressable onPress={() => router.push('/registro')}>
              <Text className="text-blue-600 font-semibold">Regístrate</Text>
            </Pressable>
          </View>

          {/* Facial Login */}
          <View className="mt-8">
            <View className="flex-row items-center">
              <View className="flex-1 h-px bg-gray-200" />
              <Text className="mx-4 text-gray-400 text-sm">O continúa con</Text>
              <View className="flex-1 h-px bg-gray-200" />
            </View>
            
            <Pressable
              className="mt-4 w-full rounded-2xl border-2 border-gray-200 py-4 flex-row items-center justify-center"
              onPress={handleFacialLogin}
            >
              <Ionicons name="scan-outline" size={24} color="#2563EB" />
              <Text className="ml-2 text-blue-600 font-semibold">Reconocimiento facial</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}