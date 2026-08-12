# ☕ Cafetería IA

Aplicación móvil de cafetería con reconocimiento facial usando React Native (Expo) y FastAPI.

## 🚀 Características

- ✅ **Autenticación** — Login con correo y reconocimiento facial
- ✅ **Registro facial** — Captura de fotos para entrenar DeepFace
- ✅ **Catálogo de productos** — Visualización con búsqueda y filtros
- ✅ **Carrito de compras** — Agregar, modificar cantidades y eliminar productos
- ✅ **Gestión de órdenes** — Historial de compras y seguimiento de estados
- ✅ **Perfil de usuario** — Datos personales y registro facial
- ✅ **Reconocimiento facial** — Login con DeepFace y cámara en tiempo real
- ✅ **Diseño moderno** — UI con TailwindCSS (NativeWind)

## 🛠️ Tecnologías

### Frontend
- **Expo** — 54.0.36
- **Expo Router** — 6.0.24 (navegación basada en archivos)
- **React** — 19.1.0
- **React Native** — 0.81.5
- **NativeWind** — 4.2.6 (TailwindCSS para React Native)
- **Expo Camera** — 17.0.10
- **AsyncStorage** — persistencia local del carrito y sesión

### Backend
- **FastAPI** — API REST
- **SQLAlchemy** — ORM (SQLite)
- **DeepFace** — reconocimiento facial
- **TensorFlow** — modelos de Deep Learning
- **OpenCV** — procesamiento de imágenes

## 📱 Estructura del proyecto

```
menuai/
├── src/
│   ├── app/
│   │   ├── _layout.jsx        # Stack de navegación principal
│   │   ├── index.jsx          # Pantalla de inicio
│   │   ├── login.jsx          # Login
│   │   ├── registro.jsx       # Registro de usuario
│   │   ├── products.jsx       # Catálogo de productos
│   │   ├── cart.jsx           # Carrito de compras
│   │   ├── checkout.jsx       # Finalizar compra
│   │   ├── orders.jsx         # Historial de órdenes
│   │   ├── order-detail.jsx   # Detalle de orden
│   │   ├── profile.jsx        # Perfil de usuario
│   │   ├── camera.jsx         # Cámara facial
│   │   └── register-face.jsx  # Registro facial
│   ├── context/
│   │   ├── AuthContext.js     # Autenticación
│   │   └── CartContext.jsx    # Carrito
│   └── services/
│       └── api.jsx            # Conexión con backend
├── global.css                 # Estilos globales
├── tailwind.config.js
├── babel.config.js
├── metro.config.js
└── package.json
```

## 📦 Instalación

### 1. Clonar el repositorio

```bash
git clone <tu-repo>
cd Cafeteria_ia
```

### 2. Backend

```bash
cd cafeteria-Backend
python3.11 -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 3. Frontend

```bash
cd menuai
npm install
npx expo start -c
```

## 🔧 Configuración

### Variables de entorno

Crea un archivo `.env` en `menuai/`:

```env
EXPO_PUBLIC_API_URL=http://192.168.0.3:8000  # Cambia por tu IP
```

### IP del backend

El frontend detecta automáticamente la IP de tu Mac. Si falla, configura el fallback en `src/services/api.jsx`:

```javascript
const FALLBACK_IP = '192.168.0.3'; // Cambia por tu IP
```

## 📱 Flujo de la aplicación

### 1. Registro de usuario
```
Abrir app → "Crear cuenta" → Llenar datos → "Registrar rostro"
```
Se capturan fotos moviendo la cabeza y DeepFace entrena el modelo automáticamente.

### 2. Login

**Con correo:**
```
Ingresar correo → "Iniciar sesión"
```

**Con rostro:**
```
Ingresar correo → "Reconocimiento facial" → Colocar rostro en el círculo →
Tomar foto → DeepFace verifica → Login automático
```

### 3. Compras
```
Productos → Agregar al carrito → Carrito → Finalizar compra
```
- Buscar productos por nombre o descripción
- Modificar cantidades en el carrito
- Ver historial de órdenes

## 🎨 Estilos

La app usa **NativeWind** (TailwindCSS para React Native):

```jsx
<View className="flex-1 items-center justify-center bg-white px-6">
  <Text className="text-2xl font-bold text-blue-600">
    Café Americano
  </Text>
</View>
```

> ⚠️ **Cuidado con las clases `shadow-*` y de opacidad (`bg-white/50`, etc.):** en combinación con Expo Router pueden disparar intermitentemente el error `Couldn't find a navigation context` (bug conocido de NativeWind + Expo Router, issue [nativewind#1557](https://github.com/nativewind/nativewind/issues/1557)). En este proyecto las sombras se manejan con `StyleSheet.create()` y se aplican vía `style={}` en vez de `className` para evitarlo.

## 📡 API Endpoints

| Endpoint | Método | Descripción |
|---|---|---|
| `/api/users` | POST | Registrar usuario |
| `/api/login` | POST | Login (correo o facial) |
| `/api/products` | GET | Listar productos |
| `/api/categories` | GET | Listar categorías |
| `/api/orders` | POST | Crear orden |
| `/api/users/{id}/orders` | GET | Órdenes de usuario |
| `/upload-dataset/` | POST | Subir fotos faciales |

## 🐛 Solución de problemas

### Error: `Property 'router' doesn't exist`

Falta invocar el hook `useRouter()` dentro del componente:

```jsx
// ❌ Incorrecto — falta declarar router
import { useRouter } from 'expo-router';

export default function Screen() {
  // sin esta línea, "router" no existe:
  return <Pressable onPress={() => router.push('/products')} />;
}

// ✅ Correcto
import { useRouter } from 'expo-router';

export default function Screen() {
  const router = useRouter();
  return <Pressable onPress={() => router.push('/products')} />;
}
```

### Error: `Couldn't find a navigation context`

Casi siempre es el bug de NativeWind descrito arriba. Evita `shadow-*` y clases de opacidad tipo `bg-color/50` en `className`; usa `StyleSheet.create()` + `style={}` en su lugar.

### Error: `loginWithFace is not a function`

Verifica que `AuthContext.js` exporte la función:

```jsx
const loginWithFace = async (correo, imagenBase64) => {
  // ...
};
```

### Error de conexión con backend

- Verifica que el backend esté corriendo: `curl http://localhost:8000/`
- Revisa la IP configurada en `api.jsx`
- Revisa la configuración de CORS en el backend

## 📦 Dependencias principales

### Frontend
```json
{
  "expo": "~54.0.36",
  "expo-router": "~6.0.24",
  "react": "19.1.0",
  "react-native": "0.81.5",
  "nativewind": "^4.2.6",
  "@expo/vector-icons": "^15.1.1",
  "expo-camera": "~17.0.10"
}
```

### Backend
```
fastapi>=0.110.0
uvicorn[standard]
sqlalchemy>=2.0.0
deepface
tensorflow-macos
tensorflow-metal
opencv-python
pandas
python-multipart
```

## 🚀 Comandos útiles

```bash
# Iniciar backend
cd cafeteria-Backend
source venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Iniciar frontend
cd menuai
npx expo start -c

# Limpiar caché de Metro
npx expo start -c

# Ver logs por túnel (útil si el celular no está en la misma red)
npx expo start --tunnel
```

## 🤝 Contribuciones

Las contribuciones son bienvenidas:

1. Haz fork del proyecto
2. Crea tu rama (`git checkout -b feature/AmazingFeature`)
3. Haz commit de tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT — ver el archivo `LICENSE` para más detalles.

## 🙏 Agradecimientos

- [DeepFace](https://github.com/serengil/deepface) — reconocimiento facial
- [FastAPI](https://fastapi.tiangolo.com/) — API backend
- [Expo](https://expo.dev/) — framework React Native
- [NativeWind](https://www.nativewind.dev/) — estilos con TailwindCSS

---

☕ Cafetería IA — hecho con reconocimiento facial y mucho café.
