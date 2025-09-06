CREATE TABLE IF NOT EXISTS alunos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    curso VARCHAR(10) NOT NULL,
    matricula VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS contadores_matricula (
    id SERIAL PRIMARY KEY,
    curso VARCHAR(10) UNIQUE NOT NULL,
    contador INTEGER DEFAULT 0
);

INSERT INTO contadores_matricula (curso, contador) VALUES
('GES', 0),
('GEC', 0),
('GEA', 0),
('GEE', 0),
('GEM', 0)
ON CONFLICT (curso) DO NOTHING;

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_alunos_updated_at 
    BEFORE UPDATE ON alunos 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

INSERT INTO alunos (nome, email, curso, matricula) VALUES
('João Silva', 'joao.silva@inatel.br', 'GES', 'GES1'),
('Maria Santos', 'maria.santos@inatel.br', 'GEC', 'GEC1'),
('Pedro Oliveira', 'pedro.oliveira@inatel.br', 'GEA', 'GEA1')
ON CONFLICT (email) DO NOTHING;

UPDATE contadores_matricula SET contador = 1 WHERE curso IN ('GES', 'GEC', 'GEA');
