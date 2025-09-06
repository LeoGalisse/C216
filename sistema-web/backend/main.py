from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import create_engine, Column, Integer, String, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from pydantic import BaseModel, EmailStr
from datetime import datetime
import os
from typing import List, Optional

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://admin:admin123@localhost:5432/sistema_alunos")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class AlunoDB(Base):
    __tablename__ = "alunos"
    
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    curso = Column(String, nullable=False)
    matricula = Column(String, unique=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

Base.metadata.create_all(bind=engine)

class AlunoBase(BaseModel):
    nome: str
    email: EmailStr
    curso: str

class AlunoCreate(AlunoBase):
    pass

class AlunoUpdate(BaseModel):
    nome: Optional[str] = None
    email: Optional[EmailStr] = None
    curso: Optional[str] = None

class AlunoResponse(AlunoBase):
    id: int
    matricula: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

app = FastAPI(
    title="Sistema de Gestão de Alunos",
    description="API para gerenciar alunos de uma faculdade",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def gerar_matricula(curso: str, db: Session) -> str:
    """Gera uma matrícula automática baseada no curso"""
    last_aluno = db.query(AlunoDB).filter(
        AlunoDB.matricula.like(f"{curso}%")
    ).order_by(AlunoDB.matricula.desc()).first()
    
    if last_aluno:
        try:
            numero = int(last_aluno.matricula.replace(curso, ""))
            proximo_numero = numero + 1
        except ValueError:
            proximo_numero = 1
    else:
        proximo_numero = 1
    
    return f"{curso}{proximo_numero}"

@app.get("/")
async def root():
    return {"message": "Sistema de Gestão de Alunos API", "version": "1.0.0"}

@app.post("/api/alunos/", response_model=AlunoResponse)
async def criar_aluno(aluno: AlunoCreate, db: Session = Depends(get_db)):
    """Criar um novo aluno"""
    db_aluno = db.query(AlunoDB).filter(AlunoDB.email == aluno.email).first()
    if db_aluno:
        raise HTTPException(status_code=400, detail="Email já cadastrado")
    
    cursos_validos = ["GES", "GEC", "GEA", "GEE", "GEM"]
    if aluno.curso.upper() not in cursos_validos:
        raise HTTPException(status_code=400, detail="Curso inválido")
    
    matricula = gerar_matricula(aluno.curso.upper(), db)
    
    db_aluno = AlunoDB(
        nome=aluno.nome,
        email=aluno.email,
        curso=aluno.curso.upper(),
        matricula=matricula
    )
    
    db.add(db_aluno)
    db.commit()
    db.refresh(db_aluno)
    
    return db_aluno

@app.get("/api/alunos/", response_model=List[AlunoResponse])
async def listar_alunos(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Listar todos os alunos"""
    alunos = db.query(AlunoDB).offset(skip).limit(limit).all()
    return alunos

@app.get("/api/alunos/{aluno_id}", response_model=AlunoResponse)
async def obter_aluno(aluno_id: int, db: Session = Depends(get_db)):
    """Obter um aluno específico"""
    aluno = db.query(AlunoDB).filter(AlunoDB.id == aluno_id).first()
    if aluno is None:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    return aluno

@app.get("/api/alunos/matricula/{matricula}", response_model=AlunoResponse)
async def obter_aluno_por_matricula(matricula: str, db: Session = Depends(get_db)):
    """Obter um aluno pela matrícula"""
    aluno = db.query(AlunoDB).filter(AlunoDB.matricula == matricula).first()
    if aluno is None:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    return aluno

@app.put("/api/alunos/{aluno_id}", response_model=AlunoResponse)
async def atualizar_aluno(aluno_id: int, aluno_update: AlunoUpdate, db: Session = Depends(get_db)):
    """Atualizar um aluno"""
    aluno = db.query(AlunoDB).filter(AlunoDB.id == aluno_id).first()
    if aluno is None:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    
    if aluno_update.email and aluno_update.email != aluno.email:
        existing_aluno = db.query(AlunoDB).filter(AlunoDB.email == aluno_update.email).first()
        if existing_aluno:
            raise HTTPException(status_code=400, detail="Email já cadastrado")
    
    if aluno_update.nome is not None:
        aluno.nome = aluno_update.nome
    if aluno_update.email is not None:
        aluno.email = aluno_update.email
    if aluno_update.curso is not None:
        cursos_validos = ["GES", "GEC", "GEA", "GEE", "GEM"]
        if aluno_update.curso.upper() not in cursos_validos:
            raise HTTPException(status_code=400, detail="Curso inválido")
        
        if aluno_update.curso.upper() != aluno.curso:
            aluno.curso = aluno_update.curso.upper()
            aluno.matricula = gerar_matricula(aluno.curso, db)
    
    aluno.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(aluno)
    
    return aluno

@app.delete("/api/alunos/{aluno_id}")
async def deletar_aluno(aluno_id: int, db: Session = Depends(get_db)):
    """Deletar um aluno"""
    aluno = db.query(AlunoDB).filter(AlunoDB.id == aluno_id).first()
    if aluno is None:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    
    db.delete(aluno)
    db.commit()
    
    return {"message": "Aluno deletado com sucesso"}

@app.get("/api/cursos/")
async def listar_cursos():
    """Listar cursos disponíveis"""
    return {
        "cursos": [
            {"codigo": "GES", "nome": "Engenharia de Software"},
            {"codigo": "GEC", "nome": "Engenharia de Computação"},
            {"codigo": "GEA", "nome": "Engenharia de Automação"},
            {"codigo": "GEE", "nome": "Engenharia Elétrica"},
            {"codigo": "GEM", "nome": "Engenharia Mecânica"}
        ]
    }

@app.get("/api/stats/")
async def estatisticas(db: Session = Depends(get_db)):
    """Estatísticas gerais"""
    total_alunos = db.query(AlunoDB).count()
    
    cursos = ["GES", "GEC", "GEA", "GEE", "GEM"]
    stats_por_curso = {}
    
    for curso in cursos:
        count = db.query(AlunoDB).filter(AlunoDB.curso == curso).count()
        stats_por_curso[curso] = count
    
    return {
        "total_alunos": total_alunos,
        "alunos_por_curso": stats_por_curso
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
