import { router } from "expo-router";
import { View, Text, FlatList, Pressable, Image } from "react-native";
import { useCart } from "../../context/CartContext";
import { getImageUrl } from "../../services/api";
import { useAuth } from "../../context/AuthContext.js";

export default function Cart() {
  const { items, removeFromCart, updateQuantity, total } = useCart();
  const { isAuthenticated } = useAuth();

  const renderItem = ({ item }) => (
    <View className="flex-row bg-white rounded-xl p-3 mb-3 border border-gray-100 items-center">
      {item.producto.imagen && (
        <Image source={{ uri: getImageUrl(item.producto.imagen) }} className="w-16 h-16 rounded-lg mr-3" />
      )}
      <View className="flex-1">
        <Text className="font-bold text-gray-900">{item.producto.nombre}</Text>
        <Text className="text-blue-600 font-semibold">${item.producto.precio.toFixed(2)}</Text>
        <View className="flex-row items-center mt-2 gap-3">
          <Pressable
            className="w-8 h-8 rounded-full bg-gray-200 items-center justify-center"
            onPress={() => updateQuantity(item.producto.id, item.cantidad - 1)}
          >
            <Text className="text-lg font-bold">-</Text>
          </Pressable>
          <Text className="font-semibold">{item.cantidad}</Text>
          <Pressable
            className="w-8 h-8 rounded-full bg-gray-200 items-center justify-center"
            onPress={() => updateQuantity(item.producto.id, item.cantidad + 1)}
          >
            <Text className="text-lg font-bold">+</Text>
          </Pressable>
        </View>
      </View>
      <Pressable onPress={() => removeFromCart(item.producto.id)}>
        <Text className="text-red-600 font-semibold">Quitar</Text>
      </Pressable>
    </View>
  );

  if (items.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 px-6">
        <Text className="text-lg text-gray-600 mb-4">Tu carrito está vacío</Text>
        <Pressable className="rounded-2xl bg-blue-600 px-6 py-3" onPress={() => router.push("/products")}>
          <Text className="text-white font-semibold">Ver productos</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50 p-4">
      <FlatList data={items} renderItem={renderItem} keyExtractor={(i) => String(i.producto.id)} />

      <View className="bg-white rounded-xl p-4 border border-gray-100">
        <View className="flex-row justify-between mb-3">
          <Text className="text-lg font-bold text-gray-900">Total</Text>
          <Text className="text-lg font-bold text-blue-600">${total.toFixed(2)}</Text>
        </View>
        <Pressable
          className="rounded-2xl bg-green-600 py-4"
          onPress={() => {
            if (!isAuthenticated) return router.push("/login");
            router.push("/checkout");
          }}
        >
          <Text className="text-center font-semibold text-white">
            {isAuthenticated ? "Continuar a pagar" : "Inicia sesión para continuar"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
