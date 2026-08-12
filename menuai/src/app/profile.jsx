// src/app/profile.jsx
import { useRouter } from "expo-router";
import { View, Text, Pressable, Alert, ScrollView } from "react-native";
import { useAuth } from "../../context/AuthContext.js";
import { Ionicons } from "@expo/vector-icons";

export default function Profile() {
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 px-6">
        <View className="bg-white w-full items-center py-12 px-6 rounded-3xl shadow-sm border border-gray-100">
          <View className="w-24 h-24 bg-gray-100 rounded-full items-center justify-center mb-4">
            <Ionicons name="person-outline" size={48} color="#9CA3AF" />
          </View>
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            No has iniciado sesión
          </Text>
          <Text className="text-gray-500 text-center mb-6">
            Inicia sesión para ver tu perfil y órdenes
          </Text>
          <Pressable 
            className="rounded-2xl bg-blue-600 px-8 py-4 shadow-lg shadow-blue-200"
            onPress={() => router.replace("/login")}
          >
            <Text className="text-white font-semibold">Iniciar sesión</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const handleLogout = () => {
    Alert.alert(
      "Cerrar sesión", 
      "¿Estás seguro de que quieres salir?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Salir",
          style: "destructive",
          onPress: async () => {
            await logout();
            router.replace("/login");
          },
        },
      ]
    );
  };

  const handleRegisterFace = () => {
    if (!user?.correo) {
      Alert.alert("Error", "No se encontró tu correo");
      return;
    }
    router.push({ 
      pathname: "/register-face", 
      params: { correo: user.correo } 
    });
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header con información del usuario */}
      <View className="bg-white px-6 pt-12 pb-6 items-center border-b border-gray-100">
        <View className="w-28 h-28 rounded-full bg-blue-100 items-center justify-center mb-4 shadow-lg shadow-blue-200">
          <Text className="text-4xl font-bold text-blue-600">
            {user?.nombre?.charAt(0).toUpperCase() || "?"}
          </Text>
        </View>
        <Text className="text-2xl font-bold text-gray-900">
          {user?.nombre || "Usuario"}
        </Text>
        <Text className="text-gray-500 text-sm">
          {user?.correo || "correo@ejemplo.com"}
        </Text>
        <View className="mt-2 px-4 py-1 bg-blue-50 rounded-full">
          <Text className="text-blue-600 text-xs font-medium">
            {user?.rol === 'admin' ? 'Administrador' : 'Cliente'}
          </Text>
        </View>
      </View>

      {/* Menú de opciones */}
      <View className="p-4">
        <Text className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
          General
        </Text>

        {/* Mis órdenes */}
        <Pressable 
          className="flex-row items-center bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100"
          onPress={() => router.push("/orders")}
        >
          <View className="w-10 h-10 bg-blue-50 rounded-lg items-center justify-center">
            <Ionicons name="receipt-outline" size={22} color="#2563EB" />
          </View>
          <View className="flex-1 ml-3">
            <Text className="text-gray-900 font-semibold">Mis órdenes</Text>
            <Text className="text-gray-400 text-xs">Historial de compras</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
        </Pressable>

        {/* Ver productos */}
        <Pressable 
          className="flex-row items-center bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100"
          onPress={() => router.push("/products")}
        >
          <View className="w-10 h-10 bg-green-50 rounded-lg items-center justify-center">
            <Ionicons name="grid-outline" size={22} color="#16A34A" />
          </View>
          <View className="flex-1 ml-3">
            <Text className="text-gray-900 font-semibold">Ver productos</Text>
            <Text className="text-gray-400 text-xs">Catálogo completo</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
        </Pressable>

        {/* Mi Carrito */}
        <Pressable 
          className="flex-row items-center bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100"
          onPress={() => router.push("/cart")}
        >
          <View className="w-10 h-10 bg-orange-50 rounded-lg items-center justify-center">
            <Ionicons name="cart-outline" size={22} color="#EA580C" />
          </View>
          <View className="flex-1 ml-3">
            <Text className="text-gray-900 font-semibold">Mi carrito</Text>
            <Text className="text-gray-400 text-xs">Productos agregados</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
        </Pressable>
      </View>

      {/* Seguridad */}
      <View className="px-4">
        <Text className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Seguridad
        </Text>

        {/* Registrar rostro */}
        <Pressable 
          className="flex-row items-center bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100"
          onPress={handleRegisterFace}
        >
          <View className="w-10 h-10 bg-purple-50 rounded-lg items-center justify-center">
            <Ionicons name="scan-outline" size={22} color="#7C3AED" />
          </View>
          <View className="flex-1 ml-3">
            <Text className="text-gray-900 font-semibold">Registrar mi rostro</Text>
            <Text className="text-gray-400 text-xs">Activar reconocimiento facial</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
        </Pressable>
      </View>

      {/* Cerrar sesión */}
      <View className="p-4 mt-4">
        <Pressable 
          className="flex-row items-center justify-center bg-red-50 rounded-xl p-4 border border-red-200"
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={22} color="#EF4444" />
          <Text className="ml-2 text-red-600 font-semibold">Cerrar sesión</Text>
        </Pressable>
        
        <Text className="text-center text-xs text-gray-400 mt-6">
          Cafetería IA v1.0.0
        </Text>
      </View>
    </ScrollView>
  );
}