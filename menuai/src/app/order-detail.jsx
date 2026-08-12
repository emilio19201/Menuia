// src/app/order-detail.jsx
import { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  ActivityIndicator, 
  Alert,
  Pressable 
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { getOrder } from '../../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function OrderDetail() {
  const { id } = useLocalSearchParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadOrder();
    }
  }, [id]);

  const loadOrder = async () => {
    try {
      setLoading(true);
      const data = await getOrder(id);
      setOrder(data);
    } catch (error) {
      console.error('Error loading order:', error);
      Alert.alert('Error', 'No se pudo cargar el detalle de la orden');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (estado) => {
    switch (estado) {
      case 'Pendiente': return 'bg-yellow-500';
      case 'Preparando': return 'bg-blue-500';
      case 'Lista': return 'bg-green-500';
      case 'Entregada': return 'bg-purple-500';
      case 'Cancelada': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (estado) => {
    switch (estado) {
      case 'Pendiente': return 'time-outline';
      case 'Preparando': return 'cafe-outline';
      case 'Lista': return 'checkmark-circle-outline';
      case 'Entregada': return 'happy-outline';
      case 'Cancelada': return 'close-circle-outline';
      default: return 'help-outline';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Fecha no disponible';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-MX', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="mt-4 text-gray-600">Cargando detalles...</Text>
      </View>
    );
  }

  if (!order) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50 px-6">
        <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
        <Text className="text-xl font-bold text-gray-900 mt-4">
          Orden no encontrada
        </Text>
        <Pressable
          className="mt-6 bg-blue-600 rounded-xl px-8 py-4"
          onPress={() => router.back()}
        >
          <Text className="text-white font-semibold">Volver</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white p-4 border-b border-gray-200">
        <View className="flex-row justify-between items-center">
          <Text className="text-2xl font-bold text-gray-900">
            Orden #{order.id}
          </Text>
          <View className={`px-4 py-2 rounded-full ${getStatusColor(order.estado)}`}>
            <Text className="text-white font-semibold text-sm">
              {order.estado || 'Pendiente'}
            </Text>
          </View>
        </View>
        <Text className="text-gray-500 text-sm mt-1">
          {formatDate(order.fecha)}
        </Text>
      </View>

      {/* Detalles */}
      <View className="p-4">
        <Text className="text-lg font-bold text-gray-900 mb-3">
          Productos
        </Text>
        {order.detalles?.map((detalle, index) => (
          <View 
            key={index} 
            className="bg-white rounded-xl p-4 mb-2 shadow-sm border border-gray-100"
          >
            <View className="flex-row justify-between items-center">
              <View className="flex-1">
                <Text className="text-base font-semibold text-gray-900">
                  {detalle.producto?.nombre || `Producto #${detalle.producto_id}`}
                </Text>
                <Text className="text-gray-500 text-sm">
                  {detalle.cantidad} x ${detalle.precio?.toFixed(2) || '0.00'}
                </Text>
              </View>
              <Text className="text-lg font-bold text-blue-600">
                ${detalle.subtotal?.toFixed(2) || '0.00'}
              </Text>
            </View>
          </View>
        ))}

        {/* Total */}
        <View className="bg-white rounded-xl p-4 mt-4 shadow-sm border border-gray-100">
          <View className="flex-row justify-between items-center">
            <Text className="text-lg font-bold text-gray-900">Total</Text>
            <Text className="text-2xl font-bold text-blue-600">
              ${order.total?.toFixed(2) || '0.00'}
            </Text>
          </View>
        </View>

        {/* Estado actual */}
        <View className="bg-white rounded-xl p-4 mt-4 shadow-sm border border-gray-100">
          <View className="flex-row items-center">
            <Ionicons name={getStatusIcon(order.estado)} size={24} color="#2563EB" />
            <Text className="text-gray-700 ml-3 flex-1">
              {order.estado === 'Pendiente' ? '⏳ Tu orden está siendo preparada' :
               order.estado === 'Preparando' ? '👨‍🍳 Estamos preparando tu pedido' :
               order.estado === 'Lista' ? '✅ Tu orden está lista para recoger' :
               order.estado === 'Entregada' ? '🎉 Orden entregada con éxito' :
               order.estado === 'Cancelada' ? '❌ Orden cancelada' :
               '📦 Estado desconocido'}
            </Text>
          </View>
        </View>

        {/* Botón Volver */}
        <Pressable
          className="mt-6 bg-blue-600 rounded-xl py-4"
          onPress={() => router.back()}
        >
          <Text className="text-center text-white font-semibold">
            Volver a mis órdenes
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}