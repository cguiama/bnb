# Bardos&Bruxas — Roadmap & Issues (epics, stories, tasks)

## Epic: MVP POS Básico
- Story: Criar API de autenticação
  - Task: Implementar endpoint POST /auth/login
  - Task: Configurar Prisma e migrations
- Story: Tela POS responsiva
  - Task: Criar layout com botões grandes de produtos
  - Task: Captura de scanner de código de barras
- Story: Fluxo de pedido e fechamento
  - Task: Endpoint POST /orders
  - Task: Endpoint PATCH /orders/:id/close (chama serviço fiscal)

## Epic: Integração Fiscal
- Story: Microserviço fiscal local (stubs)
  - Task: Criar serviço que simula impressão fiscal para homologação
  - Task: Documentar instalação de drivers

## Epic: Estoque e Relatórios
- Story: Módulo de estoque
  - Task: Endpoints de entradas e saídas
  - Task: Ajuste automático por venda
- Story: Relatórios diários
  - Task: Endpoint GET /reports/sales

## Epic: Preparação para Venda (SaaS)
- Story: Multi-tenant
  - Task: Escolher modelo (schemas vs tenant_id)
  - Task: Criar painel admin para clientes

## Tasks operacionais
- CI/CD: configurar GitHub Actions (backend + frontend)
- Docker: criar imagens e compose para desenvolvimento
- QA: testes unit e integração para fluxos críticos
