from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class AlunoBase(BaseModel):
    nome: str
    email: str
    curso: str

class AlunoCreate(AlunoBase):
    pass

class AlunoUpdate(BaseModel):
    nome: Optional[str] = None
    email: Optional[str] = None
    curso: Optional[str] = None

class AlunoResponse(AlunoBase):
    id: int
    matricula: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class AlunoList(BaseModel):
    total: int
    alunos: list[AlunoResponse]

class MessageResponse(BaseModel):
    message: str
    
class ErrorResponse(BaseModel):
    detail: str
