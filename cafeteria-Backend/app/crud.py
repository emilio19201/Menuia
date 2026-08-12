from sqlalchemy.orm import Session
from sqlalchemy import and_
from . import models, schemas
from datetime import datetime

# ============ USUARIOS ============
def get_usuario(db: Session, usuario_id: int):
    return db.query(models.Usuario).filter(models.Usuario.id == usuario_id).first()

def get_usuario_by_correo(db: Session, correo: str):
    return db.query(models.Usuario).filter(models.Usuario.correo == correo).first()

def get_usuarios(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Usuario).offset(skip).limit(limit).all()

def create_usuario(db: Session, usuario: schemas.UsuarioCreate, imagen_path: str = None):
    db_usuario = models.Usuario(
        nombre=usuario.nombre,
        correo=usuario.correo,
        rol=usuario.rol,
        imagen=imagen_path
    )
    db.add(db_usuario)
    db.commit()
    db.refresh(db_usuario)
    return db_usuario

def update_usuario(db: Session, usuario_id: int, usuario_update: schemas.UsuarioUpdate):
    db_usuario = get_usuario(db, usuario_id)
    if not db_usuario:
        return None
    
    update_data = usuario_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_usuario, key, value)
    
    db.commit()
    db.refresh(db_usuario)
    return db_usuario

def delete_usuario(db: Session, usuario_id: int):
    db_usuario = get_usuario(db, usuario_id)
    if not db_usuario:
        return False
    db.delete(db_usuario)
    db.commit()
    return True

# ============ CATEGORIAS ============
def get_categoria(db: Session, categoria_id: int):
    return db.query(models.Categoria).filter(models.Categoria.id == categoria_id).first()

def get_categorias(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Categoria).offset(skip).limit(limit).all()

def create_categoria(db: Session, categoria: schemas.CategoriaCreate):
    db_categoria = models.Categoria(nombre=categoria.nombre)
    db.add(db_categoria)
    db.commit()
    db.refresh(db_categoria)
    return db_categoria

def update_categoria(db: Session, categoria_id: int, categoria_update: schemas.CategoriaUpdate):
    db_categoria = get_categoria(db, categoria_id)
    if not db_categoria:
        return None
    
    if categoria_update.nombre is not None:
        db_categoria.nombre = categoria_update.nombre
    
    db.commit()
    db.refresh(db_categoria)
    return db_categoria

def delete_categoria(db: Session, categoria_id: int):
    db_categoria = get_categoria(db, categoria_id)
    if not db_categoria:
        return False
    
    # Verificar si tiene productos
    if db_categoria.productos:
        return False  # No eliminar si tiene productos
    
    db.delete(db_categoria)
    db.commit()
    return True

# ============ PRODUCTOS ============
def get_producto(db: Session, producto_id: int):
    return db.query(models.Producto).filter(models.Producto.id == producto_id).first()

def get_productos(db: Session, skip: int = 0, limit: int = 100, activo: bool = None):
    query = db.query(models.Producto)
    if activo is not None:
        query = query.filter(models.Producto.activo == activo)
    return query.offset(skip).limit(limit).all()

def get_productos_by_categoria(db: Session, categoria_id: int):
    return db.query(models.Producto).filter(
        and_(models.Producto.categoria_id == categoria_id, models.Producto.activo == True)
    ).all()

def create_producto(db: Session, producto: schemas.ProductoCreate, imagen_path: str = None):
    db_producto = models.Producto(
        nombre=producto.nombre,
        descripcion=producto.descripcion,
        precio=producto.precio,
        stock=producto.stock,
        imagen=imagen_path,
        activo=producto.activo,
        categoria_id=producto.categoria_id
    )
    db.add(db_producto)
    db.commit()
    db.refresh(db_producto)
    return db_producto

def update_producto(db: Session, producto_id: int, producto_update: schemas.ProductoUpdate):
    db_producto = get_producto(db, producto_id)
    if not db_producto:
        return None
    
    update_data = producto_update.dict(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_producto, key, value)
    
    db.commit()
    db.refresh(db_producto)
    return db_producto

def delete_producto(db: Session, producto_id: int, fisico: bool = False):
    db_producto = get_producto(db, producto_id)
    if not db_producto:
        return False
    
    if fisico:
        db.delete(db_producto)
    else:
        db_producto.activo = False  # Baja lógica
    
    db.commit()
    return True

# ============ ORDENES ============
def get_orden(db: Session, orden_id: int):
    return db.query(models.Orden).filter(models.Orden.id == orden_id).first()

def get_ordenes(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Orden).order_by(models.Orden.fecha.desc()).offset(skip).limit(limit).all()

def get_ordenes_by_usuario(db: Session, usuario_id: int):
    return db.query(models.Orden).filter(models.Orden.usuario_id == usuario_id).order_by(models.Orden.fecha.desc()).all()

def create_orden(db: Session, orden: schemas.OrdenCreate):
    # Calcular total
    total = sum(detalle.precio * detalle.cantidad for detalle in orden.detalles)
    
    # Crear orden
    db_orden = models.Orden(
        usuario_id=orden.usuario_id,
        total=total
    )
    db.add(db_orden)
    db.flush()  # Para obtener el ID
    
    # Crear detalles
    for detalle in orden.detalles:
        db_detalle = models.DetalleOrden(
            orden_id=db_orden.id,
            producto_id=detalle.producto_id,
            cantidad=detalle.cantidad,
            precio=detalle.precio,
            subtotal=detalle.precio * detalle.cantidad
        )
        db.add(db_detalle)
        
        # Actualizar stock
        producto = get_producto(db, detalle.producto_id)
        if producto:
            producto.stock -= detalle.cantidad
    
    db.commit()
    db.refresh(db_orden)
    return db_orden

def update_orden_estado(db: Session, orden_id: int, estado: str):
    db_orden = get_orden(db, orden_id)
    if not db_orden:
        return None
    
    db_orden.estado = estado
    db.commit()
    db.refresh(db_orden)
    return db_orden