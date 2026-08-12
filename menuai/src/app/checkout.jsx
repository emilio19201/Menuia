// src/app/checkout.jsx
import { useState } from 'react';
import { View, Text, Pressable, Alert, ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { createOrder } from '../../services/api';
import { Ionicons } from '@expo/vector-icons';

// ✅ Sombras movidas a StyleSheet (evita el bug de NativeWind shadow-* + Expo Router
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

export default function Checkout() {
  const router = useRouter(); // ✅ Faltaba esta línea, por eso "router" no existía
  const { cart, total, clearCart } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleConfirmOrder = async () => {
    if (!user) {
      Alert.alert('Inicia sesión', 'Necesitas iniciar sesión para comprar');
      router.push('/login');
      return;
    }

    if (cart.length === 0) {
      Alert.alert('Carrito vacío', 'Agrega productos al carrito');
      return;
    }

    setLoading(true);
    try {
      const orderData = {
        usuario_id: user.id,
        detalles: cart.map(item => ({
          producto_id: item.id,
          cantidad: item.quantity,
          precio: item.precio
        }))
      };

      const response = await createOrder(orderData);
      
      Alert.alert(
        '¡Pedido creado! 🎉',
        `Tu orden #${response.id} ha sido creada exitosamente.`,
        [
          { 
            text: 'Ver mis órdenes', 
            onPress: () => {
              clearCart();
              router.push('/orders');
            }
          },
          { 
            text: 'Seguir comprando', 
            onPress: () => {
              clearCart();
              router.push('/products');
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error creating order:', error);
      Alert.alert('Error', error.message || 'No se pudo crear la orden');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="flex-1 p-4">
        {/* Resumen del carrito */}
        <View className="bg-white rounded-xl p-4 mb-4" style={styles.cardShadow}>
          <Text className="text-lg font-bold text-gray-900 mb-3">
            Resumen del pedido
          </Text>
          {cart.map((item) => (
            <View key={item.id} className="flex-row justify-between items-center py-2 border-b border-gray-100">
              <View className="flex-1">
                <Text className="text-gray-900">{item.nombre}</Text>
                <Text className="text-sm text-gray-500">x{item.quantity}</Text>
              </View>
              <Text className="text-gray-900 font-semibold">
                ${(item.precio * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}
          <View className="flex-row justify-between items-center mt-3 pt-3 border-t-2 border-gray-200">
            <Text className="text-xl font-bold text-gray-900">Total</Text>
            <Text className="text-2xl font-bold text-blue-600">
              ${total.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Información de usuario */}
        <View className="bg-white rounded-xl p-4 mb-4" style={styles.cardShadow}>
          <View className="flex-row items-center mb-2">
            <Ionicons name="person-circle-outline" size={24} color="#2563EB" />
            <Text className="text-gray-700 ml-2 font-semibold">
              {user?.nombre || 'Usuario'}
            </Text>
          </View>
          <View className="flex-row items-center">
            <Ionicons name="mail-outline" size={20} color="#6B7280" />
            <Text className="text-gray-500 ml-2 text-sm">
              {user?.correo || 'correo@ejemplo.com'}
            </Text>
          </View>
        </View>

        {/* Botones */}
        <View className="gap-3 mb-8">
          <Pressable
            className={`rounded-xl py-4 ${loading ? 'bg-blue-400' : 'bg-blue-600'}`}
            onPress={handleConfirmOrder}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-center text-white font-semibold text-lg">
                Confirmar pedido
              </Text>
            )}
          </Pressable>

          <Pressable
            className="rounded-xl border border-gray-300 py-4"
            onPress={() => router.back()}
          >
            <Text className="text-center text-gray-600 font-semibold">
              Volver al carrito
            </Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}
