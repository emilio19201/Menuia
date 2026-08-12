import "../../global.css";
import { Stack } from "expo-router";
import { AuthProvider } from "../../context/AuthContext";
import { CartProvider } from "../../context/CartContext";

export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <Stack>
          <Stack.Screen name="index" options={{ title: "Cafetería IA" }} />
          <Stack.Screen name="login" options={{ title: "Iniciar Sesión" }} />
          <Stack.Screen name="registro" options={{ title: "Crear Cuenta" }} />
          <Stack.Screen name="products" options={{ title: "Productos" }} />
          <Stack.Screen name="profile" options={{ title: "Mi Perfil" }} />
          <Stack.Screen name="cart" options={{ title: "Carrito" }} />
          <Stack.Screen name="checkout" options={{ title: "Finalizar Compra" }} />
          <Stack.Screen name="orders" options={{ title: "Mis Órdenes" }} />
          <Stack.Screen name="order-detail" options={{ title: "Detalle de Orden" }} />
          <Stack.Screen name="camera" options={{ title: "Reconocimiento Facial", presentation: "fullScreenModal" }} />
          <Stack.Screen name="register-face" options={{ title: "Registrar Rostro", presentation: "fullScreenModal" }} />
        </Stack>
      </CartProvider>
    </AuthProvider>
  );
}
