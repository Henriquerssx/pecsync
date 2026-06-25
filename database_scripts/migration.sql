-- PecSync - BrPec Agropecuaria

-- Extensao para geracao de UUIDs.
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Tabelas de apoio.
CREATE TABLE nivel_usuario (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(60) NOT NULL UNIQUE -- RF001, RF002, RF003
);

INSERT INTO nivel_usuario (id, nome) VALUES
    (gen_random_uuid(), 'supervisor'),
    (gen_random_uuid(), 'gerente'),
    (gen_random_uuid(), 'capataz'),
    (gen_random_uuid(), 'infraestrutura');

CREATE TABLE retiros (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(150) NOT NULL UNIQUE, -- RF002, RF004
    descricao TEXT,
    ativo BOOLEAN NOT NULL DEFAULT TRUE -- RF003
);

CREATE TABLE especialidades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(60) NOT NULL UNIQUE -- RF017, RF018
);

INSERT INTO especialidades (id, nome) VALUES
    (gen_random_uuid(), 'hidraulica'),
    (gen_random_uuid(), 'eletrica'),
    (gen_random_uuid(), 'cercas');

-- Usuarios e regras de validacao.
CREATE TABLE usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nivel_usuario_id UUID NOT NULL REFERENCES nivel_usuario(id), -- RF001, RF002, RF003
    retiro_id UUID REFERENCES retiros(id), -- RF002, RN02
    nome VARCHAR(120) NOT NULL,
    credencial VARCHAR(60) UNIQUE, -- RF001, RN01
    senha_hash TEXT, -- RF001
    ativo BOOLEAN NOT NULL DEFAULT TRUE
); -- RF020

-- Criacao da funcao responsavel por validar regras de negocio
-- antes de inserir ou atualizar usuarios no sistema.
CREATE OR REPLACE FUNCTION validar_usuario()
RETURNS TRIGGER AS $$
DECLARE
    nivel_nome VARCHAR(60);
BEGIN
    -- Busca o nome do nivel de usuario com base no ID informado.
    SELECT nome
    INTO nivel_nome
    FROM nivel_usuario
    WHERE id = NEW.nivel_usuario_id;

    -- Usuarios do tipo "capataz" obrigatoriamente
    -- precisam estar vinculados a um retiro.
    IF nivel_nome = 'capataz' AND NEW.retiro_id IS NULL THEN
        RAISE EXCEPTION 'Capataz precisa estar vinculado a um retiro';
    END IF;

    -- Apenas gerente, supervisor e infraestrutura
    -- podem possuir credencial e senha de acesso.
    IF nivel_nome NOT IN ('gerente', 'supervisor', 'infraestrutura')
        AND (NEW.credencial IS NOT NULL OR NEW.senha_hash IS NOT NULL) THEN
        RAISE EXCEPTION 'Somente gerente, supervisor e infra podem possuir credenciais';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_validar_usuario
BEFORE INSERT OR UPDATE ON usuarios
FOR EACH ROW
EXECUTE FUNCTION validar_usuario();

CREATE TABLE usuarios_especialidades (
    usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, -- RF017
    especialidade_id UUID NOT NULL REFERENCES especialidades(id), -- RF017
    PRIMARY KEY (usuario_id, especialidade_id)
);

-- Registros zootecnicos.
CREATE TABLE registros_zootecnicos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    retiro_id UUID NOT NULL REFERENCES retiros(id), -- RF012, RF013
    capataz_id UUID NOT NULL REFERENCES usuarios(id), -- RF010
    tipo VARCHAR(15) NOT NULL
        CHECK (tipo IN ('nascimento', 'obito', 'transferencia')), -- RF010
    quantidade INTEGER NOT NULL CHECK (quantidade > 0), -- RN14
    data_registro TIMESTAMPTZ NOT NULL DEFAULT NOW(), -- RN13
    observacoes TEXT,
    sincronizado BOOLEAN NOT NULL DEFAULT TRUE, -- RF024, RNF002
    client_uuid UUID UNIQUE, -- PWA offline-first: identificador gerado pelo cliente para idempotência na sincronização

    CONSTRAINT chk_data_nao_futura -- RN15
        CHECK (data_registro <= NOW())
);

CREATE INDEX idx_rz_retiro_tipo ON registros_zootecnicos(retiro_id, tipo); -- RF012, RF013
CREATE INDEX idx_rz_tipo_data ON registros_zootecnicos(tipo, data_registro DESC); -- RF013
CREATE INDEX idx_rz_capataz ON registros_zootecnicos(capataz_id); -- RF006, RF021
CREATE INDEX idx_rz_client_uuid ON registros_zootecnicos(client_uuid) WHERE client_uuid IS NOT NULL;

CREATE TABLE nascimentos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registro_id UUID NOT NULL UNIQUE REFERENCES registros_zootecnicos(id) ON DELETE CASCADE, -- RF010
    categoria VARCHAR(20) NOT NULL
        CHECK (categoria IN ('bezerro', 'bezerra')) -- RF013
);

CREATE TABLE obitos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registro_id UUID NOT NULL UNIQUE REFERENCES registros_zootecnicos(id) ON DELETE CASCADE, -- RF010
    categoria VARCHAR(40) NOT NULL
        CHECK (categoria IN (
            'bezerro 0 a 7 meses',
            'garrote 8 a 12 meses',
            'garrote 13 a 24 meses',
            'boi 25 a 36 meses',
            'touro 25 a 36 meses',
            'boi acima 36 meses',
            'touro acima 36 meses',
            'bezerra 0 a 7 meses',
            'novilha 8 a 12 meses',
            'novilha 13 a 24 meses',
            'novilha 25 a 36 meses',
            'vaca acima 36 meses'
        )), -- RF013
    motivo VARCHAR(40) NOT NULL
        CHECK (motivo IN (
            'Acidente',
            'Atolado',
            'Cobra',
            'Def. nutricional',
            'Desconhecida',
            'Desidratação',
            'Doenças',
            'Fraqueza',
            'Hipotermia',
            'Intoxicação',
            'Morte Subita',
            'Onça',
            'Parto',
            'Raio',
            'Desconhecido'
        )),
    observacao TEXT NOT NULL -- RN06
);

CREATE TABLE transferencias (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registro_id UUID NOT NULL UNIQUE REFERENCES registros_zootecnicos(id) ON DELETE CASCADE, -- RF010
    tipo_transferencia VARCHAR(40) NOT NULL
        CHECK (tipo_transferencia IN (
            'TRANSF. SAÍDA INTERNA',
            'TRANSF. ENTRADA INTERNA',
            'VENDA',
            'ABATE INTERNO',
            'TRANSF. ENTRADA EXTERNA',
            'TRANSF. SAÍDA EXTERNA',
            'EVOLUÇÃO',
            'AJUSTE DE INVENTÁRIO',
            'COMPRAS'
        )), -- RF013
    retiro_origem_id UUID NOT NULL REFERENCES retiros(id), -- RN08
    retiro_destino_id UUID REFERENCES retiros(id),
    categoria VARCHAR(40) NOT NULL
        CHECK (categoria IN (
            'bezerro 0 a 7 meses',
            'garrote 8 a 12 meses',
            'garrote 13 a 24 meses',
            'boi 25 a 36 meses',
            'touro 25 a 36 meses',
            'boi acima 36 meses',
            'touro acima 36 meses',
            'bezerra 0 a 7 meses',
            'novilha 8 a 12 meses',
            'novilha 13 a 24 meses',
            'novilha 25 a 36 meses',
            'vaca acima 36 meses'
        )), -- RF013
    transporte VARCHAR(20) NOT NULL
        CHECK (transporte IN ('Rodoviário', 'Estrada/Comitiva')),
    CONSTRAINT chk_retiros_distintos -- RN08
        CHECK (retiro_origem_id <> retiro_destino_id)
);

CREATE INDEX idx_transferencias_origem ON transferencias(retiro_origem_id); -- RF013
CREATE INDEX idx_transferencias_destino ON transferencias(retiro_destino_id); -- RF013

-- Chamados e anexos.
CREATE TABLE chamados_manutencao (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    aberto_por_id UUID NOT NULL, -- RF015
    retiro_id UUID NOT NULL, -- RF018
    titulo VARCHAR(150) NOT NULL, -- RN09
    descricao TEXT NOT NULL, -- RN09
    prioridade VARCHAR(10) NOT NULL DEFAULT 'baixa'
        CHECK (prioridade IN ('baixa', 'media', 'alta')), -- RF022, RF023
    status_chamado VARCHAR(20) NOT NULL DEFAULT 'aberto', -- RF019
    criado_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, -- RF018

    CONSTRAINT fk_chamado_aberto_por
        FOREIGN KEY (aberto_por_id)
        REFERENCES usuarios(id),

    CONSTRAINT fk_chamado_retiro
        FOREIGN KEY (retiro_id)
        REFERENCES retiros(id),

    CONSTRAINT chk_status_chamado -- RF019
        CHECK (status_chamado IN ('aberto', 'em_andamento', 'concluido'))
);

CREATE INDEX idx_chamados_status ON chamados_manutencao(status_chamado, prioridade); -- RF017, RF023
CREATE INDEX idx_chamados_retiro ON chamados_manutencao(retiro_id); -- RF018
CREATE INDEX idx_chamados_aberto_por ON chamados_manutencao(aberto_por_id); -- RF018

CREATE TABLE anexos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registro_id UUID REFERENCES registros_zootecnicos(id) ON DELETE CASCADE, -- RF014
    chamado_id UUID REFERENCES chamados_manutencao(id) ON DELETE CASCADE, -- RF016
    tipo_midia VARCHAR(10) NOT NULL
        CHECK (tipo_midia IN ('imagem', 'video')), -- RF014, RF016
    caminho_arquivo VARCHAR(500) NOT NULL,
    nome_original VARCHAR(255) NOT NULL,

    CONSTRAINT chk_anexo_dono -- RN18
        CHECK (
            (registro_id IS NOT NULL AND chamado_id IS NULL)
            OR (chamado_id IS NOT NULL AND registro_id IS NULL)
        )
);

CREATE INDEX idx_anexos_registro ON anexos(registro_id) WHERE registro_id IS NOT NULL; -- RF014, RN06
CREATE INDEX idx_anexos_chamado ON anexos(chamado_id) WHERE chamado_id IS NOT NULL; -- RF016

-- Tarefas.
CREATE TABLE tarefas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    criado_por UUID NOT NULL REFERENCES usuarios(id), -- RF004, RN05
    retiro_id UUID NOT NULL REFERENCES retiros(id), -- RF004, RF009, RN04
    titulo VARCHAR(200) NOT NULL, -- RN04
    descricao TEXT, -- RF004
    data_tarefa DATE NOT NULL, -- RF004, RN04
    prioridade VARCHAR(10) NOT NULL DEFAULT 'media'
        CHECK (prioridade IN ('baixa', 'media', 'alta')), -- RF004
    recorrencia VARCHAR(10) NOT NULL DEFAULT 'unica'
        CHECK (recorrencia IN ('unica', 'diaria', 'semanal', 'mensal')), -- RF004
    status_tarefa VARCHAR(15) NOT NULL DEFAULT 'pendente'
        CHECK (status_tarefa IN ('pendente', 'em_andamento', 'concluida')), -- RF009
    criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    descricao_execucao TEXT,
    resolvida_em TIMESTAMP
);

CREATE INDEX idx_tarefas_retiro_data ON tarefas(retiro_id, data_tarefa); -- RF009, RF011
CREATE INDEX idx_tarefas_criado_por ON tarefas(criado_por); -- RF005
CREATE INDEX idx_tarefas_status ON tarefas(status_tarefa); -- RF005, RF009

-- Dados iniciais para consultas e testes.

-- INSERÇÃO DOS RETIROS
INSERT INTO retiros (id, nome, descricao, ativo) VALUES
    (gen_random_uuid(), 'Acurizal', NULL, TRUE),
    (gen_random_uuid(), 'Aroeira', NULL, TRUE),
    (gen_random_uuid(), 'Baia Bonita', NULL, TRUE),
    (gen_random_uuid(), 'Bodoquena 1', NULL, TRUE),
    (gen_random_uuid(), 'Bodoquena 2', NULL, TRUE),
    (gen_random_uuid(), 'Boqueirão', NULL, TRUE),
    (gen_random_uuid(), 'Caieira', NULL, TRUE),
    (gen_random_uuid(), 'CMB', NULL, TRUE),
    (gen_random_uuid(), 'Confinamento', NULL, TRUE),
    (gen_random_uuid(), 'Cristo', NULL, TRUE),
    (gen_random_uuid(), 'Morada Nova', NULL, TRUE),
    (gen_random_uuid(), 'Morro Azul', NULL, TRUE),
    (gen_random_uuid(), 'Puga', NULL, TRUE),
    (gen_random_uuid(), 'São Miguel', NULL, TRUE),
    (gen_random_uuid(), 'Vista Alegre', NULL, TRUE);

-- INSERÇÃO DOS CAPATAZES
INSERT INTO usuarios (
    nivel_usuario_id,
    retiro_id,
    nome,
    ativo
)
SELECT
    nu.id,
    r.id,
    dados.nome_capataz,
    TRUE
FROM (
    VALUES
        ('Acurizal', 'Rogério'),
        ('Aroeira', 'Lucas'),
        ('Baia Bonita', 'Marcelo'),
        ('Bodoquena 1', 'Fabiano'),
        ('Bodoquena 2', 'Valdineis'),
        ('Boqueirão', 'DanielBq'),
        ('Caieira', 'João Paulo'),
        ('CMB', 'Alberto'),
        ('Confinamento', 'Valdineis'),
        ('Cristo', 'José Carlos'),
        ('Morada Nova', 'Valdeci'),
        ('Morro Azul', 'DanielMr'),
        ('Puga', 'Manoel'),
        ('São Miguel', 'Wilson'),
        ('Vista Alegre', 'Ariovaldo')
) AS dados(nome_retiro, nome_capataz)
JOIN retiros r
    ON r.nome = dados.nome_retiro
JOIN nivel_usuario nu
    ON nu.nome = 'capataz';

-- Supervisor
INSERT INTO usuarios (
    nivel_usuario_id,
    retiro_id,
    nome,
    credencial,
    senha_hash,
    ativo
)
SELECT
    nu.id,
    NULL,
    'Carlos Henrique',
    'supervisor.carlos',
    'supervisor123',
    TRUE
FROM nivel_usuario nu
WHERE nu.nome = 'supervisor';

-- Gerente
INSERT INTO usuarios (
    nivel_usuario_id,
    retiro_id,
    nome,
    credencial,
    senha_hash,
    ativo
)
SELECT
    nu.id,
    NULL,
    'Fernanda Oliveira',
    'gerente.fernanda',
    'gerente123',
    TRUE
FROM nivel_usuario nu
WHERE nu.nome = 'gerente';

-- Infraestrutura
INSERT INTO usuarios (
    nivel_usuario_id,
    retiro_id,
    nome,
    credencial,
    senha_hash,
    ativo
)
SELECT
    nu.id,
    NULL,
    'Ricardo Infra',
    'infra.ricardo',
    'infra123',
    TRUE
FROM nivel_usuario nu
WHERE nu.nome = 'infraestrutura';

-- ESPECIALIDADES

INSERT INTO usuarios_especialidades (
    usuario_id,
    especialidade_id
)
SELECT
    u.id,
    e.id
FROM usuarios u, especialidades e
WHERE u.nome = 'Ricardo Infra'
AND e.nome = 'hidraulica';

INSERT INTO usuarios_especialidades (
    usuario_id,
    especialidade_id
)
SELECT
    u.id,
    e.id
FROM usuarios u, especialidades e
WHERE u.nome = 'Ricardo Infra'
AND e.nome = 'eletrica';

INSERT INTO usuarios_especialidades (
    usuario_id,
    especialidade_id
)
SELECT
    u.id,
    e.id
FROM usuarios u, especialidades e
WHERE u.nome = 'Ricardo Infra'
AND e.nome = 'cercas';

-- REGISTROS ZOOTÉCNICOS

-- Nascimento
INSERT INTO registros_zootecnicos (
    retiro_id,
    capataz_id,
    tipo,
    quantidade,
    observacoes,
    sincronizado
)
SELECT
    r.id,
    u.id,
    'nascimento',
    12,
    'Nascimento saudável.',
    TRUE
FROM retiros r
JOIN usuarios u ON u.retiro_id = r.id
WHERE r.nome = 'Acurizal'
AND u.nome = 'Rogério';

-- Detalhamento nascimento
INSERT INTO nascimentos (
    registro_id,
    categoria
)
SELECT
    rz.id,
    'bezerro'
FROM registros_zootecnicos rz
WHERE rz.tipo = 'nascimento'
ORDER BY rz.data_registro DESC
LIMIT 1;

-- Óbito
INSERT INTO registros_zootecnicos (
    retiro_id,
    capataz_id,
    tipo,
    quantidade,
    observacoes,
    sincronizado
)
SELECT
    r.id,
    u.id,
    'obito',
    2,
    'Animais encontrados próximos à cerca.',
    TRUE
FROM retiros r
JOIN usuarios u
    ON u.retiro_id = r.id
WHERE r.nome = 'Baia Bonita'
AND u.nome = 'Marcelo';

INSERT INTO obitos (
    registro_id,
    categoria,
    motivo,
    observacao
)
SELECT
    rz.id,
    'garrote 13 a 24 meses',
    'Doenças',
    'Animais apresentavam sintomas infecciosos.'
FROM registros_zootecnicos rz
WHERE rz.tipo = 'obito'
ORDER BY rz.data_registro DESC
LIMIT 1;

-- Transferência
INSERT INTO registros_zootecnicos (
    retiro_id,
    capataz_id,
    tipo,
    quantidade,
    observacoes,
    sincronizado
)
SELECT
    r.id,
    u.id,
    'transferencia',
    15,
    'Transferência para confinamento.',
    TRUE
FROM retiros r
JOIN usuarios u
    ON u.retiro_id = r.id
WHERE r.nome = 'Bodoquena 1'
AND u.nome = 'Fabiano';

INSERT INTO transferencias (
    registro_id,
    tipo_transferencia,
    retiro_origem_id,
    retiro_destino_id,
    categoria,
    transporte
)
SELECT
    rz.id,
    'TRANSF. SAÍDA INTERNA',
    r1.id,
    r2.id,
    'boi 25 a 36 meses',
    'Rodoviário'
FROM registros_zootecnicos rz
JOIN retiros r1
    ON r1.nome = 'Bodoquena 1'
JOIN retiros r2
    ON r2.nome = 'Confinamento'
WHERE rz.tipo = 'transferencia'
ORDER BY rz.data_registro DESC
LIMIT 1;

-- CHAMADOS DE MANUTENÇÃO

INSERT INTO chamados_manutencao (
    aberto_por_id,
    retiro_id,
    titulo,
    descricao,
    prioridade,
    status_chamado
)
SELECT
    u.id,
    r.id,
    'Reparo em bomba hidráulica',
    'Bomba do reservatório principal apresentou falhas.',
    'alta',
    'em_andamento'
FROM usuarios u
JOIN retiros r ON r.nome = 'Aroeira'
WHERE u.nome = 'Lucas';

INSERT INTO chamados_manutencao (
    aberto_por_id,
    retiro_id,
    titulo,
    descricao,
    prioridade,
    status_chamado
)
SELECT
    u.id,
    r.id,
    'Troca de cerca elétrica',
    'Trecho norte rompido após tempestade.',
    'media',
    'aberto'
FROM usuarios u
JOIN retiros r ON r.nome = 'Morro Azul'
WHERE u.nome = 'Ricardo Infra'
LIMIT 1;

-- ANEXOS

INSERT INTO anexos (
    chamado_id,
    tipo_midia,
    caminho_arquivo,
    nome_original
)
SELECT
    c.id,
    'imagem',
    '/uploads/chamados/bomba_hidraulica.jpg',
    'bomba_hidraulica.jpg'
FROM chamados_manutencao c
WHERE c.titulo = 'Reparo em bomba hidráulica';

INSERT INTO anexos (
    registro_id,
    tipo_midia,
    caminho_arquivo,
    nome_original
)
SELECT
    rz.id,
    'video',
    '/uploads/registros/nascimento_lote.mp4',
    'nascimento_lote.mp4'
FROM registros_zootecnicos rz
WHERE rz.tipo = 'nascimento'
LIMIT 1;

-- TAREFAS

INSERT INTO tarefas (
    criado_por,
    retiro_id,
    titulo,
    descricao,
    data_tarefa,
    prioridade,
    recorrencia,
    status_tarefa
)
SELECT
    u.id,
    r.id,
    'Vacinação do lote sul',
    'Aplicação de vacina no lote recém transferido.',
    CURRENT_DATE + INTERVAL '2 day',
    'alta',
    'unica',
    'pendente'
FROM usuarios u
JOIN retiros r ON r.nome = 'Confinamento'
WHERE u.nome = 'Fernanda Oliveira';

INSERT INTO tarefas (
    criado_por,
    retiro_id,
    titulo,
    descricao,
    data_tarefa,
    prioridade,
    recorrencia,
    status_tarefa
)
SELECT
    u.id,
    r.id,
    'Inspeção de cercas',
    'Verificar cercas após chuva intensa.',
    CURRENT_DATE + INTERVAL '1 day',
    'media',
    'semanal',
    'em_andamento'
FROM usuarios u
JOIN retiros r ON r.nome = 'Acurizal'
WHERE u.nome = 'Carlos Henrique';

-- =============================================================================
-- INCREMENTAIS (executar apenas em bancos com schema já existente)
-- =============================================================================

-- PWA offline-first: adiciona client_uuid para idempotência na sincronização
ALTER TABLE registros_zootecnicos
    ADD COLUMN IF NOT EXISTS client_uuid UUID UNIQUE;

CREATE INDEX IF NOT EXISTS idx_rz_client_uuid
    ON registros_zootecnicos(client_uuid)
    WHERE client_uuid IS NOT NULL;
