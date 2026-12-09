# Contrato da API — IFKey

> **Status:** implementado — reflete a API atual
> **Issue:** [#8 — Definir contrato de rotas da API](https://github.com/matheusxz9/IFKey/issues/8)
> **Última atualização:** 2026-12-09
>
> Este documento define o contrato HTTP entre frontend e backend. A fonte viva é o
> **Swagger** em `http://localhost:3000/docs` (UI) e `http://localhost:3000/docs-json`
> (OpenAPI em JSON); mudanças no código devem ser refletidas aqui.

---

## 1. Visão geral

| Item | Definição |
|---|---|
| Base URL (dev) | `http://localhost:3000/api` (porta configurável via `PORT`; prefixo global `/api` aplicado) |
| Formato | JSON (`application/json; charset=utf-8`) |
| Datas | ISO 8601 com offset — ex.: `2026-09-10T14:30:00-03:00` (persistir em UTC no banco) |
| Nomenclatura | `camelCase` nos payloads (mapeamento para o `snake_case` do DER na §8) |
| Autenticação | `Authorization: Bearer <JWT>` — login SUAP/OAuth2 + refresh token (ver §5.2) |
| CORS | Liberado para a origem do frontend em desenvolvimento (ex.: `http://localhost:5173`) |

## 2. Enums

| Enum | Valores |
|---|---|
| `TipoSolicitante` | `ALUNO`, `PROFESSOR`, `SERVIDOR` |
| `StatusChave` | `DISPONIVEL`, `EMPRESTADA` |
| `StatusEmprestimo` | `EMPRESTADA`, `DEVOLVIDA` |
| `PerfilAdministrador` | `ADMINISTRADOR`, `GESTOR`, `SOLICITANTE` |

> `ADMINISTRADOR` e `GESTOR` são papéis de administrador (com `login`); `SOLICITANTE`
> é o perfil efetivo de quem se autentica pela matrícula (ver §5.2).

## 3. Listagem e paginação

Todas as rotas de listagem aceitam:

| Query param | Tipo | Default | Descrição |
|---|---|---|---|
| `page` | int ≥ 1 | `1` | Página |
| `limit` | int (1–100) | `20` (admins: `10`) | Itens por página |

Resposta padrão de listagem:

```json
{
  "data": [],
  "meta": { "page": 1, "limit": 20, "total": 57, "totalPages": 3 }
}
```

> Exceção: `GET /administradores` mantém o formato legado
> `{ "data": [], "total": 0, "page": 1, "limit": 10, "totalPages": 0 }`.

## 4. Formato de erro

Padrão do NestJS + campo `code` estável (para o frontend tratar sem depender da mensagem):

```json
{
  "statusCode": 409,
  "error": "Conflict",
  "message": "Chave LAB-01 já está emprestada",
  "code": "CHAVE_INDISPONIVEL"
}
```

Erro de validação (`class-validator`), HTTP 400:

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": ["nome não pode ser vazio", "tipo deve ser ALUNO, PROFESSOR ou SERVIDOR"],
  "code": "VALIDACAO"
}
```

Excesso de requisições (`@nestjs/throttler`), HTTP 429:

```json
{
  "statusCode": 429,
  "error": "Too Many Requests",
  "message": "ThrottlerException: Too Many Requests",
  "code": "LIMITE_REQUISICOES"
}
```

## 5. Endpoints

### 5.1 Resumo

| Método | Rota | Auth (perfis) | Descrição |
|---|---|---|---|
| POST | `/auth/suap` | público | Troca o `code` do SUAP por tokens (JWT + refresh) |
| POST | `/auth/refresh` | público | Renova o par de tokens a partir do `refreshToken` |
| POST | `/auth/logout` | público | Revoga o `refreshToken` (idempotente) |
| GET | `/auth/me` | autenticado | Dados do usuário autenticado (admin ou solicitante) |
| GET | `/solicitantes` | ADMIN, GESTOR, SOLICITANTE | Lista solicitantes (filtros: `nome`, `matricula`, `tipo`, `ativo`) |
| GET | `/solicitantes/:id` | ADMIN, GESTOR, SOLICITANTE | Detalhe do solicitante |
| POST | `/solicitantes` | ADMIN, GESTOR | Cadastra solicitante |
| PATCH | `/solicitantes/:id` | ADMIN, GESTOR | Atualiza solicitante (parcial) |
| DELETE | `/solicitantes/:id` | ADMIN, GESTOR | Inativa solicitante (soft delete) |
| POST | `/solicitantes/importacao/previa` | ADMIN, GESTOR | Prévia de CSV sem gravar |
| POST | `/solicitantes/importacao` | ADMIN, GESTOR | Confirma linhas revisadas do CSV |
| GET | `/chaves` | ADMIN, GESTOR, SOLICITANTE | Lista chaves (filtros: `status`, `ativo`, `busca`) |
| GET | `/chaves/:id` | ADMIN, GESTOR, SOLICITANTE | Detalhe da chave |
| POST | `/chaves` | ADMIN, GESTOR | Cadastra chave |
| PATCH | `/chaves/:id` | ADMIN, GESTOR | Atualiza chave (parcial) |
| DELETE | `/chaves/:id` | ADMIN, GESTOR | Inativa chave (soft delete) |
| POST | `/chaves/importacao/previa` | ADMIN, GESTOR | Prévia de CSV sem gravar |
| POST | `/chaves/importacao` | ADMIN, GESTOR | Confirma linhas revisadas do CSV |
| POST | `/emprestimos` | ADMIN, GESTOR, SOLICITANTE | Registra empréstimo |
| PATCH | `/emprestimos/:id/devolucao` | ADMIN, GESTOR, SOLICITANTE | Registra devolução |
| POST | `/emprestimos/:id/repasses` | SOLICITANTE responsável atual | Repassa responsabilidade a outro solicitante ativo |
| GET | `/emprestimos` | ADMIN, GESTOR, SOLICITANTE | Lista empréstimos (filtro `status`, `solicitanteId`, `chaveId`) |
| GET | `/emprestimos/historico` | ADMIN, GESTOR, SOLICITANTE | Histórico (filtros `de`, `ate`, `solicitanteId`, `chaveId`) |
| GET | `/emprestimos/:id` | ADMIN, GESTOR, SOLICITANTE | Detalhe do empréstimo |
| GET | `/administradores` | ADMIN, GESTOR | Lista administradores (filtros: `nome`, `login`, `perfil`, `ativo`) |
| GET | `/administradores/:id` | ADMIN, GESTOR | Detalhe do administrador |
| POST | `/administradores` | ADMIN | Cadastra administrador |
| PATCH | `/administradores/:id` | ADMIN | Atualiza administrador (parcial) |
| DELETE | `/administradores/:id` | ADMIN | Inativa administrador (soft delete) |
| POST | `/administradores/:id/converter-solicitante` | ADMIN | Inativa o administrador e o cadastra como solicitante |

> Todas as rotas (exceto `/auth/suap`, `/auth/refresh` e `/auth/logout`) exigem
> `Authorization: Bearer <JWT>`; os perfis são checados por rota (coluna Auth). `401 NAO_AUTENTICADO`
> sem token válido/expirado ou quando o usuário do token foi inativado/removido;
> `403 SEM_PERMISSAO` quando o perfil não tem permissão.

> **Solicitante escopado:** quando o autenticado é `SOLICITANTE`, ele opera apenas sobre si
> mesmo — `POST /emprestimos` ignora o `solicitanteId` enviado (usa o próprio id) e
> `GET /emprestimos` e `GET /emprestimos/historico` retornam os registros em que participou
> (o filtro `solicitanteId` da query é ignorado). O detalhe de terceiros responde `403`;
> a devolução exige que seja o responsável atual.

> **Atenção NestJS:** declarar `GET /emprestimos/historico` **antes** de `GET /emprestimos/:id`,
> senão `historico` é interpretado como `:id`.

### 5.2 Auth — SUAP (OAuth2) + JWT

O `ADMINISTRADOR` **não possui senha**; o login é feito pelo SUAP (OAuth2). O backend troca o
`code` recebido no callback por um **access token** (JWT, 15 min) e um **refresh token** opaco
(7 dias, rotativo — cada rotação renova o prazo).

```
POST /auth/suap
{ "code": "<authorization code do SUAP>" }

200 OK
{
  "accessToken": "<jwt>",
  "refreshToken": "<token opaco>",
  "user": {
    "id": 1,
    "nome": "João Souza",
    "tipo": "admin",
    "login": "joao.souza",
    "perfil": "ADMINISTRADOR"
  }
}
```

- Resolução da identidade no SUAP: o backend extrai da conta SUAP um conjunto de identificadores
  (`identificacao`, `matricula` — no nível raiz ou dentro de `vinculo` — e a parte antes do `@` dos
  e-mails). Procura primeiro por `login` (administrador ativo); se não houver, por `matrícula`
  (solicitante ativo). Sem cadastro ativo correspondente → `403 SEM_PERMISSAO`.
- O `login` do administrador corresponde ao usuário do SUAP (`identificacao`, normalmente a parte
  antes do `@`); `matricula` é o número retornado pelo SUAP.

```http
POST /auth/demo
{ "login": "demo.admin", "senha": "<senha configurada no servidor>" }
```

`200 OK` → mesmo formato de `POST /auth/suap` (access token, refresh token e `user`).

- Acesso de demonstração para avaliação, independente do SUAP. Perfis disponíveis: `demo.admin`
  (`ADMINISTRADOR`), `demo.gestor` (`GESTOR`) e `demo.solicitante` (`SOLICITANTE`).
- As senhas vêm das variáveis `DEMO_ADMIN_PASSWORD`, `DEMO_GESTOR_PASSWORD` e
  `DEMO_SOLICITANTE_PASSWORD`; o recurso só existe com `DEMO_LOGIN_ENABLED=true`.
- Desabilitado → `404 NAO_ENCONTRADO`. Credenciais inválidas, perfil demo ausente ou inativo →
  `403 SEM_PERMISSAO`. Body ausente/inválido → `400 VALIDACAO`.
- Enquanto o recurso está desabilitado, tokens e refresh tokens de perfis demo também são
  recusados.
- Contas demo não podem criar, atualizar, converter ou inativar administradores
  (`403 SEM_PERMISSAO`).
- Os perfis e dados de exemplo são criados pela migration `SeedDemo`; o frontend só exibe o
  formulário com `VITE_DEMO_LOGIN_ENABLED=true`.

- `POST /auth/refresh` (público, `200 OK`) — body `{ "refreshToken": "<token>" }` → novo par
  `{ accessToken, refreshToken, user }`. O token é rotativo: o refresh apresentado é **revogado** e
  o novo token pertence à mesma **família** de sessão. Token inválido/expirado →
  `403 SEM_PERMISSAO`; body ausente/inválido → `400 VALIDACAO`.
  - Reutilização de um token já rotacionado dentro de **10 segundos** é tratada como renovação
    concorrente (abas simultâneas) e retorna `403 SEM_PERMISSAO` sem revogar a família.
  - Reutilização após essa janela retorna `403 REFRESH_TOKEN_REUTILIZADO` e revoga todos os
    refresh tokens ativos da família; o novo token dessa família também deixa de valer.
- `POST /auth/logout` (público, `200 OK`) — body `{ "refreshToken": "<token>" }` → revoga a
  **família** do token apresentado e devolve `{ "message": "Logout realizado com sucesso." }`.
  O logout é serializado com renovações concorrentes da mesma família: um token criado por uma
  rotação em andamento também é revogado.
  Não exige access token: token desconhecido, já revogado ou expirado também retorna `200`
  (operação idempotente). Body ausente/inválido → `400 VALIDACAO`.
- `GET /auth/me` (autenticado):
  - admin → `{ "id": 1, "nome": "...", "login": "...", "perfil": "ADMINISTRADOR", "tipo": "admin" }`
  - solicitante → `{ "id": 5, "nome": "...", "matricula": "...", "perfil": "SOLICITANTE", "tipo": "solicitante" }`
- Toda rota autenticada confere no banco se o usuário do JWT continua ativo. Token de usuário
  inativado/removido → `401 NAO_AUTENTICADO` (mesmo antes do JWT expirar).
- No login, o frontend gera um `state` aleatório, guarda-o em `sessionStorage` e exige que o
  callback o devolva exatamente igual; callback sem `state` ou com valor divergente é rejeitado.
- Rotas protegidas exigem `Authorization: Bearer <JWT>`; `401 NAO_AUTENTICADO` sem token/expirado.

### 5.3 Solicitantes

**Objeto `Solicitante`:**

```json
{
  "id": 1,
  "nome": "Maria Silva",
  "tipo": "ALUNO",
  "matricula": "2024112345",
  "contato": "maria.silva@estudante.if.edu.br",
  "ativo": true
}
```

**`GET /solicitantes`** — filtros: `nome` (busca parcial), `matricula` (exata — usada no form de
empréstimo), `tipo`, `ativo` (opcional; se omitido traz ativos **e** inativos), `page`, `limit`.
Ordenação: `nome` asc.

**`POST /solicitantes`**

```json
{ "nome": "Maria Silva", "tipo": "ALUNO", "matricula": "2024112345", "contato": "maria.silva@estudante.if.edu.br" }
```

- `201` → objeto criado (`ativo` default `true`)
- `400 VALIDACAO` · `409 MATRICULA_DUPLICADA`
- `409 IDENTIFICADOR_DUPLICADO` quando a `matricula` coincide com o `login` de um administrador (mesma pessoa com dois cadastros)
- Limites: `nome` 120, `matricula` 30 e `contato` 120 caracteres. Os três são `trim`ados;
  valor vazio após o trim → `400 VALIDACAO`.

**`PATCH /solicitantes/:id`** — qualquer subconjunto de `nome`, `tipo`, `matricula`, `contato`, `ativo`.
`contato` aceita `null` para limpar o valor (necessário para solicitantes importados sem contato).
Ao alterar a `matricula`, valem as mesmas regras de unicidade (`MATRICULA_DUPLICADA` / `IDENTIFICADOR_DUPLICADO`).
Solicitante responsável atual por empréstimo ativo não pode ser inativado (`409 RECURSO_COM_EMPRESTIMO_ATIVO`).

**`DELETE /solicitantes/:id`**

- `204` e `ativo = false` (soft delete)
- `404 NAO_ENCONTRADO` · `409 RECURSO_COM_EMPRESTIMO_ATIVO`

### 5.4 Chaves

**Objeto `Chave`:**

```json
{
  "id": 3,
  "codigo": "LAB-01",
  "descricao": "Chave do Laboratório de Informática 1",
  "localizacao": "Bloco A — Sala 12",
  "status": "DISPONIVEL",
  "dataCadastro": "2026-09-01T10:00:00-03:00",
  "ativo": true
}
```

**`GET /chaves`** — filtros: `status`, `ativo` (opcional; se omitido traz ativos **e** inativos),
`busca` (todas as palavras informadas, em qualquer ordem — `codigo`/`descricao`/`localizacao`),
`page`, `limit`. Ordenação: `codigo` asc.

- Consultar disponibilidade (UC1): `GET /chaves?status=DISPONIVEL`

> **Cache:** `GET /chaves` (sem `busca`) e `GET /chaves/:id` usam cache em memória com TTL de
> 30 s (`CACHE_TTL_CHAVES_MS`). Criar, atualizar ou inativar chave, bem como emprestar ou
> devolver, invalidam as entradas afetadas — a leitura imediatamente após a escrita já reflete
> o novo estado. Cada instância da API mantém seu próprio cache.

**`POST /chaves`**

```json
{ "codigo": "LAB-01", "descricao": "Chave do Laboratório de Informática 1", "localizacao": "Bloco A — Sala 12" }
```

- `201` → `status` sempre inicia como `DISPONIVEL`
- `400 VALIDACAO` · `409 CODIGO_CHAVE_DUPLICADO`
- Limites: `codigo` 20, `descricao` 120 e `localizacao` 120 caracteres. Os três são `trim`ados;
  valor vazio após o trim → `400 VALIDACAO`.

**`PATCH /chaves/:id`** — `codigo`, `descricao`, `localizacao`, `ativo`.
`status` **não é editável** por aqui: é alterado apenas pelo fluxo de empréstimo/devolução.

**`DELETE /chaves/:id`** — `204` (soft delete) · `409 RECURSO_COM_EMPRESTIMO_ATIVO`.

### 5.5 Empréstimos

**Objeto `Emprestimo` (resposta):**

```json
{
  "id": 10,
  "solicitante": { "id": 1, "nome": "Maria Silva", "matricula": "2024112345", "tipo": "ALUNO" },
  "chave": { "id": 3, "codigo": "LAB-01", "descricao": "Chave do Laboratório de Informática 1" },
  "administrador": { "id": 1, "nome": "João Souza" },
  "responsavelAtual": { "id": 1, "nome": "Maria Silva", "matricula": "2024112345", "tipo": "ALUNO" },
  "devolvidoPor": null,
  "dataHoraEmprestimo": "2026-09-10T14:30:00-03:00",
  "dataHoraDevolucao": null,
  "status": "EMPRESTADA",
  "observacoes": "Devolver até as 18h"
}
```

> `administrador` é quem registrou o empréstimo (extraído do JWT). Quando o próprio
> `SOLICITANTE` registra para si não há administrador associado e o campo vem `null`
> (`id_administrador_registro` é anulável).
>
> `solicitante` é sempre o solicitante original; `responsavelAtual` é quem está com a chave e
> muda a cada repasse. `devolvidoPor` é `null` enquanto o empréstimo está ativo e, após a
> devolução, identifica quem devolveu: `{ "tipo": "SOLICITANTE", ...solicitante }` ou
> `{ "tipo": "ADMINISTRADOR" | "GESTOR", "id", "nome", "login" }`. `repasses` aparece apenas no
> detalhe (`GET /emprestimos/:id`) e na resposta do repasse.

**`POST /emprestimos`**

```json
{ "solicitanteId": 1, "chaveId": 3, "observacoes": "Devolver até as 18h" }
```

- `201` → empréstimo criado; `administrador` vem do JWT (`null` quando quem registra é o próprio
  `SOLICITANTE`); `dataHoraEmprestimo` = agora (servidor);
  `chave.status` → `EMPRESTADA` na mesma transação
- `400 VALIDACAO` · `404 NAO_ENCONTRADO` (solicitante/chave)
- `409 CHAVE_INDISPONIVEL` (chave emprestada ou inativa)
- `409 SOLICITANTE_INATIVO`
- `observacoes` tem limite de 255 caracteres e é `trim`ada
- para `SOLICITANTE`, o `solicitanteId` do body é ignorado (usa o próprio)

**`PATCH /emprestimos/:id/devolucao`**

```json
{ "observacoes": "Devolvida em bom estado" }
```

(body opcional)

- `200` → empréstimo com `status = DEVOLVIDA`, `dataHoraDevolucao` = agora (servidor),
  `devolvidoPor` preenchido; `chave.status` → `DISPONIVEL` na mesma transação
- `404 NAO_ENCONTRADO` · `403 SEM_PERMISSAO` (quando `SOLICITANTE` não é o responsável atual)
  · `409 EMPRESTIMO_JA_DEVOLVIDO`
- `observacoes` tem limite de 255 caracteres e é `trim`ada

**`POST /emprestimos/:id/repasses`** (apenas o `SOLICITANTE` responsável atual)

```json
{ "solicitanteId": 7, "observacoes": "Troca de turno" }
```

- `201` → detalhe atualizado com `responsavelAtual` = destinatário, `repasses` com o novo registro
  (`origem`, `destino`, `dataHora`, `observacoes`) e `chave.status` inalterado (`EMPRESTADA`)
- `400 VALIDACAO` (destinatário igual ao responsável atual ou corpo inválido)
- `403 SEM_PERMISSAO` (quem não é o responsável atual; `ADMINISTRADOR`/`GESTOR` não repassam)
- `404 NAO_ENCONTRADO` (empréstimo ou destinatário)
- `409 SOLICITANTE_INATIVO` · `409 EMPRESTIMO_JA_DEVOLVIDO`

Depois do repasse, o solicitante original continua vendo o empréstimo, mas somente o novo
responsável pode devolvê-lo ou repassá-lo. Não há endpoint para desfazer o repasse.

**`GET /emprestimos`** — filtros: `status` (`EMPRESTADA`/`DEVOLVIDA`), `solicitanteId`, `chaveId`, `page`, `limit`.
Ordenação padrão: `dataHoraEmprestimo` desc.

- Empréstimos ativos: `GET /emprestimos?status=EMPRESTADA`
- Para `SOLICITANTE`, retorna os empréstimos em que ele é solicitante original, responsável atual
  ou origem/destino de algum repasse; o filtro `solicitanteId` da query é ignorado.

**`GET /emprestimos/historico`** — traz todos os empréstimos: primeiro os ativos (`EMPRESTADA`),
depois os `DEVOLVIDA`; dentro de cada grupo, `dataHoraEmprestimo` desc.
Filtros: `de`, `ate` (inclusivos; aceitam `YYYY-MM-DD` ou data ISO — sobre `dataHoraEmprestimo`),
`solicitanteId`, `chaveId`. Para autenticado `SOLICITANTE`, vale a mesma visão por participação
de `GET /emprestimos`.

**`GET /emprestimos/:id`** — detalhe com `responsavelAtual`, `devolvidoPor` e `repasses` ·
`404 NAO_ENCONTRADO` · `403 SEM_PERMISSAO` (empréstimo de terceiros, quando `SOLICITANTE`).

### 5.6 Administradores

**Objeto `Administrador`:**

```json
{ "id": 2, "nome": "João Souza", "login": "joao.souza", "perfil": "GESTOR", "ativo": true }
```

**`GET /administradores`** (ADMIN, GESTOR) — filtros: `nome`, `login` (busca parcial), `perfil`,
`ativo` (opcional), `page`, `limit` (default `10`). Ordenação: `nome` asc.

**`GET /administradores/:id`** (ADMIN, GESTOR) — detalhe do administrador.
- `404 NAO_ENCONTRADO` se o id não existir.

**`POST /administradores`** (apenas ADMIN)

```json
{ "nome": "João Souza", "login": "joao.souza", "perfil": "GESTOR" }
```

- `201` → objeto criado (`ativo` default `true`)
- `400 VALIDACAO` · `409 LOGIN_DUPLICADO` (unicidade case-insensitive)
- `409 IDENTIFICADOR_DUPLICADO` quando o `login` coincide com a `matricula` de um solicitante
- `perfil` aceita apenas `ADMINISTRADOR` ou `GESTOR`

**`PATCH /administradores/:id`** (apenas ADMIN) — subconjunto de `nome`, `perfil`, `ativo`
(`perfil` só aceita `ADMINISTRADOR`/`GESTOR`).
- `409 ULTIMO_ADMINISTRADOR` se a alteração deixaria o sistema sem nenhum `ADMINISTRADOR` ativo.

**`DELETE /administradores/:id`** (apenas ADMIN) — `204` (soft delete, `ativo = false`).
- `404 NAO_ENCONTRADO` se o id não existir.
- `409 ULTIMO_ADMINISTRADOR` se for o último `ADMINISTRADOR` ativo.

**`POST /administradores/:id/converter-solicitante`** (apenas ADMIN)

```json
{ "tipo": "SERVIDOR", "matricula": "2024112345", "contato": "joao.souza@ifrn.edu.br" }
```

- `matricula` opcional (default: o `login` do administrador); `contato` opcional
- `201` → `Solicitante` criado (`ativo = true`) **e** o administrador inativado (`ativo = false`)
- `400 VALIDACAO` · `404 NAO_ENCONTRADO`
- `409 MATRICULA_DUPLICADA` (já existe solicitante com a matrícula)
- `409 IDENTIFICADOR_DUPLICADO` (matrícula pertence a outro administrador)
- `409 ULTIMO_ADMINISTRADOR` (não é possível converter o último administrador ativo)

> O `login` do administrador corresponde ao login do SUAP (parte antes do `@`).

## 6. Regras de negócio

1. **Uma chave, um empréstimo ativo:** não é possível criar empréstimo para chave com `status = EMPRESTADA`.
2. **Transação:** criar empréstimo/devolução e atualizar `chave.status` acontecem juntos (rollback em falha).
3. **Datas são do servidor:** `dataHoraEmprestimo` e `dataHoraDevolucao` nunca vêm do cliente.
4. **Soft delete:** exclusões de chave/solicitante/administrador apenas setam `ativo = false` (histórico preservado).
5. **Unicidade:** `chave.codigo` e `solicitante.matricula` são únicos (case-insensitive);
   `administrador.login` também é único (case-insensitive) → `LOGIN_DUPLICADO`.
6. **Bloqueio de inativação:** chave/solicitante com empréstimo `EMPRESTADA` não pode ser
   inativado; no solicitante, vale também quando ele é o responsável atual por repasse.
7. **Perfis:** `ADMINISTRADOR`/`GESTOR` gerenciam chaves e solicitantes (e `ADMINISTRADOR` também
   administradores); empréstimo pode ser registrado por `ADMINISTRADOR`, `GESTOR` ou
   `SOLICITANTE` (este apenas para si). A devolução é permitida a `ADMINISTRADOR`/`GESTOR` em
   qualquer empréstimo ativo e ao `SOLICITANTE` somente quando ele é o responsável atual.
8. **Datas coerentes:** `dataHoraDevolucao`, quando existir, nunca é anterior a `dataHoraEmprestimo`
   (constraint `CK_EMPRESTIMO_DATAS` do DER).
9. **Solicitante escopado:** autenticado como `SOLICITANTE` cria empréstimo apenas para si,
   vê os empréstimos em que participou (como solicitante original, responsável atual ou
   origem/destino de repasse), só devolve quando é o responsável atual e só repassa nessa condição.
10. **Unicidade entre entidades:** `solicitante.matricula` e `administrador.login` representam a
    mesma pessoa no SUAP — colisão em qualquer sentido (solicitante com matrícula igual a um login
    de administrador, ou administrador com login igual a uma matrícula de solicitante) é bloqueada
    → `409 IDENTIFICADOR_DUPLICADO`.
11. **Salvaguarda do último administrador:** o sistema nunca pode ficar sem nenhum `ADMINISTRADOR`
    ativo — inativar, rebaixar para `GESTOR` ou converter o último `ADMINISTRADOR` ativo
    → `409 ULTIMO_ADMINISTRADOR`.

## 7. Códigos de status

| HTTP | Quando |
|---|---|
| 200 | GET/PATCH com sucesso; `POST` de auth (`/auth/suap`, `/auth/refresh`, `/auth/logout`) |
| 201 | POST de recurso com sucesso |
| 204 | DELETE com sucesso |
| 400 | Payload inválido (`VALIDACAO`) |
| 401 | Token ausente/inválido ou usuário inativo (`NAO_AUTENTICADO`) |
| 403 | Perfil sem permissão (`SEM_PERMISSAO`) ou refresh token reutilizado (`REFRESH_TOKEN_REUTILIZADO`) |
| 404 | Recurso inexistente (`NAO_ENCONTRADO`) |
| 409 | Conflito de estado/unicidade (ver `code` na §4) |
| 413 | Arquivo de importação acima de 2 MB (`VALIDACAO`) |
| 429 | Limite de requisições por IP (`LIMITE_REQUISICOES`) |
| 500 | Erro inesperado |

Códigos `409` possíveis: `MATRICULA_DUPLICADA`, `CODIGO_CHAVE_DUPLICADO`, `LOGIN_DUPLICADO`,
`IDENTIFICADOR_DUPLICADO`, `CHAVE_INDISPONIVEL`, `SOLICITANTE_INATIVO`, `EMPRESTIMO_JA_DEVOLVIDO`,
`RECURSO_COM_EMPRESTIMO_ATIVO`, `ULTIMO_ADMINISTRADOR`.

Códigos `403` possíveis: `SEM_PERMISSAO`, `REFRESH_TOKEN_REUTILIZADO` (reutilização de refresh
token fora da janela de concorrência).

## 8. Mapeamento DER → API

> Fonte: [DER físico atualizado do IFKey](diagrams/DER_IFKey_Atualizado.svg)

| DER (coluna) | API (campo) |
|---|---|
| `administrador.id` | `id` |
| `administrador.login` | `login` |
| `administrador.perfil` | `perfil` |
| `solicitante.id` | `id` |
| `solicitante.matricula` | `matricula` |
| `chave.id` | `id` |
| `chave.data_cadastro` | `dataCadastro` |
| `emprestimo.id` | `id` |
| `emprestimo.id_solicitante` | request: `solicitanteId` · response: `solicitante` (resumo) |
| `emprestimo.id_responsavel_atual` | response: `responsavelAtual` (resumo) |
| `emprestimo.id_solicitante_devolvedor` | response: `devolvidoPor` com `tipo: "SOLICITANTE"` |
| `emprestimo.id_administrador_devolvedor` | response: `devolvidoPor` com `tipo` do perfil real |
| `emprestimo.id_chave` | request: `chaveId` · response: `chave` (resumo) |
| `emprestimo.id_administrador_registro` | response: `administrador` (extraído do JWT; `null` quando o próprio solicitante registra) |
| `emprestimo.data_hora_emprestimo` | `dataHoraEmprestimo` |
| `emprestimo.data_hora_devolucao` | `dataHoraDevolucao` |
| `emprestimo.status` | `status` |
| `emprestimo_repasse.id_emprestimo` | detalhe: `repasses[]` do empréstimo |
| `emprestimo_repasse.id_solicitante_origem` | `repasses[].origem` (resumo) |
| `emprestimo_repasse.id_solicitante_destino` | `repasses[].destino` (resumo) |
| `emprestimo_repasse.data_hora` | `repasses[].dataHora` |
| `emprestimo_repasse.observacoes` | `repasses[].observacoes` |

## 9. Decisões

| # | Decisão | Definição | Status |
|---|---|---|---|
| 1 | Estratégia de auth (SUAP vs senha local) — [#1](https://github.com/matheusxz9/IFKey/issues/1) | SUAP + JWT (+ refresh token) | Resolvido (§5.2) |
| 2 | `camelCase` vs `snake_case` nos payloads | `camelCase` | Resolvido |
| 3 | Embutir resumos relacionados vs só IDs | Embutir (evita N+1 no frontend) | Resolvido |
| 4 | Paginação | `page`/`limit` + `meta` (§3) | Resolvido |
| 5 | Soft delete | Sim (§6.4) | Resolvido |
| 6 | Prefixo global `/api` | Sim | Resolvido |
| 7 | Campo `code` estável nos erros | Sim (§4) | Resolvido |
| 8 | RBAC com 3 perfis (`ADMINISTRADOR`/`GESTOR`/`SOLICITANTE`) | Sim (§5.1, §6.7) | Resolvido |
| 9 | Quem registra a devolução — [#35](https://github.com/matheusxz9/IFKey/issues/35) | Responsável atual (solicitante) ou administrador/gestor; o devolvedor fica registrado | Resolvido |

## 10. Fluxos de exemplo

**Empréstimo (UC2):**

```
POST /emprestimos
Authorization: Bearer <jwt>
{ "solicitanteId": 1, "chaveId": 3 }

201 Created
{ "id": 10, "status": "EMPRESTADA", "dataHoraEmprestimo": "2026-09-10T14:30:00-03:00", ... }
```

**Devolução (UC8):**

```
PATCH /emprestimos/10/devolucao
Authorization: Bearer <jwt>
{ "observacoes": "Devolvida em bom estado" }

200 OK
{ "id": 10, "status": "DEVOLVIDA", "dataHoraDevolucao": "2026-09-10T17:05:00-03:00", ... }
```

**Chaves disponíveis (UC1):**

```
GET /chaves?status=DISPONIVEL&limit=50
Authorization: Bearer <jwt>

200 OK
{ "data": [ { "id": 3, "codigo": "LAB-01", "status": "DISPONIVEL", ... } ], "meta": { ... } }
```

## 10.1 Importação CSV e repasse de responsabilidade

`POST /solicitantes/importacao/previa` e `POST /chaves/importacao/previa` recebem `multipart/form-data` com campo `arquivo`. Aceitam CSV UTF-8 (com ou sem BOM) delimitado por `;` ou `,`, até 2 MB e 5.000 registros de dados, com cabeçalho. A prévia não grava. Solicitantes exigem `nome`, `tipo`, `matricula` e aceitam `contato` opcional (vazio vira `null`); chaves exigem `codigo`, `descricao`, `localizacao`.

Resposta da prévia: `{ "total": 1, "resumo": { "novos": 1, "duplicados": 0, "erros": 0 }, "linhas": [{ "linha": 2, "dados": {}, "status": "NOVO", "mensagens": [] }] }`. Os status possíveis são `NOVO`, `DUPLICADO` e `ERRO`; `linha` é a linha física do arquivo (o cabeçalho é a linha 1). Erros de leitura (arquivo vazio, UTF-8 inválido, cabeçalho ausente/duplicado, mais de 5.000 registros) respondem `400 VALIDACAO`; arquivo acima de 2 MB responde `413 VALIDACAO`; perfis diferentes de `ADMINISTRADOR`/`GESTOR` respondem `403 SEM_PERMISSAO`.

`POST /solicitantes/importacao` e `POST /chaves/importacao` recebem JSON `{ "linhas": [{ "linha": 2, ...campos }] }` com até 5.000 linhas. Revalidam todos os dados no servidor. Se houver `ERRO`, nada é gravado e a resposta traz `criados: 0`, `ignorados: 0` e `ocorrencias` apenas com os erros. Sem erros, os duplicados são ignorados e reportados. A resposta é `{ "total": 1, "criados": 1, "ignorados": 0, "erros": 0, "ocorrencias": [] }`. Cada ocorrência informa `linha`, `status` (`IGNORADO` ou `ERRO`), `identificador` e `mensagens`. Novas chaves entram como `DISPONIVEL`.

`POST /emprestimos/:id/repasses` recebe `{ "solicitanteId": 7, "observacoes": "opcional" }` e retorna `201` com o detalhe atualizado. Apenas o solicitante responsável atual pode repassar um empréstimo ativo para outro solicitante ativo. O repasse é imediato e mantém a chave emprestada. O detalhe inclui `responsavelAtual`, `devolvidoPor` e `repasses` ordenados; as listas incluem `responsavelAtual` e `devolvidoPor`, sem o histórico completo. Solicitantes veem empréstimos dos quais participaram como solicitante original, responsável atual ou origem/destino de repasse; somente o responsável atual pode devolver. Administrador e gestor podem devolver qualquer empréstimo e o perfil real do devolvedor fica registrado.

Erros do repasse: `400 VALIDACAO` para destinatário igual ao responsável ou corpo inválido; `403 SEM_PERMISSAO` para outros usuários; `404 NAO_ENCONTRADO` para empréstimo ou destinatário ausente; `409 EMPRESTIMO_JA_DEVOLVIDO` ou `409 SOLICITANTE_INATIVO` conforme o caso. Solicitante responsável por empréstimo ativo não pode ser inativado (`409 RECURSO_COM_EMPRESTIMO_ATIVO`).

## 11. Ordem de implementação sugerida

1. Config TypeORM + entidades + migrations ([#6](https://github.com/matheusxz9/IFKey/issues/6), [#9](https://github.com/matheusxz9/IFKey/issues/9)–[#12](https://github.com/matheusxz9/IFKey/issues/12))
2. Auth ([#22](https://github.com/matheusxz9/IFKey/issues/22))
3. CRUD `/solicitantes` ([#19](https://github.com/matheusxz9/IFKey/issues/19))
4. CRUD `/chaves` ([#18](https://github.com/matheusxz9/IFKey/issues/18))
5. Empréstimo/devolução ([#13](https://github.com/matheusxz9/IFKey/issues/13), [#14](https://github.com/matheusxz9/IFKey/issues/14), [#20](https://github.com/matheusxz9/IFKey/issues/20))
6. Consultas/histórico ([#15](https://github.com/matheusxz9/IFKey/issues/15)–[#17](https://github.com/matheusxz9/IFKey/issues/17))
7. Swagger ([#21](https://github.com/matheusxz9/IFKey/issues/21)) — passa a ser a fonte viva do contrato

> **Para o frontend:** os exemplos JSON deste documento podem ser usados diretamente como mocks/fixtures.
