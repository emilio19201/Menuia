from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

# ============ USUARIOS ============
class UsuarioBase(BaseModel):
    nombre: str
    correo: str
    rol: Optional[str] = "cliente"

class UsuarioCreate(UsuarioBase):
    pass

class UsuarioUpdate(BaseModel):
    nombre: Optional[str] = None
    correo: Optional[str] = None
    rol: Optional[str] = None
    imagen: Optional[str] = None

class UsuarioResponse(UsuarioBase):
    id: int
    imagen: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    correo: str
    imagen: Optional[str] = None  # base64 opcional, para login con reconocimiento facial

class LoginResponse(BaseModel):
    success: bool
    message: str
    usuario: Optional[UsuarioResponse] = None

# ============ CATEGORIAS ============
class CategoriaBase(BaseModel):
    nombre: str

class CategoriaCreate(CategoriaBase):
    pass

class CategoriaUpdate(BaseModel):
    nombre: Optional[str] = None

class CategoriaResponse(CategoriaBase):
    id: int
    
    class Config:
        from_attributes = True

# ============ PRODUCTOS ============
class ProductoBase(BaseModel):
    nombre: str
    descripcion: Optional[str] = None
    precio: float
    stock: int
    imagen: Optional[str] = None
    activo: Optional[bool] = True
    categoria_id: int

class ProductoCreate(ProductoBase):
    pass

class ProductoUpdate(BaseModel):
    nombre: Optional[str] = None
    descripcion: Optional[str] = None
    precio: Optional[float] = None
    stock: Optional[int] = None
    imagen: Optional[str] = None
    activo: Optional[bool] = None
    categoria_id: Optional[int] = None

class ProductoResponse(ProductoBase):
    id: int
    categoria: Optional[CategoriaResponse] = None
    
    class Config:
        from_attributes = True

# ============ ORDENES ============
class DetalleOrdenBase(BaseModel):
    producto_id: int
    cantidad: int
    precio: float

class DetalleOrdenCreate(DetalleOrdenBase):
    pass

class DetalleOrdenResponse(DetalleOrdenBase):
    id: int
    subtotal: float
    
    class Config:
        from_attributes = True

class OrdenBase(BaseModel):
    usuario_id: int

class OrdenCreate(OrdenBase):
    detalles: List[DetalleOrdenCreate]

class OrdenUpdate(BaseModel):
    estado: str

class OrdenResponse(OrdenBase):
    id: int
    fecha: datetime
    estado: str
    total: float
    detalles: List[DetalleOrdenResponse] = []
    usuario: Optional[UsuarioResponse] = None
    
    class Config:
        from_attributes = True