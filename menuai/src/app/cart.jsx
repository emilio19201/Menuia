// src/app/cart.jsx
import { useRouter } from "expo-router";
import { 
  View, 
  Text, 
  FlatList, 
  Pressable, 
  Image, 
  Alert,
  StyleSheet
} from "react-native";
import { useCart } from "../../context/CartContext";
import { getImageUrl } from "../../services/api";
import { useAuth } from "../../context/AuthContext.js";
import { Ionicons } from "@expo/vector-icons";

// ✅ Sombras movidas a StyleSheet (evita el bug de NativeWind shadow-* + Expo Router
// "Couldn't find a navigation context" causado por el CSS interop race condition)
const styles = StyleSheet.create({
  cardShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  footerShadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  checkoutButtonShadow: {
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
});

export default function Cart() {
  const router = useRouter();
  const { cart, removeFromCart, updateQuantity, total, clearCart } = useCart();
  const { isAuthenticated, user } = useAuth();

  const handleCheckout = () => {
    if (!isAuthenticated) {
      Alert.alert(
        "Inicia sesión",
        "Necesitas iniciar sesión para realizar tu compra",
        [
          { text: "Cancelar", style: "cancel" },
          { text: "Iniciar sesión", onPress: () => router.push("/login") }
        ]
      );
      return;
    }

    if (cart.length === 0) {
      Alert.alert("Carrito vacío", "Agrega productos antes de continuar");
      return;
    }

    router.push("/checkout");
  };

  const handleClearCart = () => {
    if (cart.length === 0) {
      Alert.alert("Carrito vacío", "No hay productos para eliminar");
      return;
    }
    
    Alert.alert(
      "Vaciar carrito",
      "¿Estás seguro de que quieres eliminar todos los productos?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Vaciar", 
          onPress: () => clearCart(),
          style: "destructive" 
        }
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View 
      className="flex-row bg-white rounded-xl p-4 mb-3 border border-gray-100"
      style={styles.cardShadow}
    >
      {item.imagen ? (
        <Image 
          source={{ uri: getImageUrl(item.imagen) }} 
          className="w-20 h-20 rounded-lg mr-4" 
          resizeMode="cover"
        />
      ) : (
        <View className="w-20 h-20 rounded-lg mr-4 bg-gray-100 items-center justify-center">
          <Ionicons name="image-outline" size={24} color="#9CA3AF" />
        </View>
      )}

      <View className="flex-1">
        <Text className="font-bold text-gray-900 text-base" numberOfLines={1}>
          {item.nombre}
        </Text>
        <Text className="text-blue-600 font-bold text-lg">
          ${item.precio.toFixed(2)}
        </Text>
        
        <View className="flex-row items-center mt-2">
          <Pressable
            className="w-8 h-8 rounded-full bg-gray-200 items-center justify-center active:opacity-70"
            onPress={() => updateQuantity(item.id, item.quantity - 1)}
          >
            <Ionicons name="remove" size={16} color="#374151" />
          </Pressable>
          <Text className="font-semibold text-gray-900 w-8 text-center">
            {item.quantity}
          </Text>
          <Pressable
            className="w-8 h-8 rounded-full bg-gray-200 items-center justify-center active:opacity-70"
            onPress={() => updateQuantity(item.id, item.quantity + 1)}
          >
            <Ionicons name="add" size={16} color="#374151" />
          </Pressable>
        </View>
      </View>

      <Pressable 
        className="justify-center px-2"
        onPress={() => removeFromCart(item.id)}
      >
        <Ionicons name="trash-outline" size={22} color="#EF4444" />
      </Pressable>
    </View>
  );

  if (!cart || cart.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 px-6">
        <View 
          className="bg-white w-full items-center py-12 px-6 rounded-3xl border border-gray-100"
          style={styles.cardShadow}
        >
          <View className="w-24 h-24 bg-gray-100 rounded-full items-center justify-center mb-4">
            <Ionicons name="cart-outline" size={48} color="#9CA3AF" />
          </View>
          <Text className="text-2xl font-bold text-gray-900 mb-2">
            Carrito vacío
          </Text>
          <Text className="text-gray-500 text-center mb-6">
            Aún no has agregado productos a tu carrito
          </Text>
          <Pressable 
            className="rounded-2xl bg-blue-600 px-8 py-4"
            onPress={() => router.push("/products")}
          >
            <View className="flex-row items-center">
              <Ionicons name="arrow-back" size={20} color="white" />
              <Text className="text-white font-semibold ml-2">
                Ver productos
              </Text>
            </View>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <View className="bg-white px-4 py-4 border-b border-gray-200 flex-row justify-between items-center">
        <View>
          <Text className="text-2xl font-bold text-gray-900">Mi Carrito</Text>
          <Text className="text-gray-500 text-sm">
            {cart.length} producto{cart.length !== 1 ? 's' : ''}
          </Text>
        </View>
        <Pressable onPress={handleClearCart}>
          <Text className="text-red-500 font-semibold">Vaciar todo</Text>
        </Pressable>
      </View>

      <FlatList
        data={cart}
        renderItem={renderItem}
        keyExtractor={(item) => String(item.id)}
        contentContainerClassName="p-4"
        showsVerticalScrollIndicator={false}
      />

      <View 
        className="bg-white p-4 border-t border-gray-200"
        style={styles.footerShadow}
      >
        {isAuthenticated && user && (
          <View className="flex-row items-center mb-3 pb-3 border-b border-gray-100">
            <Ionicons name="person-circle" size={24} color="#2563EB" />
            <Text className="text-gray-700 ml-2 font-medium">
              {user.nombre || user.correo}
            </Text>
          </View>
        )}

        <View className="flex-row justify-between items-center mb-4">
          <View>
            <Text className="text-sm text-gray-500">Total</Text>
            <Text className="text-2xl font-bold text-gray-900">
              ${total.toFixed(2)}
            </Text>
          </View>
          <Pressable
            className={`rounded-2xl py-4 px-8 ${isAuthenticated ? 'bg-green-600' : 'bg-gray-400'}`}
            style={isAuthenticated ? styles.checkoutButtonShadow : undefined}
            onPress={handleCheckout}
          >
            <View className="flex-row items-center">
              <Text className="text-center font-semibold text-white">
                {isAuthenticated ? "Finalizar compra" : "Iniciar sesión"}
              </Text>
              <Ionicons 
                name={isAuthenticated ? "arrow-forward" : "log-in"} 
                size={20} 
                color="white" 
                style={{ marginLeft: 8 }}
              />
            </View>
          </Pressable>
        </View>

        {!isAuthenticated && (
          <Text className="text-center text-xs text-gray-400">
            Inicia sesión para completar tu compra
          </Text>
        )}
      </View>
    </View>
  );
}
