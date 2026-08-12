// src/app/camera.jsx
import { useRef, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { View, Text, Pressable, Alert, ActivityIndicator } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { loginUserFacial } from "../../services/api";
import { useAuth } from "../../context/AuthContext.js";

// mode: "login" -> reconoce el rostro y hace login
// mode: "register" -> asocia el rostro al usuario ya logueado
export default function Camera() {
  const { mode, correo } = useLocalSearchParams();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth(); //  Cambiar signIn por login

  if (!permission) {
    return (
      <View className="flex-1 justify-center items-center bg-black">
        <ActivityIndicator color="#fff" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 justify-center items-center bg-white px-6">
        <Text className="text-center text-gray-700 mb-4">
          Necesitamos permiso de cámara para el reconocimiento facial.
        </Text>
        <Pressable className="rounded-2xl bg-blue-600 px-6 py-3" onPress={requestPermission}>
          <Text className="text-white font-semibold">Dar permiso</Text>
        </Pressable>
      </View>
    );
  }

  const handleCapture = async () => {
    if (!cameraRef.current) return;
    try {
      setLoading(true);
      const photo = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.5 });
      const base64Image = `data:image/jpeg;base64,${photo.base64}`;

      if (mode === "login") {
        const res = await loginUserFacial(correo, base64Image);
        if (!res.success) {
          return Alert.alert("No reconocido", res.message || "Intenta de nuevo");
        }
        // Usar login en lugar de signIn
        await login(correo); // Esto guarda la sesión
        router.replace("/products");
      } else {
        // mode === "register": asocia el rostro capturado al usuario actual
        Alert.alert("Info", "Para registrar tu rostro, usa la pantalla de registro facial");
        router.back();
      }
    } catch (err) {
      Alert.alert("Error", err.message || "Error al procesar la imagen");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-black">
      <CameraView ref={cameraRef} style={{ flex: 1 }} facing="front" />
      <View className="absolute bottom-0 left-0 right-0 p-6 items-center">
        <Text className="text-white text-center mb-4">
          {mode === "login" ? "Mira a la cámara para iniciar sesión" : "Mira a la cámara para registrar tu rostro"}
        </Text>
        <Pressable
          className="w-20 h-20 rounded-full bg-white items-center justify-center"
          onPress={handleCapture}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#000" /> : <View className="w-16 h-16 rounded-full border-4 border-blue-600" />}
        </Pressable>
        <Pressable className="mt-4" onPress={() => router.back()}>
          <Text className="text-white">Cancelar</Text>
        </Pressable>
      </View>
    </View>
  );
}