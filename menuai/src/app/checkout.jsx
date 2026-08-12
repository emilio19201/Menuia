import { useState } from "react";
import { router } from "expo-router";
import { View, Text, Pressable, Alert, ActivityIndicator } from "react-native";
import { useCart } from "../../context/CartContext.js";
import { useAuth } from "../../context/AuthContext.js";
import { createOrder } from "../../services/api";

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    try {
      setLoading(true);
      const detalles = items.map((i) => ({
        producto_id: i.producto.id,
        cantidad: i.cantidad,
        precio_unitario: i.producto.precio,
      }));
      await createOrder({ usuario_id: user.id, detalles, total });
      clearCart();
      Alert.alert("¡Listo!", "Tu orden fue creada con éxito.", [
        { text: "Ver mis órdenes", onPress: () => router.replace("/orders") },
      ]);
    } catch (err) {
  const msg = typeof err.message === 'string' 
    ? err.message 
    : JSON.stringify(err.message);
  Alert.alert("Error", msg);
}
  };

  return (
    <View className="flex-1 bg-white px-6 pt-8">
      <Text className="text-2xl font-bold text-gray-900 mb-6">Confirmar compra</Text>

      {items.map((i) => (
        <View key={i.producto.id} className="flex-row justify-between mb-2">
          <Text className="text-gray-700">{i.cantidad}x {i.producto.nombre}</Text>
          <Text className="text-gray-900 font-semibold">${(i.producto.precio * i.cantidad).toFixed(2)}</Text>
        </View>
      ))}

      <View className="border-t border-gray-200 mt-4 pt-4 flex-row justify-between">
        <Text className="text-lg font-bold text-gray-900">Total</Text>
        <Text className="text-lg font-bold text-blue-600">${total.toFixed(2)}</Text>
      </View>

      <Pressable className="mt-8 rounded-2xl bg-green-600 py-4" onPress={handleConfirm} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text className="text-center font-semibold text-white">Confirmar orden</Text>}
      </Pressable>

      <Pressable className="mt-4" onPress={() => router.back()}>
        <Text className="text-center text-gray-500">Regresar al carrito</Text>
      </Pressable>
    </View>
  );
}
