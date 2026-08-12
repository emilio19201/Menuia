import { router } from "expo-router";
import { View, Text, Pressable } from "react-native";
import { useAuth } from "../../context/AuthContext.js";

export default function Index() {
  const { isAuthenticated, usuario } = useAuth();

  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Text className="mb-2 text-4xl font-bold text-gray-900">Cafetería IA</Text>
      <Text className="mb-10 text-center text-base text-gray-500">
        {isAuthenticated ? `Hola, ${usuario.nombre} 👋` : "Compra tus productos de la cafetería de forma rápida y sencilla."}
      </Text>

      {!isAuthenticated ? (
        <>
          <Pressable className="mb-4 w-full rounded-2xl bg-blue-600 py-4" onPress={() => router.push("/login")}>
            <Text className="text-center text-lg font-semibold text-white">Iniciar sesión</Text>
          </Pressable>
          <Pressable className="w-full rounded-2xl border border-blue-600 py-4" onPress={() => router.push("/registro")}>
            <Text className="text-center text-lg font-semibold text-blue-600">Crear cuenta</Text>
          </Pressable>
        </>
      ) : (
        <>
          <Pressable className="mb-4 w-full rounded-2xl bg-blue-600 py-4" onPress={() => router.push("/profile")}>
            <Text className="text-center text-lg font-semibold text-white">Mi perfil</Text>
          </Pressable>
        </>
      )}

      <Pressable className="mt-4 w-full rounded-2xl bg-green-600 py-4" onPress={() => router.push("/products")}>
        <Text className="text-center text-lg font-semibold text-white">Ver productos</Text>
      </Pressable>
    </View>
  );
}
