# Freight SLA Monitor — Torre de Controle Logístico

> **Projeto de Estudo:** Aplicação desenvolvida com fins de estudo prático de arquitetura full-stack, modelagem de processos logísticos (cotações de frete fracionado, disparo para transportadoras e monitoramento de SLA/entregas) e organização de código em monorepo.

## Objetivo do Estudo

Este projeto explora a digitalização e estruturação de um fluxo operacional de cotações e acompanhamento de entregas em cargas fracionadas, abrangendo:

* Centralização de indicadores operacionais (KPIs) e foco de atenção diária.
* Fluxo de nova cotação e disparo para transportadoras.
* Acompanhamento de rotas em andamento, prazos e ocorrências.
* Cadastros base (transportadoras com status ativo/inativo, solicitantes/vendedores, clientes com alerta `CNPJ ROSA`, embalagens e feriados).
* Visualização analítica e exportação de dados em CSV.
* Organização gradual do repositório para futura integração com back-end e banco de dados via Docker.

## Linguagens, Tecnologias e Ferramentas Utilizadas

* **Linguagens:** TypeScript, JavaScript, HTML5, CSS3.
* **Front-end:** React, Vite.
* **Estilização e Ícones:** Tailwind CSS (`@tailwindcss/vite`), Lucide React (`lucide-react`).
* **Ambiente de Execução e Versionamento:** Node.js, npm, Git.
* **Infraestrutura / Próximas Camadas:** Estrutura prevista para `backend/` e `docker-compose.yml`.

## Estrutura do Repositório

```text
freight-sla-monitor/
├── backend/              # Pasta reservada para API e regras de negócio (próxima etapa)
├── frontend/             # Aplicação web em React + TypeScript + Vite
│   ├── public/           # Arquivos estáticos públicos
│   ├── src/              # Código-fonte da interface (App.tsx, index.css, main.tsx)
│   ├── index.html        # Documento HTML base
│   ├── package.json      # Scripts e dependências do front-end
│   ├── tsconfig*.json    # Configurações do TypeScript
│   └── vite.config.ts    # Configuração do Vite e plugins
├── docker-compose.yml    # Orquestração de serviços (em preparação)
├── .gitignore            # Regras de exclusão de arquivos do Git
└── README.md             # Documentação do projeto

## O Que Foi Configurado no Front-end

1. **Projeto React + TypeScript com Vite:** estruturado dentro de `frontend/` com scripts de desenvolvimento (`npm run dev`) e build (`npm run build`).
2. **Tailwind CSS v4 via plugin do Vite:**
   * Instalação de `tailwindcss` e `@tailwindcss/vite` como dependências de desenvolvimento.
   * Registro do plugin `tailwindcss()` no `frontend/vite.config.ts`.
   * Importação `@import "tailwindcss";` no `frontend/src/index.css` e importação desse CSS no `frontend/src/main.tsx`.
3. **Biblioteca de Ícones:** instalação de `lucide-react` para os ícones de navegação, status, alertas e ações.
4. **Módulos da Interface (`frontend/src/App.tsx`):**
   * Navegação lateral agrupada em **Operação** (*Visão Geral / KPIs*, *Nova Cotação & Disparo*, *Monitoramento de Entregas*), **Cadastros** (*Transportadoras*, *Solicitantes / Vendedores*, *Clientes & CNPJ ROSA*, *Caixas & Feriados*) e **Inteligência** (*Relatórios & Análises*).
   * Cartões de KPI e blocos de atenção operacional (rotas em atraso com dias vencidos, entregas previstas para hoje e rotas ativas em contagem regressiva).
   * Exportação de dados em formato CSV e massa inicial de teste com dados fictícios para demonstração.

## Como Executar Localmente

No terminal, acesse a pasta `frontend/` e instale as dependências:

```bash
cd frontend
npm install