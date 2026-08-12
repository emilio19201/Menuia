from fastapi import FastAPI, File, UploadFile, Depends, HTTPException, status, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from typing import List
import os
import shutil
import base64
import tempfile
import re
from datetime import datetime

from .database import engine, get_db
from . import models, schemas, crud

# Crear tablas
models.Base.metadata.create_all(bind=engine)

# Crear carpetas de almacenamiento masivo y uploads individuales
DATASET_DIR = "uploads/faces_dataset"
os.makedirs("uploads/faces", exist_ok=True)
os.makedirs(DATASET_DIR, exist_ok=True)

app = FastAPI(title="Cafetería API", version="1.0.0")

# CORS para React Native
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Servir archivos estáticos
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


# ============ ENDPOINT DATASET (DEEPFACE) ============
@app.post("/upload-dataset/")
async def upload_dataset(
    user_name: str = Form(...), 
    files: List[UploadFile] = File(...)
):
    clean_user_name = user_name.strip().replace(" ", "_")
    if not clean_user_name:
        raise HTTPException(status_code=400, detail="Nombre de usuario inválido.")
    
    # Crear subcarpeta estructurada para el modelo de DeepFace
    user_folder = os.path.join(DATASET_DIR, clean_user_name)
    os.makedirs(user_folder, exist_ok=True)
    
    saved_count = 0
    try:
        for file in files:
            file_path = os.path.join(user_folder, file.filename)
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            saved_count += 1
            
        return {
            "status": "success",
            "message": f"Dataset creado. {saved_count} imágenes guardadas para {clean_user_name}."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al guardar dataset: {str(e)}")


# ============ USUARIOS ============
@app.post("/api/users", response_model=schemas.UsuarioResponse)
def create_user(
    nombre: str = Form(...),
    correo: str = Form(...),
    rol: str = Form("cliente"),
    imagen: UploadFile = File(None),
    db: Session = Depends(get_db)
):
    if crud.get_usuario_by_correo(db, correo):
        raise HTTPException(status_code=400, detail="El correo ya está registrado")
    
    imagen_path = None
    if imagen:
        ext = imagen.filename.split(".")[-1]
        filename = f"{datetime.now().timestamp()}.{ext}"
        filepath = f"uploads/faces/{filename}"
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(imagen.file, buffer)
        imagen_path = filepath
    
    usuario_data = schemas.UsuarioCreate(nombre=nombre, correo=correo, rol=rol)
    return crud.create_usuario(db, usuario_data, imagen_path)

@app.get("/api/users", response_model=List[schemas.UsuarioResponse])
def get_users(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_usuarios(db, skip, limit)

@app.get("/api/users/{user_id}", response_model=schemas.UsuarioResponse)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = crud.get_usuario(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    return user

@app.post("/api/login", response_model=schemas.LoginResponse)
def login(login_data: schemas.LoginRequest, db: Session = Depends(get_db)):
    
    user = crud.get_usuario_by_correo(db, login_data.correo)
    if not user:
        return schemas.LoginResponse(success=False, message="Usuario no encontrado", usuario=None)

    # Login solo por correo (sin foto) — se mantiene para pruebas rápidas sin cámara.
    if not login_data.imagen:
        return schemas.LoginResponse(success=True, message="Login exitoso", usuario=user)

    # Login con reconocimiento facial
    clean_user_name = login_data.correo.strip().replace(" ", "_")
    user_folder = os.path.join(DATASET_DIR, clean_user_name)

    if not os.path.isdir(user_folder) or not os.listdir(user_folder):
        return schemas.LoginResponse(
            success=False,
            message="Este usuario no tiene rostro registrado todavía.",
            usuario=None,
        )

    try:
        from deepface import DeepFace

        # La imagen puede venir como data URL ("data:image/jpeg;base64,...") o solo base64
        img_data = login_data.imagen
        match = re.match(r"^data:image/\w+;base64,(.+)$", img_data)
        img_bytes = base64.b64decode(match.group(1) if match else img_data)

        with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as tmp:
            tmp.write(img_bytes)
            tmp_path = tmp.name

        try:
            resultados = DeepFace.find(
                img_path=tmp_path,
                db_path=user_folder,
                model_name="Facenet",
                enforce_detection=False,
                silent=True,
            )
            encontrado = len(resultados) > 0 and len(resultados[0]) > 0
        finally:
            os.remove(tmp_path)

        if not encontrado:
            return schemas.LoginResponse(
                success=False, message="Rostro no reconocido, intenta de nuevo", usuario=None
            )

        return schemas.LoginResponse(success=True, message="Login exitoso (rostro verificado)", usuario=user)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error verificando rostro: {str(e)}")


# ============ CATEGORIAS ============
@app.post("/api/categories", response_model=schemas.CategoriaResponse)
def create_category(categoria: schemas.CategoriaCreate, db: Session = Depends(get_db)):
    return crud.create_categoria(db, categoria)

@app.get("/api/categories", response_model=List[schemas.CategoriaResponse])
def get_categories(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_categorias(db, skip, limit)

@app.put("/api/categories/{category_id}", response_model=schemas.CategoriaResponse)
def update_category(category_id: int, categoria: schemas.CategoriaUpdate, db: Session = Depends(get_db)):
    db_categoria = crud.update_categoria(db, category_id, categoria)
    if not db_categoria:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")
    return db_categoria

@app.delete("/api/categories/{category_id}")
def delete_category(category_id: int, db: Session = Depends(get_db)):
    if not crud.delete_categoria(db, category_id):
        raise HTTPException(status_code=404, detail="Categoría no encontrada o tiene productos")
    return {"message": "Categoría eliminada"}


# ============ PRODUCTOS ============
@app.post("/api/products", response_model=schemas.ProductoResponse)
def create_product(
    nombre: str = Form(...),
    descripcion: str = Form(None),
    precio: float = Form(0.0),
    stock: int = Form(0),
    categoria_id: int = Form(1),
    activo: bool = Form(True),
    imagen: UploadFile = File(None),
    db: Session = Depends(get_db)
):
    imagen_path = None
    if imagen:
        ext = imagen.filename.split(".")[-1]
        filename = f"{datetime.now().timestamp()}.{ext}"
        filepath = f"uploads/productos/{filename}"
        os.makedirs("uploads/productos", exist_ok=True)
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(imagen.file, buffer)
        imagen_path = filepath
    
    producto_data = schemas.ProductoCreate(
        nombre=nombre,
        descripcion=descripcion,
        precio=precio,
        stock=stock,
        activo=activo,
        categoria_id=categoria_id
    )
    return crud.create_producto(db, producto_data, imagen_path)

@app.get("/api/products", response_model=List[schemas.ProductoResponse])
def get_products(skip: int = 0, limit: int = 100, activo: bool = None, db: Session = Depends(get_db)):
    return crud.get_productos(db, skip, limit, activo)

@app.get("/api/products/category/{category_id}", response_model=List[schemas.ProductoResponse])
def get_products_by_category(category_id: int, db: Session = Depends(get_db)):
    return crud.get_productos_by_categoria(db, category_id)

@app.put("/api/products/{product_id}", response_model=schemas.ProductoResponse)
def update_product(
    product_id: int,
    nombre: str = Form(None),
    descripcion: str = Form(None),
    precio: float = Form(None),
    stock: int = Form(None),
    categoria_id: int = Form(None),
    activo: bool = Form(None),
    imagen: UploadFile = File(None),
    db: Session = Depends(get_db)
):
    imagen_path = None
    if imagen:
        ext = imagen.filename.split(".")[-1]
        filename = f"{datetime.now().timestamp()}.{ext}"
        filepath = f"uploads/productos/{filename}"
        os.makedirs("uploads/productos", exist_ok=True)
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(imagen.file, buffer)
        imagen_path = filepath

    update_data = {
        "nombre": nombre,
        "descripcion": descripcion,
        "precio": precio,
        "stock": stock,
        "categoria_id": categoria_id,
        "activo": activo,
    }
    if imagen_path:
        update_data["imagen"] = imagen_path
    # Quitar los campos que no se enviaron
    update_data = {k: v for k, v in update_data.items() if v is not None}

    producto_update = schemas.ProductoUpdate(**update_data)
    db_producto = crud.update_producto(db, product_id, producto_update)
    if not db_producto:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return db_producto

@app.delete("/api/products/{product_id}")
def delete_product(product_id: int, fisico: bool = False, db: Session = Depends(get_db)):
    if not crud.delete_producto(db, product_id, fisico):
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return {"message": "Producto eliminado"}


# ============ ORDENES ============
@app.post("/api/orders", response_model=schemas.OrdenResponse)
def create_order(orden: schemas.OrdenCreate, db: Session = Depends(get_db)):
    return crud.create_orden(db, orden)

@app.get("/api/orders", response_model=List[schemas.OrdenResponse])
def get_orders(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_ordenes(db, skip, limit)

@app.get("/api/orders/{order_id}", response_model=schemas.OrdenResponse)
def get_order(order_id: int, db: Session = Depends(get_db)):
    orden = crud.get_orden(db, order_id)
    if not orden:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    return orden

@app.get("/api/users/{user_id}/orders", response_model=List[schemas.OrdenResponse])
def get_user_orders(user_id: int, db: Session = Depends(get_db)):
    return crud.get_ordenes_by_usuario(db, user_id)

@app.put("/api/orders/{order_id}", response_model=schemas.OrdenResponse)
def update_order_status(order_id: int, estado: str, db: Session = Depends(get_db)):
    db_orden = crud.update_orden_estado(db, order_id, estado)
    if not db_orden:
        raise HTTPException(status_code=404, detail="Orden no encontrada")
    return db_orden


# ============ HEALTH CHECK ============
@app.get("/")
def health_check():
    return {"status": "online", "message": "Cafetería API funcionando"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)