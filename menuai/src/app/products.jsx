// src/app/products.jsx
import { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  ActivityIndicator, 
  Image, 
  Pressable,
  TextInput,
  RefreshControl,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { getProducts, getImageUrl } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext.js';
import { Ionicons } from '@expo/vector-icons';

export default function Products() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [error, setError] = useState(null);
  const { addToCart, cartCount } = useCart();
  const { isAuthenticated } = useAuth();

  useEffect(() => { 
    loadProducts(); 
  }, []);

  useEffect(() => {
    filterProducts();
  }, [search, products]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getProducts();
      setProducts(data || []);
      setFilteredProducts(data || []);
    } catch (err) {
      setError(err.message);
      Alert.alert('Error', 'No se pudieron cargar los productos');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filterProducts = () => {
    if (search.trim()) {
      const filtered = products.filter(p => 
        p.nombre.toLowerCase().includes(search.toLowerCase()) ||
        p.descripcion?.toLowerCase().includes(search.toLowerCase())
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadProducts();
  };

  const handleAddToCart = (product) => {
    if (product.stock === 0) {
      Alert.alert('Sin stock', 'Este producto no está disponible');
      return;
    }
    addToCart(product);
  };

  const renderProduct = ({ item }) => (
    <View className="bg-white rounded-xl mb-4 shadow-sm border border-gray-100 overflow-hidden">
      {item.imagen ? (
        <Image 
          source={{ uri: getImageUrl(item.imagen) }} 
          className="w-full h-48" 
          resizeMode="cover" 
        />
      ) : (
        <View className="w-full h-48 bg-gray-100 items-center justify-center">
          <Ionicons name="image-outline" size={48} color="#D1D5DB" />
        </View>
      )}
      
      <View className="p-4">
        <View className="flex-row justify-between items-start">
          <View className="flex-1 mr-2">
            <Text className="text-lg font-bold text-gray-900" numberOfLines={1}>
              {item.nombre}
            </Text>
            {item.categoria && (
              <Text className="text-xs text-gray-400 mt-1">
                📂 {item.categoria.nombre}
              </Text>
            )}
          </View>
          <View className={`px-3 py-1 rounded-full ${item.stock > 0 ? 'bg-green-100' : 'bg-red-100'}`}>
            <Text className={`text-xs font-semibold ${item.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {item.stock > 0 ? `Stock: ${item.stock}` : 'Agotado'}
            </Text>
          </View>
        </View>

        {item.descripcion && (
          <Text className="text-gray-600 text-sm mt-2" numberOfLines={2}>
            {item.descripcion}
          </Text>
        )}

        <View className="flex-row justify-between items-center mt-3 pt-3 border-t border-gray-100">
          <Text className="text-2xl font-bold text-blue-600">
            ${item.precio?.toFixed(2) || '0.00'}
          </Text>
          <Pressable
            className={`rounded-xl px-6 py-3 flex-row items-center ${
              item.stock > 0 ? 'bg-blue-600' : 'bg-gray-300'
            }`}
            onPress={() => handleAddToCart(item)}
            disabled={item.stock === 0}
          >
            <Ionicons name="add-circle-outline" size={20} color="white" />
            <Text className="text-white font-semibold ml-1">
              Agregar
            </Text>
          </Pressable>
        </View>
      </View>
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
        <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
        <Text className="text-red-600 text-center mt-4 font-semibold">Error: {error}</Text>
        <Pressable 
          className="mt-6 bg-blue-600 px-8 py-4 rounded-xl flex-row items-center"
          onPress={loadProducts}
        >
          <Ionicons name="refresh-outline" size={20} color="white" />
          <Text className="text-white font-semibold ml-2">Reintentar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <View className="bg-white px-4 py-4 border-b border-gray-200">
        <View className="flex-row justify-between items-center">
          <View>
            <Text className="text-2xl font-bold text-gray-900">Productos</Text>
            <Text className="text-gray-500 text-sm">
              {filteredProducts.length} producto{filteredProducts.length !== 1 ? 's' : ''}
            </Text>
          </View>
          <View className="flex-row gap-2">
            <Pressable 
              className="relative rounded-xl bg-blue-600 px-4 py-2 flex-row items-center shadow-sm shadow-blue-200"
              onPress={() => router.push('/cart')}
            >
              <Ionicons name="cart-outline" size={20} color="white" />
              {cartCount > 0 && (
                <View className="absolute -top-1 -right-1 bg-red-500 rounded-full w-5 h-5 items-center justify-center">
                  <Text className="text-white text-xs font-bold">
                    {cartCount > 9 ? '9+' : cartCount}
                  </Text>
                </View>
              )}
            </Pressable>
            
            {isAuthenticated ? (
              <Pressable 
                className="rounded-xl border border-gray-200 px-4 py-2"
                onPress={() => router.push('/profile')}
              >
                <Ionicons name="person-outline" size={20} color="#6B7280" />
              </Pressable>
            ) : (
              <Pressable 
                className="rounded-xl border border-blue-600 px-4 py-2"
                onPress={() => router.push('/login')}
              >
                <Text className="text-blue-600 font-semibold text-sm">Login</Text>
              </Pressable>
            )}
          </View>
        </View>

        <View className="flex-row items-center bg-gray-100 rounded-xl px-4 mt-3">
          <Ionicons name="search-outline" size={20} color="#6B7280" />
          <TextInput
            className="flex-1 py-3 px-3 text-base text-gray-900"
            placeholder="Buscar productos..."
            placeholderTextColor="#9CA3AF"
            value={search}
            onChangeText={setSearch}
          />
          {search && (
            <Pressable onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={20} color="#6B7280" />
            </Pressable>
          )}
        </View>
      </View>

      <FlatList
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => String(item.id)}
        contentContainerClassName="p-4"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={() => (
          <View className="flex-1 items-center justify-center py-12">
            <Ionicons name="search-outline" size={64} color="#D1D5DB" />
            <Text className="text-gray-400 text-lg mt-4 font-semibold">
              No se encontraron productos
            </Text>
            <Text className="text-gray-400 text-sm mt-1">
              Prueba con otra búsqueda
            </Text>
          </View>
        )}
      />
    </View>
  );
}