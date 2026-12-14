-- Banco do sistema Emitir Alvará
-- Executar com: mysql -u root -p < backend/schema.sql

SET NAMES utf8mb4;

DROP DATABASE IF EXISTS emitir_alvara;
CREATE DATABASE emitir_alvara CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE emitir_alvara;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Entidade secundária: tipos de alvará
CREATE TABLE tipos_alvara (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(60) NOT NULL UNIQUE,
  descricao VARCHAR(255) NOT NULL,
  validade_meses INT NOT NULL
);

-- Entidade principal: alvarás (cada alvará pertence a um tipo)
CREATE TABLE alvaras (
  id INT AUTO_INCREMENT PRIMARY KEY,
  requerente VARCHAR(100) NOT NULL,
  documento VARCHAR(18) NOT NULL,
  tipo_id INT NOT NULL,
  valor_taxa DECIMAL(10, 2) NOT NULL,
  data_emissao DATE NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  cep VARCHAR(9) NOT NULL,
  logradouro VARCHAR(120) NOT NULL,
  bairro VARCHAR(80) NOT NULL,
  uf CHAR(2) NOT NULL,
  municipio VARCHAR(80) NOT NULL,
  CONSTRAINT fk_alvaras_tipo FOREIGN KEY (tipo_id) REFERENCES tipos_alvara (id)
);

-- Usuário de teste: admin@prefeitura.com / senha 123456 (hash gerado com bcrypt)
INSERT INTO usuarios (nome, email, senha_hash) VALUES
  ('Administrador', 'admin@prefeitura.com', '$2b$10$rWzqmZd0X6/Omi9vbLlaHOFEWehCDV421gLQmjSS9id52.NOp.QKC');

INSERT INTO tipos_alvara (nome, descricao, validade_meses) VALUES
  ('Funcionamento', 'Libera a abertura e o funcionamento de comércio e serviços', 12),
  ('Construção', 'Autoriza o início de obra nova', 24),
  ('Reforma', 'Autoriza reforma ou ampliação de imóvel', 12),
  ('Sanitário', 'Emitido pela vigilância sanitária', 12),
  ('Eventos', 'Libera a realização de eventos temporários', 1),
  ('Publicidade', 'Autoriza placas, faixas e letreiros', 6);

INSERT INTO alvaras (requerente, documento, tipo_id, valor_taxa, data_emissao, ativo, cep, logradouro, bairro, uf, municipio) VALUES
  ('Padaria Trigo Bom Ltda', '12.345.678/0001-90', 1, 350.00, '2026-03-12', TRUE, '78550-100', 'Rua das Hortências', 'Setor Comercial', 'MT', 'Sinop'),
  ('João Pereira dos Santos', '123.456.789-09', 2, 1280.50, '2026-05-04', TRUE, '78550-200', 'Rua das Nogueiras', 'Setor Comercial', 'MT', 'Sinop'),
  ('Clínica Sorriso Feliz', '98.765.432/0001-10', 4, 620.00, '2025-11-20', FALSE, '78462-041', 'Avenida Mato Grosso', 'Rio Verde', 'MT', 'Lucas do Rio Verde'),
  ('Ana Carolina Lima', '987.654.321-00', 5, 180.00, '2026-08-30', TRUE, '78894-357', 'Avenida Blumenau', 'Jardim Amazônia', 'MT', 'Sorriso'),
  ('Loja Bom Preço Materiais', '45.678.912/0001-33', 6, 95.90, '2026-01-15', FALSE, '78005-370', 'Avenida Presidente Getúlio Vargas', 'Centro-Norte', 'MT', 'Cuiabá');
