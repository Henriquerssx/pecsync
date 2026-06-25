<div align="center">
  <img src="./assets/documentação/readme/cima.png" alt="Desenvolvimento Web - Módulo 2"><br>
  <img src="./assets/documentação/readme/baixo.png" alt="PecSync e Inteli"><br>
  <img src="./assets/documentação/readme/integrantes.png" alt="PecSync e Inteli"><br>
  <table>
    <tr>
      <td align="center"><a href="https://www.linkedin.com/in/arthur1110/" target="_blank"><img src="./assets/documentação/readme/arthur.png" alt="Arthur Ventura" width="100"><br></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/giorgiascherer/" target="_blank"><img src="./assets/documentação/readme/gi.png" alt="Giorgia Scherer" width="100"><br></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/jvpenin/?locale=en" target="_blank"><img src="./assets/documentação/readme/penin.png" alt="João Victor Penin" width="100"><br></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/josehenrique-25568835a/" target="_blank"><img src="./assets/documentação/readme/ze.png" alt="José Sant Ana" width="100"><br></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/julia-jesus-bezerra-a872b5321/" target="_blank"><img src="./assets/documentação/readme/jj.png" alt="Júlia Bezerra" width="100"><br></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/matheus-martiniuk-879298401/" target="_blank"><img src="./assets/documentação/readme/mateus.png" alt="Matheus Martiniuk" width="100"><br></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/nathiele-laisa-de-mello-gon%C3%A7alves-2577a6288/" target="_blank"><img src="./assets/documentação/readme/nathi.png" alt="Nathiele Gonçalves" width="100"><br></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/victor-l-calderoni-081a05306/" target="_blank"><img src="./assets/documentação/readme/victor.png" alt="Victor Calderoni" width="100"><br></a></td>
    </tr>
  </table>
  <img src="./assets/documentação/readme/final.png" alt="PecSync e Inteli">
</div>

## Professores:

### Orientador

- [Marcelo Luiz do Amaral Gonçalves](https://www.linkedin.com/in/marcelo-gon%C3%A7alves-phd/)

### Instrutores

- [ Diogo Martins Gonçalves de Morais ](https://www.linkedin.com/in/diogo-martins-gon%C3%A7alves-de-morais-96404732/)
- [ Filipe Gonçalves de Souza Nogueira da Silva ](https://www.linkedin.com/in/filipe-gon%C3%A7alves-08a55015b/)
- [ Guilherme Henrique de Oliveira Cestari ](https://www.linkedin.com/in/gui-cestari/)
- [ Natalia Varela da Rocha Kloeckner ](https://www.linkedin.com/in/natalia-k-37a62052)
- [ Ovidio Lopes da Cruz Netto ](https://www.linkedin.com/in/ovidio-netto)

## Descrição

&ensp; A PecSync é uma aplicação web desenvolvida para a BrPec Agropecuária S.A., empresa do setor pecuário localizada no Mato Grosso do Sul, cujas operações de campo são organizadas em retiros distribuídos geograficamente. O projeto nasceu de um diagnóstico crítico: o controle diário das atividades ainda dependia de anotações manuscritas em boletas, que precisavam ser transportadas fisicamente até o escritório para redigitação manual em planilhas CSV/Excel, um fluxo lento, sujeito a erros e sem rastreabilidade.

&ensp; Esse modelo analógico gerava inconsistências frequentes entre os retiros, atrasava a consolidação dos dados e tornava a tomada de decisão da gerência reativa, baseada em informações fragmentadas ou desatualizadas. Somado a isso, as severas limitações de conectividade à internet no campo isolavam as equipes operacionais e dificultavam ainda mais o envio dos registros.

&ensp; A PecSync surge como resposta direta a esses desafios, com o objetivo de centralizar e digitalizar o fluxo informacional da operação pecuária. A plataforma permite que capatazes registrem eventos do rebanho, como nascimentos, mortes e transferências de animais, diretamente pelo sistema, eliminando o retrabalho de redigitação e reduzindo as ineficiências operacionais que comprometiam a gestão da empresa.

&ensp; O principal diferencial técnico da aplicação é o seu funcionamento offline: considerando a realidade das áreas rurais com conectividade instável, a PecSync foi arquitetada para operar sem acesso à internet, sincronizando os dados automaticamente assim que uma conexão for restabelecida. Essa característica garante a continuidade das atividades de campo sem depender de infraestrutura de rede, tornando a solução viável e confiável no contexto real da operação.

&ensp; A proposta de valor da PecSync vai além da simples automação de planilhas: ela reestrutura estrategicamente o fluxo de informações da BrPec, transformando registros dispersos em dados digitais organizados, acessíveis e rastreáveis desde sua origem. Com isso, a gerência passa a contar com uma base informacional consistente para tomar decisões mais ágeis e fundamentadas, alinhando a operação às demandas de digitalização e modernização do agronegócio brasileiro.

## Link de demonstração

&ensp; A demonstração em vídeo exibe o funcionamento da aplicação PecSync em ambiente local, com navegação pelos perfis de acesso, registro de eventos zootécnicos e comportamento offline com sincronização.

[link do youtube]

## Estrutura de pastas

&ensp; A organização principal do repositório é:

```text
.
├── assets/documentação # Imagens, diagramas e demais arquivos visuais usados na documentação
├── database_scripts/   # Scripts SQL e artefatos relacionados à modelagem do banco de dados
├── documentos/         # Web Application Document (WAD) e documentos complementares do projeto
├── src/                # Código-fonte da aplicação web e da API
└── README.md           # Guia introdutório do projeto
```

&ensp; Dentro de `src/`, a aplicação está separada entre backend, frontend e código compartilhado:

```text
src/
├── backend/        # API, regras de negócio, persistência, rotas e testes
│   ├── config/         # Arquivos de configuração do projeto
│   ├── controllers/    # Tratamento das requisições e respostas HTTP
│   ├── database/       # Configuração de conexão com o banco de dados
│   ├── models/         # Tipos e entidades do domínio
│   ├── repositories/   # Operações de persistência e consulta ao banco
│   ├── routes/         # Definição das rotas da API e das páginas
│   ├── services/       # Regras de negócio e coordenação dos fluxos
│   └── tests/          # Testes automatizados da aplicação
└── frontend/       # Templates EJS e arquivos públicos da interface
    ├── public/         # Arquivos estáticos servidos pelo Fastify
    │   ├── css/            # Folhas de estilo da aplicação
    │   ├── icons/          # Ícones da interface e do PWA
    │   ├── img/            # Imagens e recursos visuais
    │   └── js/             # Scripts JavaScript do cliente
    └── views/          # Páginas e partials EJS
        ├── auth/           # Telas de autenticação e login
        ├── desktop/        # Visões para perfis de acesso via desktop (Supervisor e Gerente)
        ├── mobile/         # Visões para perfis de acesso via mobile (Capataz e Infraestrutura)
        └── partials/       # Componentes reutilizáveis de layout
```

## Configuração para desenvolvimento e execução do código

&ensp; Esta seção descreve o passo a passo detalhado para baixar, configurar, executar e validar a aplicação PecSync em uma máquina local. Ao final, um avaliador externo deve conseguir subir o backend, acessar a interface, autenticar usuários de teste, consultar a documentação Swagger e executar a suíte automatizada.

### Pré-requisitos

- Git instalado para clonar o repositório.
- Node.js 24.13 ou superior, com `npm` habilitado.
- PostgreSQL 16 ou superior, local ou remoto. Também é possível usar um banco PostgreSQL hospedado no Supabase.
- Cliente SQL para executar a migration, recomendado o SQL Editor do Supabase.
- IDE recomendada: Visual Studio Code com extensões para TypeScript, ESLint e SQL.

### 1. Baixar o código

&ensp; Clone o repositório e acesse a pasta do projeto:

```sh
git clone https://git.inteli.edu.br/graduacao/2026-1b/t26/g05.git
cd g05
```

### 2. Instalar as dependências

&ensp; O projeto Node.js está dentro da pasta `src`, onde ficam o `package.json` e o `package-lock.json`. Por isso, depois de entrar na raiz do repositório clonado, acesse `src` antes de instalar as dependências:

```sh
cd src
npm install
```

### 3. Configurar variáveis de ambiente

&ensp; A aplicação carrega variáveis de ambiente a partir de um arquivo `.env` localizado dentro da pasta `src`. Para desenvolvimento local, crie um arquivo `.env` na pasta `src` e adicione as informações:

&ensp; Este é um projeto acadêmico, portanto o banco de dados utilizado durante o desenvolvimento pelo grupo não deve ser usado como padrão. Crie um banco de dados próprio no [Supabase](https://supabase.com/), abra o `SQL Editor`, copie o conteúdo da migration SQL disponibilizada em `database_scripts/migration.sql` e execute o script. Depois, copie a string fornecida pela plataforma em `Connection string` e atualize corretamente as variáveis `DATABASE_URL` e `DATABASE_URL_TEST` no arquivo `.env`.

&ensp; Recomendamos não utilizar caracteres especiais na senha do banco, como `@`, `#`, `%`, `&`, `:` ou `/`, pois eles precisam ser codificados na URL de conexão. Caso use algum caractere especial, copie a connection string diretamente do Supabase já com a senha codificada.

```env
DATABASE_URL=postgresql://postgres.[PROJECT_REF]:[SENHA_DO_BANCO]@aws-1-sa-east-1.pooler.supabase.com:5432/postgres
DATABASE_URL_TEST=postgresql://postgres.[PROJECT_REF]:[SENHA_DO_BANCO]@aws-1-sa-east-1.pooler.supabase.com:5432/postgres
PORT=3000
HOST=0.0.0.0
NODE_ENV=development

# Token JWT para autenticação
JWT_SECRET=troque_por_um_segredo_longo_e_aleatorio
JWT_EXPIRES_IN=15m
# Token para sessao/refresh
SESSION_SECRET=outro_segredo_longo_e_aleatorio
REFRESH_EXPIRES_IN=7d
```

&ensp; Descrição das variáveis:

- `DATABASE_URL`: string de conexão do banco usado pela aplicação em desenvolvimento.
- `DATABASE_URL_TEST`: string de conexão do banco usado pela suíte de testes.
- `[PROJECT_REF]`: identificador do projeto Supabase exibido na connection string.
- `[SENHA_DO_BANCO]`: senha definida para o banco no Supabase.
- `PORT`: porta HTTP da aplicação. O padrão do projeto é `3000`.
- `HOST`: host usado pelo Fastify. O padrão do projeto é `0.0.0.0`.
- `NODE_ENV`: ambiente de execução. Use `development` para rodar localmente e `test` para a suíte automatizada.
- `JWT_SECRET`: segredo usado para assinar e validar o token JWT de autenticação do usuário. Use um valor longo, aleatório e diferente do `SESSION_SECRET`.
- `JWT_EXPIRES_IN`: tempo de validade do token JWT de autenticação. No exemplo, `15m` significa 15 minutos.
- `SESSION_SECRET`: segredo usado para assinar e validar o token de sessão/refresh. Use um valor longo, aleatório e diferente do `JWT_SECRET`.
- `REFRESH_EXPIRES_IN`: tempo de validade do token de refresh. No exemplo, `7d` significa 7 dias.

### 4. Executar a aplicação

&ensp; Após instalar as dependências e configurar o arquivo `.env`, execute o servidor em modo de desenvolvimento dentro da pasta `src`:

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

&ensp; Com as dependências instaladas e o arquivo `.env` configurado, os testes automatizados podem ser executados dentro da pasta `src`:

```sh
npm test
```

&ensp; A suíte utiliza a variável `DATABASE_URL_TEST` para acessar o banco de testes. Caso essa variável não esteja configurada corretamente, os testes de integração podem falhar por erro de conexão com o banco de dados.

### 6. Validar os acessos pela interface

&ensp; Após iniciar a aplicação, acesse `http://localhost:3000/login` e selecione o perfil que deseja validar. A migration disponibilizada no projeto cria usuários iniciais para teste dos principais fluxos autenticados:

| Perfil         | Forma de acesso    | Dados para login                          | Redirecionamento esperado   |
| -------------- | ------------------ | ----------------------------------------- | --------------------------- |
| Supervisor     | Credencial e senha | `supervisor.carlos` / `supervisor123` | `/app/desktop/supervisor` |
| Gerente        | Credencial e senha | `gerente.fernanda` / `gerente123`     | `/app/desktop/gerente`    |
| Infraestrutura | Credencial e senha | `infra.ricardo` / `infra123`          | `/app/mobile/infra`       |
| Capataz        | Nome, sem senha    | `Marcelo`                               | `/app/mobile/capataz`     |

&ensp; Para validar o fluxo pela interface, é possível fazer login com cada perfil e confirmar se a aplicação redireciona para a área correspondente. Como este é um projeto acadêmico em formato de MVP, as credenciais de teste ficam documentadas de forma aberta para facilitar a avaliação. Em um ambiente de produção, essa estratégia não deve ser utilizada.

&ensp; Seguindo esses passos, o ambiente local fica preparado para instalar dependências, conectar ao banco Supabase, executar a aplicação, rodar a suíte de testes e validar os principais acessos do PecSync.

## Histórico de lançamentos

&ensp; * 0.5.0 — 26/06/2026 — Versão final: implementação de tokens e autenticação JWT, consolidação do banco de dados, refinamento da interface do usuário, execução de testes de usabilidade e atualização da documentação oficial.

&ensp; * 0.4.0 — 12/06/2026 — Segunda versão da aplicação web: consolidação dos endpoints, implementação do frontend, adoção do padrão PWA, adição de exportação e validação via Swagger, produção de testes automatizados, além do estudo de mercado e elaboração do plano de marketing.

&ensp; * 0.3.0 — 29/05/2026 — Primeira versão da aplicação web: desenvolvimento do backend inicial com quatro endpoints, implementação dos endpoints principais de acesso do usuário, documentação inicial com Swagger, testes de integração e de requisição com Postman. Desenvolvimento da arquitetura de solução com matriz de rastreabilidade, documentação da Web API, elaboração do protótipo de alta fidelidade e análise da solução mediante consultas SQL com lógica proposicional.

&ensp; * 0.2.0 — 15/05/2026 — Estruturação dos wireframes e modelagem do banco de dados: desenvolvimento dos diagramas de sequência, classes de domínio, modelo entidade-relacionamento, modelo relacional e modelo físico.

&ensp; * 0.1.0 — 30/04/2026 — Levantamento e entendimento do usuário e do negócio, com estruturação dos requisitos funcionais, requisitos não funcionais e regras de negócio.

## Licença

<a href="https://git.inteli.edu.br/graduacao/2026-1b/t26/g05.git">PecSync</a> © 2026 by <a href="https://git.inteli.edu.br/graduacao/2026-1b/t26/g05.git">INTELI</a>, <a href= "https://www.linkedin.com/in/arthur1110/" > Arthur Souza Ventura</a>, <a href= "https://www.linkedin.com/in/giorgiascherer/"> Giorgia Rigatti Scherer</a>, <a href= "https://www.linkedin.com/in/jvpenin/?locale=en"> João Victor Penin Caldeira</a>, <a href= "https://www.linkedin.com/in/josehenrique-25568835a/"> José Henrique Sant Ana Arruda</a>, <a href= "https://www.linkedin.com/in/julia-jesus-bezerra-a872b5321/"> Julia Jesus Bezerra</a>, <a href= "https://www.linkedin.com/in/matheus-martiniuk-879298401/"> Matheus Sedlacek Moana Martiniuk</a>, <a href= "https://www.linkedin.com/in/nathiele-laisa-de-mello-gon%C3%A7alves-2577a6288/"> Nathiele Laisa de Mello Gonçalves</a>, <a href= "https://www.linkedin.com/in/victor-l-calderoni-081a05306/"> Victor Lins Calderoni</a> is licensed under <a href="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0 International</a><img src="https://mirrors.creativecommons.org/presskit/icons/cc.svg" alt="" style="max-width: 1em;max-height:1em;margin-left: .2em;"><img src="https://mirrors.creativecommons.org/presskit/icons/by.svg" alt="" style="max-width: 1em;max-height:1em;margin-left: .2em;">
