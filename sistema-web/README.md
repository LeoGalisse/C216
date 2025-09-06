# Sistema de Gerenciamento de Estudantes

Sistema web com interface terminal para cadastro e gerenciamento de estudantes universitários.

## Como executar

### Pré-requisitos
- Docker
- Docker Compose

### Execução
```bash
cd sistema-web
docker-compose up -d
```

### Acesso
- Frontend: http://localhost:8080
- Backend API: http://localhost:8000

### Comandos do Terminal
- `help` - Mostra ajuda
- `menu` - Exibe menu principal
- `listar` - Lista estudantes
- `cadastrar` - Cadastra novo estudante
- `atualizar` - Atualiza estudante
- `deletar` - Remove estudante
- `limpar` - Limpa tela
- `sair` - Fecha sistema

### Cursos disponíveis
- GES (Gestão)
- GEC (Ciência da Computação)
- GEA (Administração)
- GEE (Engenharia Elétrica)
- GEM (Engenharia Mecânica)

### Parar o sistema
```bash
docker-compose down
```

