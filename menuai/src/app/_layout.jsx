// src/app/_layout.jsx
import "../../global.css";
import { Stack } from "expo-router";
import { AuthProvider } from "../../context/AuthContext";
import { CartProvider } from "../../context/CartContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <Stack
          screenOptions={{
            headerStyle: {
              backgroundColor: '#ffffff',
            },
            headerTintColor: '#111827',
            headerShadowVisible: false,
            headerTitleStyle: {
              fontWeight: '600',
              fontSize: 18,
            },
          }}
        >
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="registro" options={{ headerShown: false }} />
          <Stack.Screen name="products" options={{ title: "Productos" }} />
          <Stack.Screen name="cart" options={{ title: "Carrito" }} />
          <Stack.Screen name="profile" options={{ title: "Perfil" }} />
          <Stack.Screen name="orders" options={{ title: "Mis Órdenes" }} />
          <Stack.Screen name="order-detail" options={{ title: "Detalle de Orden" }} />
          <Stack.Screen name="checkout" options={{ title: "Finalizar Compra", presentation: "modal" }} />
          <Stack.Screen name="camera" options={{ headerShown: false, presentation: "fullScreenModal" }} />
          <Stack.Screen name="register-face" options={{ headerShown: false, presentation: "fullScreenModal" }} />
        </Stack>
      </CartProvider>
    </AuthProvider>
  );
}