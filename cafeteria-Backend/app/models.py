from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base

class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    correo = Column(String(100), unique=True, index=True, nullable=False)
    rol = Column(String(20), default="cliente")  # admin / cliente
    imagen = Column(String(255), nullable=True)  # ruta de la foto
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relaciones
    ordenes = relationship("Orden", back_populates="usuario")

class Categoria(Base):
    __tablename__ = "categorias"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), unique=True, nullable=False)
    
    # Relaciones
    productos = relationship("Producto", back_populates="categoria")

class Producto(Base):
    __tablename__ = "productos"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    descripcion = Column(String(255), nullable=True)
    precio = Column(Float, nullable=False)
    stock = Column(Integer, default=0)
    imagen = Column(String(255), nullable=True)
    activo = Column(Boolean, default=True)
    categoria_id = Column(Integer, ForeignKey("categorias.id"))
    
    # Relaciones
    categoria = relationship("Categoria", back_populates="productos")
    detalles = relationship("DetalleOrden", back_populates="producto")

class Orden(Base):
    __tablename__ = "ordenes"

    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"))
    fecha = Column(DateTime(timezone=True), server_default=func.now())
    estado = Column(String(20), default="Pendiente")  # Pendiente, Preparando, Lista, Entregada, Cancelada
    total = Column(Float, default=0.0)
    
    # Relaciones
    usuario = relationship("Usuario", back_populates="ordenes")
    detalles = relationship("DetalleOrden", back_populates="orden")

class DetalleOrden(Base):
    __tablename__ = "detalle_orden"

    id = Column(Integer, primary_key=True, index=True)
    orden_id = Column(Integer, ForeignKey("ordenes.id"))
    producto_id = Column(Integer, ForeignKey("productos.id"))
    cantidad = Column(Integer, nullable=False)
    precio = Column(Float, nullable=False)  # Precio al momento de la compra
    subtotal = Column(Float, nullable=False)
    
    # Relaciones
    orden = relationship("Orden", back_populates="detalles")
    producto = relationship("Producto", back_populates="detalles")