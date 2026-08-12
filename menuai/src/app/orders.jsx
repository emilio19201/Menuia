import { useEffect, useState } from "react";
import { router } from "expo-router";
import { View, Text, FlatList, ActivityIndicator, Pressable } from "react-native";
import { getUserOrders } from "../../services/api";
import { useAuth } from "../../context/AuthContext.js";

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      setLoading(true);
      setOrders((await getUserOrders(user?.id)) || []);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (orders.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 px-6">
        <Text className="text-lg text-gray-600">Aún no tienes órdenes</Text>
      </View>
    );
  }

  return (
    <FlatList
      className="flex-1 bg-gray-50"
      contentContainerClassName="p-4"
      data={orders}
      keyExtractor={(item) => String(item.id)}
      refreshing={loading}
      onRefresh={load}
      renderItem={({ item }) => (
        <Pressable
          className="bg-white rounded-xl p-4 mb-3 border border-gray-100"
          onPress={() => router.push({ pathname: "/order-detail", params: { id: item.id } })}
        >
          <View className="flex-row justify-between">
            <Text className="font-bold text-gray-900">Orden #{item.id}</Text>
            <Text className="text-blue-600 font-bold">${item.total?.toFixed(2)}</Text>
          </View>
          <Text className="text-gray-500 text-sm mt-1">{item.estado || "Pendiente"}</Text>
          {item.fecha && <Text className="text-gray-400 text-xs mt-1">{item.fecha}</Text>}
        </Pressable>
      )}
    />
  );
}
