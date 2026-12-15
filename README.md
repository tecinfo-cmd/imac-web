# IMAC PREM — Aplicação web

[Repositório do imac-web](https://github.com/tecinfo-cmd/imac-web) · [API NestJS](https://github.com/tecinfo-cmd/imac-api)

## Arquitetura

O [imac-web](https://github.com/tecinfo-cmd/imac-web) usa Next.js 15.1.6, React 19 e TypeScript. O App Router em `src/app` organiza as páginas. As telas em `src/layouts` usam componentes compartilhados de `src/components`. Os hooks em `src/hooks` consultam a API com TanStack Query. As stores em `src/store` usam Zustand para estado local.

O middleware em `src/middleware.ts` direciona a navegação conforme o cookie de sessão. O cliente Axios em `src/api/index.ts` acrescenta o token Bearer às requisições quando disponível. A API é responsável pela autorização das operações.

```mermaid
flowchart LR
  P[App Router] --> T[Telas e componentes]
  T --> Z[Zustand]
  T --> H[Hooks e TanStack Query]
  H --> A[Axios] -->|HTTP| B[API NestJS]
  B --> D[(PostgreSQL e PostGIS)]
```

## Execução local

Com Node.js 20 ou superior e npm, inicie a API em uma porta diferente da aplicação web. Para uma API local na porta 3001, defina em `.env.local` antes de iniciar ou compilar o front:

```dotenv
NEXT_PUBLIC_API_HOST=http://localhost:3001/imac/api/v1/
```

Mantenha a barra final porque os hooks concatenam segmentos de rota. O valor é público e não deve conter credenciais. O acesso ao banco e às integrações do servidor fica na API.

```sh
npm ci
npm run dev
```

Acesse http://localhost:3000. Para validar a versão compilada, execute `npm run build` e depois `npm start`. O script `npm run lint` verifica as regras de código.
