# Plano de Execução e Cronograma — Freight SLA Monitor

> **Documento de acompanhamento do projeto:** checklist incremental para levar o **Freight SLA Monitor** do protótipo de front-end até uma aplicação full-stack completa, persistente e reproduzível.

## Como Usar Este Checklist

* Marque com **`[x]`** cada tarefa concluída diretamente no arquivo.
* Avance **uma fase por vez**, validando que o que foi feito funciona antes de abrir a próxima etapa.
* Ajuste os prazos conforme a sua disponibilidade semanal de estudo e desenvolvimento.

---

## Fase 0 — Base Limpa, Testes Iniciais e Versionamento

* [x] Estruturar diretórios principais (`frontend/`, `backend/`, `docker-compose.yml`).
* [x] Remover duplicidades de pastas (`torre-logistica/`) e estabilizar o servidor local do front-end.
* [x] Substituir dados operacionais por dados fictícios/genéricos no `frontend/src/App.tsx`.
* [x] Configurar `.gitignore` e `README.md`.
* [x] Realizar o primeiro envio (`git push`) do front-end para o repositório remoto.
* [x] Configurar suíte inicial de testes automatizados no front-end (`Vitest` + `React Testing Library`) e checagem de tipos (`tsc --noEmit`).
* [x] Configurar workflow de CI no Git (`.github/workflows/ci.yml`) e garantir `package-lock.json` / fallback de instalação para o pipeline passar verde no GitHub Actions.

---

## Fase 1 — Modelagem de Dados, Permissões Granulares e Banco de Dados

  * [x] Definir a stack do `backend/` e do banco de dados (`Python + FastAPI + SQLAlchemy + Alembic + PostgreSQL`).
  * [x] Modelar autenticação e controle de acesso granular:
  * [x] `users` e `roles` (`ADM`, `LOGISTICA`, `VENDEDOR`).
  * [x] `permissions` e `role_permissions` / `user_permissions` (permissões granulares por recurso e ação: ver, cadastrar/criar, editar, excluir, operar/disparar, exportar, administrar licenças).
  * [x] Regras de escopo/visibilidade (ex.: vendedor restrito aos próprios pedidos/entregas vs. visão operacional).
  * [x] Modelar entidades de cadastro, operação, fiscal e integrações:
  * [x] `carriers` (transportadoras, status ativo/inativo, contatos e configuração de integração).
  * [x] `requesters` (solicitantes / vendedores).
  * [x] `clients` (clientes/destinatários, endereço/CEP e flag/alerta de `CNPJ ROSA`).
  * [x] `packaging` (tipos/dimensões de caixas e embalagens).
  * [x] `holidays` (feriados nacionais sincronizados + estaduais/municipais/locais).
  * [x] `quotations` e `deliveries_sla` (cotações, disparos, status de rota, ocorrências e prazos).
  * [x] `invoices_danfe` (chave de acesso, número da NF-e, XML/PDF do DANFE e vínculo com cotação/entrega).
  * [x] `email_configs`, `email_logs` e `carrier_events` (configuração de e-mail por padrão/provedor, histórico de envios e eventos recebidos de transportadoras).
  * [x] Criar migrations iniciais (`Alembic`), script de *seed* (`app/db/seed.py`) com usuários de teste (`ADM`, `LOGISTICA`, `VENDEDOR`), permissões padrão e dados fictícios, e testes automatizados (`pytest`) no CI.

---

## Fase 2 — API Back-end, Autenticação, Permissões e Regras de Negócio

* [ ] Subir a base do `backend/` com variáveis de ambiente (`.env` e `.env.example`).
* [ ] Implementar login, senha criptografada, sessão/token e middleware de autorização por **permissão granular** (não apenas por nome de cargo).
* [ ] Implementar endpoints de gestão de usuários e licenças (`ADM` definindo perfis e permissões granulares).
* [ ] Implementar CRUD completo de Transportadoras, Solicitantes/Vendedores, Clientes (`CNPJ ROSA`), Embalagens e Feriados.
* [ ] Implementar fluxo de **Nova Cotação & Disparo** e **Monitoramento de Entregas** respeitando permissões e escopo do perfil (ex.: `VENDEDOR` abrindo cotação, vendo resultados e acompanhando suas entregas; `LOGISTICA` operando o fluxo completo).
* [ ] Implementar cálculo de prazos/SLA (dias úteis/corridos, feriados, atrasos, entregas do dia e contagem regressiva).
* [ ] Escrever e rodar testes automatizados para regras de SLA, permissões granulares e endpoints do back-end.

---

## Fase 3 — Integrações Externas (CEP, Feriados, Transportadoras, E-mail e API Fiscal/DANFE)

* [ ] Integrar **API de CEP** para autopreenchimento de endereço com fallback manual.
* [ ] Integrar **API de Feriados Nacionais** (ex.: BrasilAPI) para sincronização anual + suporte a feriados estaduais/municipais.
* [ ] Implementar **endpoint/adaptador para receber informações de sistemas de transportadoras** (com autenticação, normalização de status e log de payloads/erros).
* [ ] Implementar **serviço padrão de e-mail** (iniciando com configuração Gmail/SMTP e estrutura extensível para outros provedores) para comunicação e envios automáticos, com registro de histórico.
* [ ] Implementar **integração fiscal / captura automática de DANFE** (via API fiscal/consulta de NF-e/DANFE ou integração com o sistema emissor/XML/PDF) vinculando documentos à operação e tratando falhas.
* [ ] Mapear e validar importação da planilha de controle (`CONTROLE DE COTACAO - 2026.xlsx`) mantendo arquivos reais fora do Git.
* [ ] Cobrir integrações e importação com testes automatizados (usando mocks/fixtures para serviços externos).

---

## Fase 4 — Integração Front-end ↔ Back-end, Permissões na UI e Fluxos por Perfil

* [ ] Criar tela de login e controle de sessão no `frontend/`.
* [ ] Esconder/bloquear menus, botões e ações conforme as permissões granulares do usuário logado (`ADM`, `LOGISTICA`, `VENDEDOR`).
* [ ] Criar visão/gestão de licenças e permissões no módulo `ADM`.
* [ ] Adaptar experiência de `VENDEDOR` (solicitar cotação, ver resultados e acompanhar entregas) e `LOGISTICA` (operação completa, disparos, ocorrências, SLA, cadastros, e-mails e DANFEs).
* [ ] Conectar **Visão Geral / KPIs**, **Nova Cotação & Disparo**, **Monitoramento de Entregas**, **Cadastros** e **Relatórios & Análises** à API real.
* [ ] Integrar autopreenchimento de CEP, sincronização de feriados, visualização/download de DANFE e histórico de e-mails.
* [ ] Adicionar estados de *loading*, feedback visual de sucesso, mensagens de erro claras e exportação CSV conectada aos dados persistidos.
* [ ] Expandir testes de interface para cobrir fluxos por perfil e estados principais.

---

## Fase 5 — Docker, Documentação Final e Entrega

* [ ] Configurar `docker-compose.yml` para banco de dados, `backend/` e `frontend/` (e serviços auxiliares necessários).
* [ ] Testar subida limpa do ambiente com `docker compose up` e validar fluxo ponta a ponta.
* [ ] Revisar segurança (senhas, tokens, credenciais de e-mail/API fiscal, CORS, validação de entrada e arquivos sensíveis).
* [ ] Atualizar `README.md` com arquitetura, perfis/permissões, integrações e instruções de execução.
* [ ] Garantir que toda a suíte de testes e builds passe no pipeline do Git antes do fechamento da etapa e fazer `git push`.

---

## Cronograma Sugerido (Ajustável ao Seu Ritmo)

| Etapa | Janela Estimada | Meta de Conclusão |
| :--- | :--- | :--- |
| **Fase 0** | Concluída | Front-end limpo, CI verde no Git e versionado |
| **Fase 1** | Semana 1 | Banco modelado (RBAC/permissões, operação, fiscal/DANFE, integrações) + seed |
| **Fase 2** | Semanas 1–2 | Login, permissões granulares, CRUD, SLA e testes da API |
| **Fase 3** | Semanas 2–3 | CEP, feriados, API transportadoras, e-mail padrão (Gmail/SMTP) e DANFE |
| **Fase 4** | Semanas 3–4 | Front-end integrado por permissão, persistente e com exportação CSV |
| **Fase 5** | Semana 4 | `docker-compose.yml` rodando + `README.md` atualizado |

---

## Anotações e Decisões Técnicas

* **Stack escolhida para o `backend/`:** Python 3.12 + FastAPI + SQLAlchemy 2.0 + Alembic + PostgreSQL 16 (testes com Pytest)
* **Estratégia fiscal / captura de DANFE:** *(preencher aqui: API fiscal, consulta de NF-e/DANFE, integração com emissor/XML/PDF)*
* **Padrão de e-mail da logística:** *(preencher aqui: serviço padrão/SMTP com configuração inicial Gmail e suporte a outros provedores)*
* **Formato de entrada de dados das transportadoras:** *(preencher aqui: webhook/API REST, payload padrão, autenticação)*
* **Regra de contagem de prazo/SLA (dias corridos vs. dias úteis + feriados):** *(preencher aqui)*