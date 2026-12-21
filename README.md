# Mais Papel — Frontend

[![CI](https://github.com/flsouzadev/system-mais-papel-front/actions/workflows/ci.yml/badge.svg)](https://github.com/flsouzadev/system-mais-papel-front/actions/workflows/ci.yml)

Frontend em **React 18 + TypeScript + Vite** para a API [`mais-papel`](https://github.com/flsouzadev/mais-papel) — sistema de controle de vendas, produção e envios de uma papelaria. Consome a API Spring Boot com access token em memória e refresh em cookie `httpOnly`.

## Screenshots

| Dashboard | Relatórios |
|---|---|
| ![Dashboard](docs/screenshots/02-dashboard.png) | ![Relatórios](docs/screenshots/05-relatorios.png) |

Mais telas em [`docs/screenshots/`](docs/screenshots/) (login, clientes, detalhe do cliente, produtos) e no [README do backend](https://github.com/flsouzadev/mais-papel#screenshots).

## Stack

- React 18 + TypeScript + Vite
- TanStack Query (dados do servidor), React Router
- shadcn/ui + Tailwind CSS + lucide-react
- react-hook-form + zod
- Tipos gerados do OpenAPI (`openapi-typescript`)

## Funcionalidades

- Login e cadastro via API (`/auth/login`, `/auth/register`, `/auth/refresh`, `/auth/logout`, `/auth/me`), sem login social.
- Sessão resiliente: access token em memória; ao recarregar, o refresh token (cookie `httpOnly`) renova a sessão e `/auth/me` restaura o usuário.
- Dashboard com totais e progresso por método de envio.
- CRUD de produtos, clientes com múltiplas compras, endereço e dados de envio.
- Pipeline de status com versionamento (conflito 409 e etapa fora de ordem 422 são exibidos em toast).
- Relatórios por período e exportação CSV gerada pelo servidor.
- Comissão exibida em 8%; “finalizado” considera as 5 etapas.

## Como rodar

Pré-requisitos: Node 20+ e o backend rodando em `http://localhost:8081/api/v1` (veja o [README do backend](https://github.com/flsouzadev/mais-papel#como-rodar-localmente)).

```bash
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:8081/api/v1
npm run dev              # http://localhost:8080
```

No backend em perfil `dev`, use a conta de demonstração `demo@maispapel.local` / `demo12345` ou cadastre uma conta.

### Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Vite em http://localhost:8080 |
| `npm run build` | Build de produção em `dist/` |
| `npx tsc --noEmit -p tsconfig.app.json` | Typecheck |
| `npm run lint` | ESLint |
| `npm run generate:api` | Regenera `src/api/schema.d.ts` a partir de `openapi/mais-papel.openapi.json` |

Para atualizar o contrato OpenAPI, com o backend no ar:

```bash
curl http://localhost:8081/v3/api-docs -o openapi/mais-papel.openapi.json
npm run generate:api
```

## Arquitetura

```text
src/
├── api/
│   ├── client.ts       # fetch tipado: Bearer, credentials, refresh single-flight, ApiError, download
│   ├── endpoints.ts    # productsApi, clientsApi, dashboardApi, reportsApi
│   ├── mappers.ts      # DTO ↔ modelos da UI (enums, endereço, comissão 8%, finalizado)
│   ├── schema.d.ts     # tipos gerados do OpenAPI (não editar à mão)
│   └── types.ts        # aliases sobre os schemas gerados
├── context/
│   ├── AuthContext.tsx # sessão: restore via refresh cookie + /me, login, logout
│   └── AppContext.tsx  # React Query: produtos/clientes, mutações e status
├── pages/              # auth, dashboard, produtos, clientes, envios, finalizados, relatórios
└── components/         # UI (shadcn/ui + componentes do domínio)
```

### Fluxo de autenticação

1. `POST /auth/login` ou `/auth/register` → retorna `token` (access, 15 min) e define o cookie `refresh_token` (`HttpOnly`, `Path=/api/v1/auth`).
2. O access token fica **somente em memória**; `apiFetch` o envia no header `Authorization`.
3. Em `401`, o client chama `POST /auth/refresh` uma única vez (single-flight) com `credentials: "include"` e `X-Requested-With: XMLHttpRequest`, e repete a requisição original.
4. Ao recarregar a página, o `AuthProvider` usa o refresh cookie + `GET /auth/me` para restaurar a sessão.
5. `POST /auth/logout` revoga o refresh token no servidor e limpa o cookie.

Em produção (frontend e API em domínios diferentes), o backend usa `COOKIE_SECURE=true` e `COOKIE_SAME_SITE=None`; em desenvolvimento local, `Lax`.

### Relatórios e CSV

`ReportsPage` consulta `GET /reports?from=&to=` e baixa o CSV via `GET /reports/csv` com o access token; o download usa `Content-Disposition` retornado pela API.

## Deploy

### Vercel

1. Importe este repositório; framework **Vite** (build `npm run build`, output `dist`).
2. Variável de ambiente: `VITE_API_URL=https://<api>/api/v1`.
3. O [`vercel.json`](vercel.json) já configura o rewrite de SPA para `index.html`.

### Cloudflare Pages

- Build command `npm run build`, output `dist`, variável `VITE_API_URL`.
- O [`public/_redirects`](public/_redirects) já configura o fallback de SPA.

### Docker (VPS)

```bash
docker build --build-arg VITE_API_URL=https://api.seudominio.com/api/v1 -t mais-papel-front .
docker run -d -p 127.0.0.1:8080:80 --restart unless-stopped mais-papel-front
```

O container usa nginx com fallback de SPA (`nginx.conf`). Passo a passo completo de deploy (Neon + Render + Vercel/VPS) em [docs/deploy.md do backend](https://github.com/flsouzadev/mais-papel/blob/main/docs/deploy.md).

## Qualidade

- CI no GitHub Actions: `npm ci`, typecheck (`tsc --noEmit`) e `npm run build`.
- Smoke E2E manual com Chrome headless: login → dashboard → reload em `/clientes` (restauração via refresh cookie) → relatórios → produtos, sem erros de console.
- Ainda não há testes automatizados no frontend.

## Pendências conhecidas

- Anexos por cliente não existem na v1 (previstos para uma fase futura).
- A rota de edição de cliente continua inatingível (`/clientes/:clientId` renderiza detalhes).
- Duas sidebars/toggles no mobile; `index.html` tem uma tag `gptengineer.js` legada mantida intencionalmente.

---

Feito por [Flavio Lopes](https://github.com/flsouzadev) · Backend: [`mais-papel`](https://github.com/flsouzadev/mais-papel)
