# AGENTS.md — frontend Mais Papel

Vite + React 18 + TypeScript + shadcn/ui + Tailwind + TanStack Query. Fala com a API Spring Boot em
`../system-mais-papel/backend` (http://localhost:8081/api/v1). **Supabase não é mais usado em runtime.**

## Commands

- `npm i` — instala (prefira npm; o repo ainda tem `bun.lockb` legado).
- `npm run dev` — Vite em http://localhost:8080; a API precisa estar em http://localhost:8081/api/v1
  (sobrescreva com `VITE_API_URL` em `.env`; veja `.env.example`).
- `npm run build` / `npm run build:dev` — build Vite (sem `tsc`).
- `npx tsc --noEmit -p tsconfig.app.json` — typecheck (tsconfig leniente; não tighten sem pedido).
- `npm run lint` — ESLint.
- `npm run generate:api` — regenera `src/api/schema.d.ts` a partir de `openapi/mais-papel.openapi.json`.
  Para atualizar o spec: suba o backend e rode
  `curl http://localhost:8081/v3/api-docs -o openapi/mais-papel.openapi.json`.

## Arquitetura

- Entry: `src/main.tsx` → `src/App.tsx`. Providers: `QueryClientProvider > TooltipProvider > Sonner >
  AuthProvider > AppProvider > BrowserRouter`.
- `src/api/client.ts`: `apiFetch` (adiciona Bearer, `credentials: "include"`, retry único em 401 com
  refresh single-flight), `ApiError` (ProblemDetail), `apiDownload` (CSV), login/register/logout/me.
  Access token **somente em memória** (`setAccessToken`), nunca em localStorage.
- `src/api/endpoints.ts`: `productsApi`, `clientsApi` (inclui `updateStatus` → PATCH `/status`),
  `dashboardApi`, `reportsApi` (JSON + download CSV).
- `src/api/types.ts`: aliases sobre os tipos gerados pelo OpenAPI (`src/api/schema.d.ts`; não editar à mão).
- `src/api/mappers.ts`: converte DTOs ↔ modelos da UI (`BETEL|CORREIOS|TATUI` ↔ labels,
  `MONDAY|TUESDAY|WEDNESDAY` ↔ labels, `totalAmount`, comissão 8%, `isFinishedClient` = 5 flags).
- `AuthContext`: ao montar, chama `POST /auth/refresh` (cookie httpOnly) e `GET /auth/me`; login/register
  guardam o access token e buscam `/me`; logout chama `POST /auth/logout`. Refresh/logout exigem
  `X-Requested-With: XMLHttpRequest` (o client já envia). Cookie é `SameSite=Lax` em dev; em prod
  `None` + `Secure` (CORS com credenciais).
- `AppContext`: React Query keys `["products", user.id]` e `["clients", user.id]`; mutações invalidam
  as chaves e exibem toast com a mensagem da API. `updateStatus` exige `version` (409 = conflito;
  422 = pipeline fora de ordem).
- Telas: `ClientForm` monta `ClientRequestDTO` (endereço separado, enums, pacote; sem anexos);
  `ClientDetails` usa PATCH de status e mostra comissão 8%; `ReportsPage` usa `GET /reports` e
  `GET /reports/csv`; dashboard/clientes/produtos usam os endpoints de produtos/clientes.
- `src/models/types.ts` permanece como tipos da UI; a API é a fonte da verdade.

## Pendências / legado

- Anexos não existem na v1 (Fase 6). O SDK e os arquivos legados do Supabase foram removidos.
- Rota de edição de cliente continua inatingível (`/clientes/:clientId` renderiza `ClientDetails`).
- Duas sidebars/toggles no mobile; `index.html` tem tag `gptengineer.js` marcada para não remover.
- Sem testes automatizados no frontend; CI roda `tsc` + `npm run build`; smoke E2E foi feito com Chrome
  headless (login, dashboard, reload com refresh cookie, clientes, relatórios, produtos).
