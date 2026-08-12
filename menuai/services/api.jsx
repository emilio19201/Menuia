import Constants from 'expo-constants';

// Detecta automáticamente la IP de tu Mac usando la misma conexión
// que usa Expo Go — así no hay que actualizarla a mano cada vez.
const debuggerHost =
  Constants.expoConfig?.hostUri ||
  Constants.expoGoConfig?.debuggerHost;
const detectedIP = debuggerHost ? debuggerHost.split(':')[0] : null;

// Solo se usa si por alguna razón no se detecta la IP automáticamente.
const FALLBACK_IP = '192.168.0.3';

const API_URL = `http://${detectedIP || FALLBACK_IP}:8000`;

export const getImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${API_URL}/${path}`;
};

const fetchApi = async (endpoint, options = {}) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || `Error ${response.status}`);
  }
  return response.json();
};

// ============ AUTENTICACIÓN ============
// POST /api/login — el backend acepta { correo } para login simple,
// o { correo, imagen } (base64) para verificar con reconocimiento facial.
export const loginUser = (correo) =>
  fetchApi('/api/login', { method: 'POST', body: JSON.stringify({ correo }) });

export const loginUserFacial = (correo, imagenBase64) =>
  fetchApi('/api/login', { method: 'POST', body: JSON.stringify({ correo, imagen: imagenBase64 }) });

// POST /api/users — el backend espera form-data (Form fields), NO JSON.
export const registerUser = ({ nombre, correo, rol = 'cliente' }) => {
  const formData = new FormData();
  formData.append('nombre', nombre);
  formData.append('correo', correo);
  formData.append('rol', rol);
  return fetch(`${API_URL}/api/users`, { method: 'POST', body: formData }).then(async (res) => {
    if (!res.ok) {
      const error = await res.json().catch(() => ({}));
      throw new Error(error.detail || `Error ${res.status}`);
    }
    return res.json();
  });
};

// POST /upload-dataset/ — sube las fotos del rostro para entrenar DeepFace.
// photos: array de URIs locales (file://...) tomadas con la cámara.
export const uploadFaceDataset = async (userName, photos) => {
  const formData = new FormData();
  formData.append('user_name', userName);
  photos.forEach((uri, index) => {
    formData.append('files', {
      uri,
      name: `foto_${index + 1}.jpg`,
      type: 'image/jpeg',
    });
  });
  const res = await fetch(`${API_URL}/upload-dataset/`, { method: 'POST', body: formData });
  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.detail || `Error ${res.status}`);
  }
  return res.json();
};

export const getUser = (userId) => fetchApi(`/api/users/${userId}`);

// ============ PRODUCTOS ============
export const getProducts = () => fetchApi('/api/products');
export const getProductsByCategory = (categoryId) =>
  fetchApi(`/api/products/category/${categoryId}`);

// ============ CATEGORIAS ============
export const getCategories = () => fetchApi('/api/categories');

// ============ ORDENES ============
export const getOrders = () => fetchApi('/api/orders');
export const getOrder = (id) => fetchApi(`/api/orders/${id}`);
export const getUserOrders = (userId) => fetchApi(`/api/users/${userId}/orders`);
// data: { usuario_id, detalles: [{ producto_id, cantidad, precio }] }
export const createOrder = (data) =>
  fetchApi('/api/orders', { method: 'POST', body: JSON.stringify(data) });
export const updateOrderStatus = (orderId, estado) =>
  fetchApi(`/api/orders/${orderId}?estado=${encodeURIComponent(estado)}`, { method: 'PUT' });
