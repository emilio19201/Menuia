// src/app/orders.jsx
import { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  Pressable, 
  Alert, 
  RefreshControl,
  ActivityIndicator,
  StyleSheet
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext.js';
import { getUserOrders } from '../../services/api';
import { Ionicons } from '@expo/vector-icons';

// ✅ Sombra movida a StyleSheet (evita el bug de NativeWind shadow-* + Expo Router
// "Couldn't find a navigation context")
const styles = StyleSheet.create({
  cardShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
});

export default function Orders() {
  const router = useRouter(); // ✅ Faltaba esta línea, por eso "router" no existía
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (user?.id) {
      loadOrders();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await getUserOrders(user.id);
      setOrders(data || []);
    } catch (error) {
      console.error('Error loading orders:', error);
      Alert.alert('Error', 'No se pudieron cargar las órdenes');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  const renderOrder = ({ item }) => (
    <Pressable
      className="bg-white rounded-xl p-4 mb-3 border border-gray-100"
      style={styles.cardShadow}
      onPress={() => router.push(`/order-detail?id=${item.id}`)}
    >
      <View className="flex-row justify-between items-center">
        <Text className="text-lg font-bold text-gray-900">#{item.id}</Text>
        <Text className="text-sm text-gray-500">
          {new Date(item.fecha).toLocaleDateString()}
        </Text>
      </View>
      <View className="flex-row justify-between items-center mt-2">
        <Text className="text-gray-600">Total</Text>
        <Text className="text-lg font-bold text-blue-600">
          ${item.total?.toFixed(2) || '0.00'}
        </Text>
      </View>
      <View className="mt-2">
        <Text className={`text-sm font-semibold ${
          item.estado === 'Entregada' ? 'text-green-600' : 'text-yellow-600'
        }`}>
          {item.estado || 'Pendiente'}
        </Text>
      </View>
    </Pressable>
  );

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="mt-4 text-gray-600">Cargando órdenes...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50 px-6">
        <Ionicons name="log-in-outline" size={64} color="#D1D5DB" />
        <Text className="text-xl font-bold text-gray-900 mt-4">
          Inicia sesión
        </Text>
        <Text className="text-gray-500 text-center mt-2">
          Necesitas iniciar sesión para ver tus órdenes
        </Text>
        <Pressable
          className="mt-6 bg-blue-600 rounded-xl px-8 py-4"
          onPress={() => router.push('/login')}
        >
          <Text className="text-white font-semibold">Iniciar sesión</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <View className="bg-white px-4 py-4 border-b border-gray-200">
        <Text className="text-2xl font-bold text-gray-900">Mis órdenes</Text>
        <Text className="text-gray-500 text-sm">
          {orders.length} órden{orders.length !== 1 ? 'es' : ''}
        </Text>
      </View>

      {orders.length === 0 ? (
        <View className="flex-1 justify-center items-center px-6">
          <Ionicons name="receipt-outline" size={80} color="#D1D5DB" />
          <Text className="text-xl font-bold text-gray-900 mt-4">
            Sin órdenes
          </Text>
          <Text className="text-gray-500 text-center mt-2">
            Aún no has realizado ninguna compra
          </Text>
          <Pressable
            className="mt-6 bg-blue-600 rounded-xl px-8 py-4"
            onPress={() => router.push('/products')}
          >
            <Text className="text-white font-semibold">Ver productos</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrder}
          keyExtractor={(item) => String(item.id)}
          contentContainerClassName="p-4"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}
    </View>
  );
}
