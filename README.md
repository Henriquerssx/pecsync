# Inteli - Instituto de Tecnologia e Liderança 

<p align="center">
  <a href="https://www.inteli.edu.br/">
    <img src="./assets/documentação/outros/inteli.png" alt="Inteli - Instituto de Tecnologia e Liderança" width="300">
  </a>
</p>

# PecSync

<div align="center">

<img src="./assets/documentação/outros/pecsync_logotipo.png"><br>

</div>

## Nome do grupo

## Integrantes: 
- [ Arthur Ventura ](https://www.linkedin.com/in/arthur1110/) 

- [ Giorgia Rigatti Scherer ](https://www.linkedin.com/in/giorgiascherer/) 

- [ João Victor Caldeira ](https://www.linkedin.com/in/jvpenin/?locale=en) 

- [ José Henrique Arruda ](https://www.linkedin.com/in/josehenrique-25568835a/) 

- [ Júlia Bezerra ](https://www.linkedin.com/in/julia-jesus-bezerra-a872b5321/) 

- [ Matheus Martiniuk ](https://www.linkedin.com/in/matheus-martiniuk-879298401/) 

- [ Nathiele Gonçalves ](https://www.linkedin.com/in/nathiele-laisa-de-mello-gon%C3%A7alves-2577a6288/) 

- [ Victor Calderoni ](https://www.linkedin.com/in/victor-l-calderoni-081a05306/) 

## Professores:

### Orientador(a) 
- [Marcelo Luiz do Amaral Gonçalves](https://www.linkedin.com/in/marcelo-gon%C3%A7alves-phd/)

### Instrutores
- <a href="https://www.linkedin.com/">Nome do professor 2</a>
- <a href="https://www.linkedin.com/">Nome do professor 3</a> 
- <a href="https://www.linkedin.com/">Nome do professor 4</a> 
- <a href="https://www.linkedin.com/">Nome do professor 5</a>
- <a href="https://www.linkedin.com/">Nome do professor 6</a>

## 📝 Descrição

_Descreva seu projeto (até 600 palavras)_

## 📝 Link de demonstração

_Coloque aqui o link para o vídeo de demonstração do projeto_

## 📁 Estrutura de pastas

A organização principal do repositório é:

```text
.
├── assets/             # Imagens, diagramas e demais arquivos visuais usados na documentação
├── database_scripts/   # Scripts SQL e artefatos relacionados à modelagem do banco de dados
├── documentos/         # Web Application Document (WAD) e documentos complementares do projeto
├── src/                # Código-fonte da aplicação web e da API
└── README.md           # Guia introdutório do projeto
```

Dentro de `src/`, o backend está organizado por responsabilidade:

```text
src/
├── controllers/    # Tratamento das requisições e respostas HTTP
├── database/       # Configuração de conexão com o banco de dados
├── models/         # Tipos e entidades do domínio
├── repositories/   # Operações de persistência e consulta
├── routes/         # Definição das rotas da API
├── services/       # Regras de negócio e coordenação dos fluxos
└── tests/          # Testes automatizados da aplicação
```

## 💻 Configuração para desenvolvimento e execução do código

Esta seção descreve o passo a passo detalhado para baixar, configurar, executar e validar a aplicação PecSync em uma máquina local. Ao final, um avaliador externo deve conseguir subir o backend, acessar a interface, autenticar usuários de teste, consultar a documentação Swagger e executar a suíte automatizada.

### Pré-requisitos

- Git instalado para clonar o repositório.
- Node.js 24.13 ou superior, com `npm` habilitado.
- PostgreSQL 16 ou superior, local ou remoto. Também é possível usar um banco PostgreSQL hospedado no Supabase.
- Cliente SQL para executar a migration, recomendado o SQL Editor do Supabase.
- IDE recomendada: Visual Studio Code com extensões para TypeScript, ESLint e SQL.

### 1. Baixar o código

Clone o repositório e acesse a pasta do projeto:

```sh
git clone https://git.inteli.edu.br/graduacao/2026-1b/t26/g05.git
cd g05
```

### 2. Instalar as dependências

O projeto Node.js está dentro da pasta `src`, onde ficam o `package.json` e o `package-lock.json`. Por isso, depois de entrar na raiz do repositório clonado, acesse `src` antes de instalar as dependências:

```sh
cd src
npm install
```

### 3. Configurar variáveis de ambiente

A aplicação carrega variáveis de ambiente a partir de um arquivo `.env` localizado dentro da pasta `src`. Para desenvolvimento local, crie um arquivo `.env` na pasta `src` e adicione as informações:

Este é um projeto acadêmico, portanto o banco de dados utilizado durante o desenvolvimento pelo grupo não deve ser usado como padrão. Crie um banco de dados próprio no [Supabase](https://supabase.com/), abra o `SQL Editor`, copie o conteúdo da migration SQL disponibilizada em `database_scripts/migration.sql` e execute o script. Depois, copie a string fornecida pela plataforma em `Connection string` e atualize corretamente as variáveis `DATABASE_URL` e `DATABASE_URL_TEST` no arquivo `.env`.

Recomendamos não utilizar caracteres especiais na senha do banco, como `@`, `#`, `%`, `&`, `:` ou `/`, pois eles precisam ser codificados na URL de conexão. Caso use algum caractere especial, copie a connection string diretamente do Supabase já com a senha codificada.

```env
DATABASE_URL=postgresql://postgres.[PROJECT_REF]:[SENHA_DO_BANCO]@aws-1-sa-east-1.pooler.supabase.com:5432/postgres
DATABASE_URL_TEST=postgresql://postgres.[PROJECT_REF]:[SENHA_DO_BANCO]@aws-1-sa-east-1.pooler.supabase.com:5432/postgres
PORT=3000
HOST=0.0.0.0
NODE_ENV=development
JWT_SECRET=troque_por_um_segredo_longo_e_aleatorio
JWT_EXPIRES_IN=15m
SESSION_SECRET=outro_segredo_longo_e_aleatorio
REFRESH_EXPIRES_IN=7d
```

Descrição das variáveis:

- `DATABASE_URL`: string de conexão do banco usado pela aplicação em desenvolvimento.
- `DATABASE_URL_TEST`: string de conexão do banco usado pela suíte de testes.
- `[PROJECT_REF]`: identificador do projeto Supabase exibido na connection string.
- `[SENHA_DO_BANCO]`: senha definida para o banco no Supabase.
- `PORT`: porta HTTP da aplicação. O padrão do projeto é `3000`.
- `HOST`: host usado pelo Fastify. O padrão do projeto é `0.0.0.0`.
- `NODE_ENV`: ambiente de execução. Use `development` para rodar localmente e `test` para a suíte automatizada.
- `JWT_SECRET`: chave secreta usada para assinar os tokens JWT de acesso.
- `JWT_EXPIRES_IN`: tempo de expiração do token de acesso. O padrão sugerido é `15m`.
- `SESSION_SECRET`: chave secreta usada para assinar o refresh token da sessão.
- `REFRESH_EXPIRES_IN`: tempo de expiração do refresh token. O padrão sugerido é `7d`.

### 4. Executar a aplicação

Após instalar as dependências e configurar o arquivo `.env`, execute o servidor em modo de desenvolvimento dentro da pasta `src`:

```sh
npm run dev
```

Com `PORT=3000`, a aplicação ficará disponível em:

```text
http://localhost:3000
http://localhost:3000/docs
```

Ao acessar `http://localhost:3000`, a aplicação redireciona automaticamente para `http://localhost:3000/login`.

A rota `/docs` abre a documentação Swagger da API, onde é possível consultar e testar os endpoints implementados.

### 5. Executar a suíte de testes

Com as dependências instaladas e o arquivo `.env` configurado, os testes automatizados podem ser executados dentro da pasta `src`:

```sh
npm test
```

A suíte utiliza a variável `DATABASE_URL_TEST` para acessar o banco de testes. Caso essa variável não esteja configurada corretamente, os testes de integração podem falhar por erro de conexão com o banco de dados.

### 6. Validar os acessos pela interface

Após iniciar a aplicação, acesse `http://localhost:3000/login` e selecione o perfil que deseja validar. A migration disponibilizada no projeto cria usuários iniciais para teste dos principais fluxos autenticados:

| Perfil | Forma de acesso | Dados para login | Redirecionamento esperado |
|---|---|---|---|
| Supervisor | Credencial e senha | `supervisor.carlos` / `supervisor123` | `/app/desktop/supervisor` |
| Gerente | Credencial e senha | `gerente.fernanda` / `gerente123` | `/app/desktop/gerente` |
| Infraestrutura | Credencial e senha | `infra.ricardo` / `infra123` | `/app/mobile/infra` |
| Capataz | Nome, sem senha | `Marcelo` | `/app/mobile/capataz` |

Para validar o fluxo pela interface, é possível fazer login com cada perfil e confirmar se a aplicação redireciona para a área correspondente. Como este é um projeto acadêmico em formato de MVP, as credenciais de teste ficam documentadas de forma aberta para facilitar a avaliação. Em um ambiente de produção, essa estratégia não deve ser utilizada.

Seguindo esses passos, o ambiente local fica preparado para instalar dependências, conectar ao banco Supabase, executar a aplicação, rodar a suíte de testes e validar os principais acessos do PecSync.

## 🗃 Histórico de lançamentos

* 0.5.0 - XX/XX/2024
    * 
* 0.4.0 - XX/XX/2024
    * 
* 0.3.0 - XX/XX/2024
    * 
* 0.2.0 - XX/XX/2024
    * 
* 0.1.0 - XX/XX/2024
    *

## 📋 Licença/License
```
Alunos inteli (remover essa observação do readme.md após leitura e execução, junto com o link para o tutorial):

1. Siga o tutorial para criação da licença: https://drive.google.com/file/d/1hXWLHUhjBkPVuGqeE2LZKozFntnJZzlx/view
```

<img style="height:22px!important;margin-left:3px;vertical-align:text-bottom;" src="https://mirrors.creativecommons.org/presskit/icons/cc.svg?ref=chooser-v1"><img style="height:22px!important;margin-left:3px;vertical-align:text-bottom;" src="https://mirrors.creativecommons.org/presskit/icons/by.svg?ref=chooser-v1"><p xmlns:cc="http://creativecommons.org/ns#" xmlns:dct="http://purl.org/dc/terms/"><a property="dct:title" rel="cc:attributionURL" href="https://github.com/Intelihub/Template_M2/">MODELO GIT INTELI</a> by <a rel="cc:attributionURL dct:creator" property="cc:attributionName" href="https://www.yggbrasil.com.br/vr">Inteli, Nome do integrante 1, Nome do integrante 2, Nome do integrante 3, Nome do integrante 4, Nome do integrante 5, Nome do integrante 6, Nome do integrante 7</a> is licensed under <a href="http://creativecommons.org/licenses/by/4.0/?ref=chooser-v1" target="_blank" rel="license noopener noreferrer" style="display:inline-block;">Attribution 4.0 International</a>.</p>
