// src/app/index.jsx
import { useRouter } from "expo-router";
import { View, Text, Pressable, Alert } from "react-native";
import { useAuth } from "../../context/AuthContext.js";

export default function Index() {
  const router = useRouter();
  const { isAuthenticated, user, logout } = useAuth();

  const handleLogout = async () => {
    Alert.alert(
      "Cerrar sesión",
      "¿Estás seguro?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Cerrar sesión", 
          onPress: async () => {
            await logout();
            router.replace("/login");
          },
          style: "destructive" 
        }
      ]
    );
  };

  return (
    <View className="flex-1 bg-white">
      <View className="flex-1 justify-center items-center px-8">
        <View className="items-center mb-10">
          <View className="w-32 h-32 bg-blue-100 rounded-3xl items-center justify-center mb-4 shadow-lg shadow-blue-200">
            <Text className="text-6xl">☕</Text>
          </View>
          <Text className="text-4xl font-bold text-gray-900 tracking-tight">
            Cafetería IA
          </Text>
          <View className="w-16 h-1 bg-blue-500 rounded-full mt-2" />
          <Text className="text-gray-500 text-sm mt-3 text-center">
            {isAuthenticated ? `Bienvenido, ${user?.nombre || 'Usuario'} 👋` : "Reconocimiento facial para tu café"}
          </Text>
        </View>

        <View className="w-full gap-4">
          {!isAuthenticated ? (
            <Pressable
              className="w-full rounded-2xl bg-blue-600 py-4 active:opacity-80 shadow-lg shadow-blue-200"
              onPress={() => router.push("/login")}
            >
              <Text className="text-center text-lg font-semibold text-white tracking-wide">
                Iniciar sesión
              </Text>
            </Pressable>
          ) : (
            <>
              <Pressable
                className="w-full rounded-2xl bg-blue-600 py-4 active:opacity-80 shadow-lg shadow-blue-200"
                onPress={() => router.push("/profile")}
              >
                <Text className="text-center text-lg font-semibold text-white tracking-wide">
                  Mi perfil
                </Text>
              </Pressable>
              <Pressable
                className="w-full rounded-2xl border-2 border-red-400 py-4 active:opacity-80"
                onPress={handleLogout}
              >
                <Text className="text-center text-lg font-semibold text-red-500 tracking-wide">
                  Cerrar sesión
                </Text>
              </Pressable>
            </>
          )}
        </View>

        <Text className="text-xs text-gray-300 mt-12">
          v1.0.0 · DeepFace
        </Text>
      </View>
    </View>
  );
}