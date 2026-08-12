import { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { View, Text, ActivityIndicator, FlatList } from "react-native";
import { getOrder } from "../../services/api";

export default function OrderDetail() {
  const { id } = useLocalSearchParams();
  const [orden, setOrden] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        setOrden(await getOrder(id));
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!orden) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <Text className="text-gray-600">No se encontró la orden</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50 p-4">
      <View className="bg-white rounded-xl p-4 mb-4 border border-gray-100">
        <Text className="text-xl font-bold text-gray-900">Orden #{orden.id}</Text>
        <Text className="text-gray-500">{orden.estado || "Pendiente"}</Text>
        {orden.fecha && <Text className="text-gray-400 text-xs mt-1">{orden.fecha}</Text>}
      </View>

      <FlatList
        data={orden.detalles || []}
        keyExtractor={(item, idx) => String(item.id ?? idx)}
        renderItem={({ item }) => (
          <View className="flex-row justify-between bg-white rounded-xl p-3 mb-2 border border-gray-100">
            <Text className="text-gray-900">
              {item.cantidad}x {item.producto?.nombre || `Producto #${item.producto_id}`}
            </Text>
            <Text className="text-gray-900 font-semibold">
              ${(item.precio_unitario * item.cantidad).toFixed(2)}
            </Text>
          </View>
        )}
        ListFooterComponent={
          <View className="flex-row justify-between mt-2 pt-3 border-t border-gray-200">
            <Text className="text-lg font-bold text-gray-900">Total</Text>
            <Text className="text-lg font-bold text-blue-600">${orden.total?.toFixed(2)}</Text>
          </View>
        }
      />
    </View>
  );
}
