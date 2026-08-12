// src/app/registro.jsx
import { useState } from "react";
import { useRouter } from "expo-router";
import { View, Text, TextInput, Pressable, Alert } from "react-native";
import { registerUser } from "../../services/api";

export default function Registro() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegistro = async () => {
    if (!nombre || !correo) return Alert.alert("Error", "Llena todos los campos");
    try {
      setLoading(true);
      await registerUser({ nombre, correo });
      Alert.alert(
        "Cuenta creada",
        "Ahora vamos a registrar tu rostro (30 fotos) para que puedas iniciar sesión con reconocimiento facial.",
        [
          {
            text: "Continuar",
            onPress: () => router.replace({ pathname: "/register-face", params: { correo } }),
          },
        ]
      );
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Text className="mb-3 text-3xl font-bold text-gray-900">Crear cuenta</Text>

      <TextInput
        className="mb-3 w-full rounded-xl border border-gray-300 px-4 py-3"
        placeholder="Nombre completo"
        value={nombre}
        onChangeText={setNombre}
      />
      <TextInput
        className="mb-4 w-full rounded-xl border border-gray-300 px-4 py-3"
        placeholder="Correo electrónico"
        autoCapitalize="none"
        keyboardType="email-address"
        value={correo}
        onChangeText={setCorreo}
      />

      <Pressable className="w-full rounded-2xl bg-blue-600 py-4" onPress={handleRegistro} disabled={loading}>
        <Text className="text-center font-semibold text-white">{loading ? "Creando..." : "Crear cuenta"}</Text>
      </Pressable>

      <Pressable className="mt-4" onPress={() => router.back()}>
        <Text className="text-center text-gray-500">Regresar</Text>
      </Pressable>
    </View>
  );
}