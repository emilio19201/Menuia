# Cafeteria Backend

API REST construida con FastAPI + SQLAlchemy para gestionar usuarios, categorías, productos, pedidos y archivos de imágenes.

## Requisitos

- Python 3.11 o superior
- Virtualenv o venv

## Clonar e instalar

```bash
cd cafeteria-Backend
python -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
```

## Variables de entorno

Crea un archivo `.env` con lo necesario para tu base de datos y configuración local. Ejemplo:

```env
DATABASE_URL=sqlite:///./cafeteria.db
```

## Ejecutar el servidor

Usando el entorno virtual del proyecto:

```bash
source venv/bin/activate
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## Documentación automática

Cuando el servidor está levantado, puedes consultar:

- Swagger UI: `http://localhost:8000/docs`
- Redoc: `http://localhost:8000/redoc`

## Estructura principal

```text
cafeteria-Backend/
├── app/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── crud.py
│   └── routes/
├── requirements.txt
└── README.md
```

## Endpoints principales

- `GET /api/categories`
- `POST /api/categories`
- `GET /api/products`
- `POST /api/products`
- `GET /api/orders`
- `POST /api/orders`
- `GET /api/users`
- `POST /api/users`

## Frontend (Expo)

El frontend está en la carpeta `menu_cafeteria_9A` y se ejecuta con Expo.

### Instalar dependencias

```bash
cd ../menu_cafeteria_9A
npm install
```

### Ejecutar el frontend

```bash
npm start
```

O:

```bash
npx expo start
```

### Conectar con el backend

Asegúrate de que el backend esté corriendo en `http://127.0.0.1:8000` y usa esa URL desde el frontend para las peticiones a la API.

## Notas

- La app usa SQLite por defecto.
- Se recomienda activar el `venv` antes de instalar dependencias y ejecutar el proyecto.
- Para subidas de imágenes, asegúrate de que el directorio `uploads/faces` exista.
