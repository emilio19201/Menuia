// src/app/camera.jsx
import { useRef, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { View, Text, Pressable, Alert, ActivityIndicator } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { loginUserFacial } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function Camera() {
  const { mode, correo } = useLocalSearchParams();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  console.log('📸 Camera screen - Correo recibido:', correo);
  console.log('📸 Camera screen - Mode:', mode);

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
    console.log('📸 1. Iniciando captura');
    console.log('📸 2. Correo:', correo);
    
    if (!correo || correo === 'undefined') {
      Alert.alert('Error', 'No se recibió el correo');
      return;
    }

    if (!cameraRef.current) {
      Alert.alert('Error', 'Cámara no disponible');
      return;
    }
    
    try {
      setLoading(true);
      console.log('📸 3. Tomando foto...');
      
      const photo = await cameraRef.current.takePictureAsync({ 
        base64: true, 
        quality: 0.5 
      });
      console.log('📸 4. Foto tomada, tamaño:', photo.base64?.length || 0);
      
      if (!photo.base64) {
        throw new Error('No se pudo obtener la imagen');
      }
      
      const base64Image = `data:image/jpeg;base64,${photo.base64}`;
      console.log('📸 5. Imagen codificada, longitud:', base64Image.length);
      
      console.log('📸 6. Enviando al backend...');
      const res = await loginUserFacial(correo, base64Image);
      console.log('📸 7. Respuesta del backend:', res);
      
      if (!res || !res.success) {
        console.log('❌ 8. No reconocido:', res?.message || 'Error desconocido');
        return Alert.alert("No reconocido", res?.message || "Rostro no reconocido, intenta de nuevo");
      }
      
      console.log('✅ 9. Login exitoso!');
      await login(correo);
      router.replace("/products");
      
    } catch (err) {
      console.error('❌ Error completo:', err);
      Alert.alert("Error", err.message || "Error al procesar la imagen");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-black">
      <CameraView 
        ref={cameraRef} 
        style={{ flex: 1 }} 
        facing="front"
      />
      <View className="absolute bottom-0 left-0 right-0 p-6 items-center">
        <Text className="text-white text-center mb-4">
          {mode === "login" 
            ? `Mira a la cámara para iniciar sesión (${correo})` 
            : "Mira a la cámara para registrar tu rostro"
          }
        </Text>
        <Pressable
          className="w-20 h-20 rounded-full bg-white items-center justify-center"
          onPress={handleCapture}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#000" size="large" />
          ) : (
            <View className="w-16 h-16 rounded-full border-4 border-blue-600" />
          )}
        </Pressable>
        <Pressable className="mt-4" onPress={() => router.back()}>
          <Text className="text-white">Cancelar</Text>
        </Pressable>
      </View>
    </View>
  );
}