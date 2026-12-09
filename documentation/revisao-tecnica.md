# Revisão técnica — Swagger e cache no IFKey

Este documento registra o que foi revisado, o que foi implementado, como usar e como explicar
as mudanças. Ele complementa o contrato (`documentation/contrato-api.md`) e o README do backend.

---

## 1. Resumo da revisão

O projeto já tinha uma base consistente: NestJS 11 + TypeORM + PostgreSQL, DTOs com
`class-validator`, tratamento global de erros, JWT/refresh com rotação, soft delete, paginação
padronizada e testes unitários/E2E cobrindo os fluxos críticos.

Os dois pontos abaixo do esperado para os encontros 24 e 25 foram atacados:

| Área | Antes | Depois |
|---|---|---|
| Swagger | Apenas `@ApiTags` nos controllers e `@ApiProperty` em 3 DTOs de administradores | Todas as rotas com operação, parâmetros, corpo, respostas de sucesso e erros reais; DTOs de resposta; `/docs-json`; Bearer por rota |
| Cache | Nenhum pacote ou uso de cache | Cache-aside em memória nas leituras de chaves, com TTL e invalidação nas escritas e no fluxo de empréstimo/devolução |

Nenhuma rota, payload ou regra de negócio mudou. O frontend continua consumindo o mesmo contrato.

---

## 2. Swagger / OpenAPI

### 2.1 Como acessar

- UI: `http://localhost:3000/docs`
- JSON OpenAPI: `http://localhost:3000/docs-json`
- Produção: `https://ifkey-api.onrender.com/docs`

Fluxo de uso:

1. Abra `POST /auth/suap` (ou `POST /auth/demo`, se habilitado) e execute com o código/credenciais.
2. Copie o `accessToken` da resposta.
3. Clique em **Authorize**, cole o token e confirme.
4. As rotas protegidas passam a enviar `Authorization: Bearer <token>`.
5. `persistAuthorization: true` mantém o token ao recarregar a página.

As rotas públicas (`POST /auth/suap`, `/auth/demo`, `/auth/refresh`, `/auth/logout` e
`GET /api`) estão sem o cadeado; as demais usam `@ApiBearerAuth()`.

### 2.2 O que foi documentado

- `@ApiOperation` com resumo e descrição de regra de negócio em todas as operações.
- `@ApiParam` nos `:id`, com exemplo.
- `@ApiCreatedResponse`, `@ApiOkResponse` e `@ApiNoContentResponse` com DTOs de resposta reais.
- `@ApiResponse` para os erros que cada rota realmente pode devolver (`400`, `401`, `403`, `404`,
  `409`, `413`, `502`) usando o schema único `ErroResponseDto`.
- DTOs de entrada e query com `@ApiProperty`/`@ApiPropertyOptional`, exemplos, enums, limites e
  defaults.
- `AtualizarChaveDto` passou a usar o `PartialType` de `@nestjs/swagger` (em vez de
  `@nestjs/mapped-types`) para que o Swagger herde as propriedades do DTO de criação.
- `main.ts` publica `/docs` e `/docs-json`, define título, descrição, tags, `customSiteTitle`,
  `persistAuthorization`, `displayRequestDuration` e filtro de busca.

Os DTOs de resposta ficam ao lado dos DTOs de entrada, em `respostas-*.dto.ts`, e os erros e a
paginação são compartilhados em `common/dto/`. O schema de erro é exatamente o devolvido pelo
`HttpExceptionFilter`:

```json
{ "statusCode": 404, "error": "Not Found", "message": "Chave não encontrada.", "code": "NAO_ENCONTRADO" }
```

### 2.3 Arquivos principais

- `backend/src/main.ts`
- `backend/src/common/dto/erro-response.dto.ts`
- `backend/src/common/dto/pagination-meta.dto.ts`
- `backend/src/auth/dto/respostas-auth.dto.ts`
- `backend/src/chaves/dto/respostas-chaves.dto.ts`
- `backend/src/solicitantes/dto/respostas-solicitantes.dto.ts`
- `backend/src/emprestimos/dto/respostas-emprestimos.dto.ts`
- `backend/src/administradores/dto/respostas-administradores.dto.ts`
- Controllers dos cinco módulos e `app.controller.ts`

---

## 3. Cache em memória

### 3.1 Por que cache-aside e por que só em chaves

O encontro 25 pede cache em memória com `@nestjs/cache-manager`, padrão cache-aside, TTL e
invalidação com `del` — Redis fica explicitamente fora do escopo. As leituras de chaves são as
mais frequentes na tela de atendimento e mudam pouco, então o ganho aparece sem risco de vazar
dados por perfil (a listagem de chaves é a mesma para todos os perfis).

Não entraram no cache:

- `GET /chaves?busca=...`: a busca livre criaria chaves de cache ilimitadas.
- `/emprestimos/historico` e `/emprestimos`: variam por usuário/perfil e por filtros de data.
- `/auth/me`: o guard já consulta o banco a cada requisição para validar o usuário ativo.

### 3.2 Arquitetura

```
Controller
   └─ ChavesService
        ├─ ChavesCacheService  ── CacheModule (in-memory, isGlobal)
        └─ Repository (PostgreSQL)

EmprestimosService ── ChavesCacheService (invalidação cruzada)
```

- `CacheModule.register({ isGlobal: true })` no `AppModule`.
- `ChavesCacheService` encapsula as chaves de cache, o TTL e a invalidação. Nenhum outro service
  usa `CACHE_MANAGER` diretamente.
- `ChavesService` consulta o cache antes do banco e grava depois da leitura (cache-aside).
- `EmprestimosService` invalida a chave afetada **depois** do commit da transação.

### 3.3 Chaves de cache e TTL

| Dado | Chave | TTL |
|---|---|---|
| Detalhe | `chaves:detalhe:{id}` | `CACHE_TTL_CHAVES_MS` (padrão `30000` ms) |
| Lista | `chaves:lista:v{versao}:page={p}:limit={l}:status={s}:ativo={a}` | mesmo TTL |

A lista inclui a versão (`v1`, `v2`, ...). Invalidar listas apenas incrementa a versão: as
entradas antigas deixam de ser encontradas e expiram sozinhas pelo TTL, sem varrer o cache.

### 3.4 Invalidação

| Operação | Invalidação |
|---|---|
| `POST /chaves` | listas (`invalidarListas`) |
| `PATCH /chaves/:id` | detalhe + listas (`invalidarChave`) |
| `DELETE /chaves/:id` | detalhe + listas |
| `POST /chaves/importacao` | listas |
| `POST /emprestimos` | detalhe + listas da chave emprestada |
| `PATCH /emprestimos/:id/devolucao` | detalhe + listas da chave devolvida |

A invalidação ocorre depois de `save`/commit. Assim, uma leitura imediatamente após a escrita
não devolve o valor antigo.

### 3.5 Limitações (e o que dizer sobre elas)

- O cache é **local ao processo**: reiniciar a API limpa tudo e múltiplas instâncias não
  compartilham entradas. Para produção com mais de uma réplica, o próximo passo seria Redis.
- O TTL de 30 s é curto de propósito: mesmo se alguma invalidação falhar, o dado velho dura pouco.
- A versão das listas é mantida em memória; se a API reiniciar, volta para `v1` e o cache está
  vazio de qualquer forma.
- Não há cache de busca livre para evitar crescimento sem limite de chaves.

### 3.6 Arquivos principais

- `backend/src/app.module.ts` — registro global do `CacheModule`.
- `backend/src/chaves/chaves-cache.service.ts` — cache-aside, TTL, versão de listas e invalidação.
- `backend/src/chaves/chaves.module.ts` — provê e exporta o serviço de cache.
- `backend/src/chaves/chaves.service.ts` — leituras com cache e invalidação nas escritas.
- `backend/src/emprestimos/emprestimos.service.ts` — invalidação após empréstimo/devolução.
- `backend/src/chaves/chaves-cache.service.spec.ts` — testes de hit/miss, TTL, versão e busca.
- `backend/test/fluxos.e2e-spec.ts` — prova de leitura cacheada e invalidação real.
- `backend/.env.example` — `CACHE_TTL_CHAVES_MS=30000`.

---

## 4. Como demonstrar e explicar

### 4.1 Roteiro de 5 minutos

1. **Abra o Swagger** (`/docs`) e mostre as tags, a descrição das rotas e o botão Authorize.
2. **Autentique** com `/auth/demo` (se habilitado) ou `/auth/suap` e execute `GET /chaves`.
3. **Mostre o cache no console**: a primeira leitura imprime `CACHE MISS`; repetir a mesma
   chamada imprime `CACHE HIT` e não vai ao banco.
4. **Prove a invalidação**: faça `PATCH /chaves/:id` alterando a descrição e repita o `GET`.
   O retorno já vem atualizado e o log mostra `CACHE INVALIDADO`.
5. **Prove a invalidação cruzada**: `POST /emprestimos` e depois `GET /chaves/:id`; o status vem
   `EMPRESTADA`. Faça a devolução e o status volta a `DISPONIVEL`.
6. **Feche com as limitações**: cache em memória, TTL de 30 s, invalidação pós-commit e o
   caminho natural para Redis se houver mais de uma instância.

### 4.2 Frases curtas para usar na apresentação

- "O cache é cache-aside: o service tenta o cache, se não achar vai ao banco e grava o resultado."
- "Toda escrita que muda a chave invalida o detalhe e as listas; empréstimo e devolução também,
  porque mudam `chave.status`."
- "A invalidação acontece depois do commit da transação, então não existe janela de leitura velha
  logo após a escrita."
- "A listagem usa uma versão no nome da chave; invalidar é incrementar a versão, e o TTL limpa o
  resto."
- "Não cacheamos busca livre para o cache não crescer sem limite."
- "É memória local: simples para a disciplina e correto para uma instância; com várias réplicas
  o próximo passo é Redis."

### 4.3 Perguntas prováveis

| Pergunta | Resposta |
|---|---|
| Por que não cachear tudo? | Só leituras frequentes e pouco voláteis compensam. Histórico e `/auth/me` variam por usuário/estado e trariam risco de dado desatualizado sem ganho claro. |
| Como evitar dado velho após editar? | `invalidarChave` remove o detalhe e incrementa a versão das listas depois do save/commit. |
| E se o cache e o banco divergirem? | O TTL de 30 s limita a divergência; a invalidação explícita cobre as mutações conhecidas. |
| Por que a versão da lista não é persistida? | Se a API reinicia, o cache está vazio; começar em `v1` é seguro. |
| Por que não Redis? | O encontro 25 define memória; Redis seria a evolução para múltiplas instâncias. |

---

## 5. Validação executada

```bash
cd backend
npm run lint     # ok
npm run build    # ok
npm test         # 19 suítes, 73 testes
DB_NAME=ifkey_e2e_cache THROTTLE_LIMIT=100000 npm run test:e2e
                 # 2 suítes, 37 testes (banco temporário, sem truncar o banco de dev)
curl localhost:3010/docs-json
                 # 22 paths, 47 schemas, Bearer nas rotas protegidas
```

O banco temporário `ifkey_e2e_cache` foi usado apenas para o E2E e pode ser descartado.
