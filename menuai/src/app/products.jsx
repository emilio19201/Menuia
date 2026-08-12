import { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Image, Pressable } from 'react-native';
import { router } from 'expo-router';
import { getProducts, getImageUrl } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext.js';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { addToCart, totalItems } = useCart();
  const { isAuthenticated } = useAuth();

  useEffect(() => { loadProducts(); }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      setProducts((await getProducts()) || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderProduct = ({ item }) => (
    <View className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100">
      {item.imagen && (
        <Image source={{ uri: getImageUrl(item.imagen) }} className="w-full h-40 rounded-lg mb-3" resizeMode="cover" />
      )}
      <Text className="text-lg font-bold text-gray-900">{item.nombre}</Text>
      {item.descripcion && <Text className="text-gray-600 text-sm mt-1">{item.descripcion}</Text>}
      <View className="flex-row justify-between items-center mt-3">
        <Text className="text-xl font-bold text-blue-600">${item.precio?.toFixed(2) || '0.00'}</Text>
        <Text className="text-sm text-gray-500">Stock: {item.stock || 0}</Text>
      </View>
      <Pressable
        className="mt-3 rounded-xl bg-green-600 py-2"
        onPress={() => addToCart(item, 1)}
      >
        <Text className="text-center font-semibold text-white">Agregar al carrito</Text>
      </Pressable>
    </View>
  );

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="mt-4 text-gray-600">Cargando productos...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50 p-4">
        <Text className="text-red-600 text-center mb-4">Error: {error}</Text>
        <Pressable className="bg-blue-600 px-6 py-3 rounded-xl" onPress={loadProducts}>
          <Text className="text-white font-semibold">Reintentar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <View className="bg-white px-4 py-3 border-b border-gray-200 flex-row justify-between items-center">
        <View>
          <Text className="text-2xl font-bold text-gray-900">Productos</Text>
          <Text className="text-gray-500 text-sm">Total: {products.length} productos</Text>
        </View>
        <View className="flex-row gap-2">
          <Pressable className="rounded-xl bg-blue-600 px-4 py-2" onPress={() => router.push('/cart')}>
            <Text className="text-white font-semibold">Carrito ({totalItems})</Text>
          </Pressable>
          {isAuthenticated && (
            <Pressable className="rounded-xl border border-gray-300 px-4 py-2" onPress={() => router.push('/profile')}>
              <Text className="text-gray-700 font-semibold">Perfil</Text>
            </Pressable>
          )}
        </View>
      </View>

      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => String(item.id)}
        contentContainerClassName="p-4"
        refreshing={loading}
        onRefresh={loadProducts}
      />
    </View>
  );
}
