import { router } from "expo-router";
import { View, Text, Pressable, Alert } from "react-native";
import { useAuth } from "../../context/AuthContext.js";

export default function Profile() {
  const { usuario, signOut, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-6">
        <Text className="mb-4 text-lg text-gray-700">No has iniciado sesión</Text>
        <Pressable className="rounded-2xl bg-blue-600 px-6 py-3" onPress={() => router.replace("/login")}>
          <Text className="text-white font-semibold">Iniciar sesión</Text>
        </Pressable>
      </View>
    );
  }

  const handleLogout = () => {
    Alert.alert("Cerrar sesión", "¿Seguro que quieres salir?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Salir",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/");
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-white px-6 pt-8">
      <View className="items-center mb-8">
        <View className="w-24 h-24 rounded-full bg-blue-100 items-center justify-center mb-4">
          <Text className="text-3xl font-bold text-blue-600">
            {usuario.nombre?.charAt(0).toUpperCase() || "?"}
          </Text>
        </View>
        <Text className="text-2xl font-bold text-gray-900">{usuario.nombre}</Text>
        <Text className="text-gray-500">{usuario.correo}</Text>
      </View>

      <Pressable className="mb-3 rounded-2xl border border-gray-200 py-4 flex-row justify-center" onPress={() => router.push("/orders")}>
        <Text className="text-center font-semibold text-gray-900">Mis órdenes</Text>
      </Pressable>

      <Pressable className="mb-3 rounded-2xl border border-gray-200 py-4" onPress={() => router.push("/products")}>
        <Text className="text-center font-semibold text-gray-900">Ver productos</Text>
      </Pressable>

      <Pressable
        className="mb-3 rounded-2xl border border-blue-600 py-4"
        onPress={() => router.push({ pathname: "/camera", params: { mode: "register", correo: usuario.correo } })}
      >
        <Text className="text-center font-semibold text-blue-600">Registrar mi rostro</Text>
      </Pressable>

      <Pressable className="mt-6 rounded-2xl bg-red-600 py-4" onPress={handleLogout}>
        <Text className="text-center font-semibold text-white">Cerrar sesión</Text>
      </Pressable>
    </View>
  );
}
