"""
Script para poblar la base de datos de Cafetería IA con datos de ejemplo.

Uso:
    1. Asegúrate de que el backend esté corriendo (uvicorn ... --port 8000)
    2. En otra terminal, con el venv activado:
       pip install requests --break-system-packages   (si no lo tienes)
       python3 seed_data.py
"""

import requests

API_URL = "http://localhost:8000"

CATEGORIAS = [
    "Bebidas Calientes",
    "Bebidas Frías",
    "Panadería",
    "Snacks",
    "Postres",
]

# (nombre, descripcion, precio, stock, categoria)
PRODUCTOS = [
    ("Espresso", "Shot de café puro, intenso y aromático", 28.0, 50, "Bebidas Calientes"),
    ("Americano", "Espresso con agua caliente, suave y equilibrado", 32.0, 50, "Bebidas Calientes"),
    ("Cappuccino", "Espresso con leche vaporizada y espuma cremosa", 42.0, 40, "Bebidas Calientes"),
    ("Latte Vainilla", "Café con leche y un toque dulce de vainilla", 45.0, 40, "Bebidas Calientes"),
    ("Chocolate Caliente", "Chocolate cremoso con leche entera", 40.0, 30, "Bebidas Calientes"),
    ("Té Chai Latte", "Té especiado con leche vaporizada", 42.0, 25, "Bebidas Calientes"),

    ("Frappé de Café", "Café frío batido con hielo y crema", 48.0, 35, "Bebidas Frías"),
    ("Cold Brew", "Café de extracción en frío, suave y menos ácido", 45.0, 30, "Bebidas Frías"),
    ("Limonada Menta", "Limonada natural con hojas de menta fresca", 35.0, 40, "Bebidas Frías"),
    ("Té Helado Durazno", "Té negro helado con sabor a durazno", 33.0, 35, "Bebidas Frías"),
    ("Frappé Moka", "Café, chocolate y crema batida", 50.0, 30, "Bebidas Frías"),

    ("Croissant", "Croissant de mantequilla recién horneado", 30.0, 25, "Panadería"),
    ("Pan de Chocolate", "Pan hojaldrado relleno de chocolate", 32.0, 25, "Panadería"),
    ("Bagel Integral", "Bagel de trigo integral con queso crema", 38.0, 20, "Panadería"),
    ("Muffin de Arándano", "Muffin esponjoso con arándanos frescos", 35.0, 20, "Panadería"),
    ("Concha", "Pan dulce tradicional mexicano", 22.0, 30, "Panadería"),

    ("Papas Fritas", "Porción de papas a la francesa con sal", 45.0, 30, "Snacks"),
    ("Sándwich Club", "Pan tostado, pollo, tocino, lechuga y jitomate", 65.0, 20, "Snacks"),
    ("Nachos con Queso", "Totopos crujientes bañados en queso", 55.0, 25, "Snacks"),
    ("Ensalada César", "Lechuga, pollo, crutones y aderezo césar", 60.0, 15, "Snacks"),

    ("Pastel de Chocolate", "Rebanada de pastel húmedo de chocolate", 48.0, 15, "Postres"),
    ("Cheesecake", "Cheesecake cremoso con base de galleta", 52.0, 15, "Postres"),
    ("Brownie", "Brownie de chocolate con nuez", 38.0, 20, "Postres"),
    ("Flan Napolitano", "Flan casero con caramelo", 35.0, 15, "Postres"),
]


def crear_categorias():
    ids = {}
    for nombre in CATEGORIAS:
        res = requests.post(f"{API_URL}/api/categories", json={"nombre": nombre})
        if res.status_code == 200:
            data = res.json()
            ids[nombre] = data["id"]
            print(f"✅ Categoría creada: {nombre} (id={data['id']})")
        else:
            print(f"⚠️  No se pudo crear '{nombre}': {res.status_code} {res.text}")
    return ids


def crear_productos(categoria_ids):
    creados = 0
    for nombre, descripcion, precio, stock, categoria_nombre in PRODUCTOS:
        categoria_id = categoria_ids.get(categoria_nombre)
        if not categoria_id:
            print(f"⚠️  Saltando '{nombre}': no se encontró la categoría '{categoria_nombre}'")
            continue

        # /api/products espera form-data, no JSON
        form_data = {
            "nombre": nombre,
            "descripcion": descripcion,
            "precio": str(precio),
            "stock": str(stock),
            "categoria_id": str(categoria_id),
            "activo": "true",
        }
        res = requests.post(f"{API_URL}/api/products", data=form_data)
        if res.status_code == 200:
            creados += 1
            print(f"✅ Producto creado: {nombre}")
        else:
            print(f"⚠️  No se pudo crear '{nombre}': {res.status_code} {res.text}")

    print(f"\n🎉 Listo. {creados}/{len(PRODUCTOS)} productos creados.")


if __name__ == "__main__":
    print("Poblando base de datos...\n")
    print("--- Categorías ---")
    categoria_ids = crear_categorias()
    print("\n--- Productos ---")
    crear_productos(categoria_ids)