// src/context/CartContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [cartCount, setCartCount] = useState(0);

  // Cargar carrito al iniciar
  useEffect(() => {
    loadCart();
  }, []);

  // Calcular totales cada vez que cambia el carrito
  useEffect(() => {
    calculateTotals();
    saveCart();
  }, [cart]);

  // ============ CARGAR CARRITO ============
  const loadCart = async () => {
    try {
      const storedCart = await AsyncStorage.getItem('cart');
      if (storedCart) {
        setCart(JSON.parse(storedCart));
      }
    } catch (error) {
      console.error('Error loading cart:', error);
    }
  };

  // ============ GUARDAR CARRITO ============
  const saveCart = async () => {
    try {
      await AsyncStorage.setItem('cart', JSON.stringify(cart));
    } catch (error) {
      console.error('Error saving cart:', error);
    }
  };

  // ============ CALCULAR TOTALES ============
  const calculateTotals = () => {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.precio * item.quantity), 0);
    setCartCount(count);
    setTotal(totalPrice);
  };

  // ============ AGREGAR AL CARRITO ============
  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { 
        id: product.id,
        nombre: product.nombre,
        precio: product.precio,
        imagen: product.imagen,
        stock: product.stock,
        quantity: 1 
      }];
    });
  };

  // ============ ELIMINAR DEL CARRITO ============
  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  // ============ ACTUALIZAR CANTIDAD ============
  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev =>
      prev.map(item =>
        item.id === productId
          ? { ...item, quantity }
          : item
      )
    );
  };

  // ============ VACIAR CARRITO ============
  const clearCart = () => {
    setCart([]);
  };

  // ============ OBTENER ITEMS DEL CARRITO ============
  const getCartItems = () => {
    return cart;
  };

  // ============ VERIFICAR SI PRODUCTO ESTÁ EN CARRITO ============
  const isInCart = (productId) => {
    return cart.some(item => item.id === productId);
  };

  // ============ OBTENER CANTIDAD DE UN PRODUCTO ============
  const getItemQuantity = (productId) => {
    const item = cart.find(item => item.id === productId);
    return item ? item.quantity : 0;
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        total,
        cartCount,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getCartItems,
        isInCart,
        getItemQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// ============ HOOK PARA USAR EL CONTEXTO ============
export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe usarse dentro de un CartProvider');
  }
  return context;
};