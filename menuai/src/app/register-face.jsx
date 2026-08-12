import { useRef, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { View, Text, Pressable, Alert } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { uploadFaceDataset } from "../../services/api";

const TOTAL_FOTOS = 30;
const INTERVALO_MS = 300; // tiempo entre cada foto

export default function RegisterFace() {
  const { correo } = useLocalSearchParams();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);
  const [capturando, setCapturando] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [progreso, setProgreso] = useState(0);

  if (!permission) return <View className="flex-1 bg-black" />;

  if (!permission.granted) {
    return (
      <View className="flex-1 justify-center items-center bg-white px-6">
        <Text className="text-center text-gray-700 mb-4">
          Necesitamos permiso de cámara para registrar tu rostro.
        </Text>
        <Pressable className="rounded-2xl bg-blue-600 px-6 py-3" onPress={requestPermission}>
          <Text className="text-white font-semibold">Dar permiso</Text>
        </Pressable>
      </View>
    );
  }

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const iniciarCaptura = async () => {
    if (!cameraRef.current) return;
    setCapturando(true);
    setProgreso(0);

    const fotos = [];
    try {
      for (let i = 0; i < TOTAL_FOTOS; i++) {
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.6, skipProcessing: true });
        fotos.push(photo.uri);
        setProgreso(i + 1);
        await sleep(INTERVALO_MS);
      }

      setCapturando(false);
      setSubiendo(true);
      await uploadFaceDataset(correo, fotos);

      Alert.alert("¡Listo!", `Se guardaron ${fotos.length} fotos de tu rostro.`, [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err) {
      Alert.alert("Error", err.message);
    } finally {
      setCapturando(false);
      setSubiendo(false);
    }
  };

  return (
    <View className="flex-1 bg-black">
      <CameraView ref={cameraRef} style={{ flex: 1 }} facing="front" />

      <View className="absolute bottom-0 left-0 right-0 p-6 items-center bg-black/40">
        {!capturando && !subiendo && (
          <>
            <Text className="text-white text-center mb-4 text-base">
              Vamos a tomar {TOTAL_FOTOS} fotos de tu rostro para reconocerte después.
              Mueve un poco la cabeza durante la captura (izquierda, derecha, arriba, abajo).
            </Text>
            <Pressable className="w-full rounded-2xl bg-blue-600 py-4" onPress={iniciarCaptura}>
              <Text className="text-center font-semibold text-white">Comenzar captura</Text>
            </Pressable>
          </>
        )}

        {capturando && (
          <>
            <Text className="text-white text-lg font-bold mb-2">
              Capturando... {progreso}/{TOTAL_FOTOS}
            </Text>
            <View className="w-full h-2 bg-white/20 rounded-full overflow-hidden">
              <View
                className="h-2 bg-blue-500"
                style={{ width: `${(progreso / TOTAL_FOTOS) * 100}%` }}
              />
            </View>
            <Text className="text-white/70 text-sm mt-2">Mueve la cabeza suavemente</Text>
          </>
        )}

        {subiendo && <Text className="text-white text-lg font-bold">Subiendo fotos...</Text>}

        {!capturando && !subiendo && (
          <Pressable className="mt-4" onPress={() => router.back()}>
            <Text className="text-white/70">Cancelar</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
