from sqlalchemy.orm import Session
from database import Aluno, ContadorMatricula
from schemas import AlunoCreate, AlunoUpdate
from fastapi import HTTPException
from typing import List, Optional

class AlunoService:
    def __init__(self, db: Session):
        self.db = db
    
    def gerar_matricula(self, curso: str) -> str:
        """Gera uma nova matrícula para o curso especificado"""
        contador = self.db.query(ContadorMatricula).filter(ContadorMatricula.curso == curso).first()
        
        if not contador:
            contador = ContadorMatricula(curso=curso, contador=1)
            self.db.add(contador)
        else:
            contador.contador += 1
        
        self.db.commit()
        self.db.refresh(contador)
        
        return f"{curso}{contador.contador}"
    
    def validar_curso(self, curso: str) -> bool:
        """Valida se o curso é válido"""
        cursos_validos = ["GES", "GEC", "GEA", "GEE", "GEM"]
        return curso.upper() in cursos_validos
    
    def criar_aluno(self, aluno_data: AlunoCreate) -> Aluno:
        """Cria um novo aluno"""
        curso = aluno_data.curso.upper()
        
        if not self.validar_curso(curso):
            raise HTTPException(
                status_code=400,
                detail=f"Curso inválido. Cursos válidos: GES, GEC, GEA, GEE, GEM"
            )
        
        if self.db.query(Aluno).filter(Aluno.email == aluno_data.email).first():
            raise HTTPException(
                status_code=400,
                detail="Email já cadastrado no sistema"
            )
        
        matricula = self.gerar_matricula(curso)
        
        aluno = Aluno(
            nome=aluno_data.nome,
            email=aluno_data.email,
            curso=curso,
            matricula=matricula
        )
        
        self.db.add(aluno)
        self.db.commit()
        self.db.refresh(aluno)
        
        return aluno
    
    def listar_alunos(self, skip: int = 0, limit: int = 100) -> List[Aluno]:
        """Lista todos os alunos com paginação"""
        return self.db.query(Aluno).offset(skip).limit(limit).all()
    
    def contar_alunos(self) -> int:
        """Conta total de alunos"""
        return self.db.query(Aluno).count()
    
    def buscar_aluno_por_id(self, aluno_id: int) -> Optional[Aluno]:
        """Busca aluno por ID"""
        return self.db.query(Aluno).filter(Aluno.id == aluno_id).first()
    
    def buscar_aluno_por_matricula(self, matricula: str) -> Optional[Aluno]:
        """Busca aluno por matrícula"""
        return self.db.query(Aluno).filter(Aluno.matricula == matricula).first()
    
    def atualizar_aluno(self, aluno_id: int, aluno_update: AlunoUpdate) -> Optional[Aluno]:
        """Atualiza dados de um aluno"""
        aluno = self.buscar_aluno_por_id(aluno_id)
        
        if not aluno:
            raise HTTPException(status_code=404, detail="Aluno não encontrado")
        
        update_data = aluno_update.model_dump(exclude_unset=True)
        
        if "curso" in update_data:
            curso = update_data["curso"].upper()
            if not self.validar_curso(curso):
                raise HTTPException(
                    status_code=400,
                    detail=f"Curso inválido. Cursos válidos: GES, GEC, GEA, GEE, GEM"
                )
            
            if curso != aluno.curso:
                update_data["curso"] = curso
                update_data["matricula"] = self.gerar_matricula(curso)
        
        if "email" in update_data and update_data["email"] != aluno.email:
            if self.db.query(Aluno).filter(Aluno.email == update_data["email"]).first():
                raise HTTPException(
                    status_code=400,
                    detail="Email já cadastrado no sistema"
                )
        
        for field, value in update_data.items():
            setattr(aluno, field, value)
        
        self.db.commit()
        self.db.refresh(aluno)
        
        return aluno
    
    def deletar_aluno(self, aluno_id: int) -> bool:
        """Deleta um aluno"""
        aluno = self.buscar_aluno_por_id(aluno_id)
        
        if not aluno:
            raise HTTPException(status_code=404, detail="Aluno não encontrado")
        
        self.db.delete(aluno)
        self.db.commit()
        
        return True
    
    def buscar_alunos_por_curso(self, curso: str) -> List[Aluno]:
        """Busca alunos por curso"""
        return self.db.query(Aluno).filter(Aluno.curso == curso.upper()).all()
    
    def buscar_alunos_por_nome(self, nome: str) -> List[Aluno]:
        """Busca alunos por nome (busca parcial)"""
        return self.db.query(Aluno).filter(Aluno.nome.ilike(f"%{nome}%")).all()
