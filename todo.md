# LinkCash - TODO

## Banco de Dados
- [x] Schema: users (id, openId, name, email, balance, totalEarnings, referralCode, role, createdAt, updatedAt)
- [x] Schema: short_links (id, userId, originalUrl, shortCode, title, clicks, validClicks, earnings, createdAt)
- [x] Schema: clicks (id, linkId, ipAddress, userAgent, referrer, isValid, earnings, createdAt)
- [x] Schema: withdrawals (id, userId, amount, status, requestedAt, approvedAt, rejectedAt)
- [x] Schema: settings (id, cpmValue, referralCommissionPercent, minimumWithdrawal, adBannerUrl, adBannerText, updatedAt)
- [x] Schema: referrals (id, referrerId, referredUserId, commissionEarned, createdAt)
- [x] Schema: fraud_attempts (id, ipAddress, linkId, reason, createdAt)
- [x] Gerar migrações com Drizzle
- [x] Executar migrações no banco de dados

## Backend - Autenticação e Usuários
- [x] Endpoint: upsertUser com dados de OAuth
- [x] Endpoint: getUserByOpenId
- [x] Endpoint: getUserById
- [x] Endpoint: promoteUserToAdmin (admin only)
- [x] Endpoint: getUserBalance
- [x] Endpoint: getUserStats (total links, total clicks, total earnings)

## Backend - Encurtamento de Links
- [x] Endpoint: createShortLink (validar URL, gerar shortCode, salvar no BD)
- [x] Endpoint: getShortLinksByUser (listar links do usuário autenticado)
- [x] Endpoint: getShortLinkDetails (estatísticas do link)
- [x] Endpoint: deleteShortLink (apenas dono ou admin)
- [x] Endpoint: updateShortLink (título, apenas dono ou admin)

## Backend - Redirecionamento e Cliques
- [x] Endpoint: redirectShortLink (/:shortCode) - redirecionar para página de anúncio
- [x] Lógica: registrar clique no banco
- [x] Lógica: validar clique contra fraude (IP, User-Agent, intervalo de tempo)
- [x] Lógica: calcular ganho baseado em CPM
- [x] Lógica: atualizar saldo do usuário se clique válido
- [x] Lógica: registrar tentativa de fraude se inválido

## Backend - Anti-Fraude
- [x] Validar: múltiplos cliques do mesmo IP em intervalo curto (máx 1 clique por 5 segundos)
- [x] Validar: User-Agent suspeito (bots conhecidos)
- [x] Validar: referrer válido (não vazio ou suspeito)
- [x] Registrar tentativas de fraude no banco
- [x] Endpoint: getFraudAttempts (admin only)

## Backend - Sistema de Indicação
- [x] Gerar referralCode único por usuário no cadastro
- [x] Endpoint: getReferralLink (retornar link de convite)
- [x] Lógica: ao novo usuário usar código de referência, criar registro em referrals
- [x] Lógica: calcular comissão do indicador sobre ganhos do indicado
- [x] Endpoint: getReferralStats (usuários indicados, comissões)
- [x] Endpoint: getReferralHistory

## Backend - Saques
- [x] Endpoint: requestWithdrawal (validar saldo mínimo, criar solicitação)
- [x] Endpoint: getUserWithdrawals (listar saques do usuário)
- [x] Endpoint: approveWithdrawal (admin only)
- [x] Endpoint: rejectWithdrawal (admin only, devolver saldo)
- [x] Endpoint: getAllWithdrawals (admin only)

## Backend - Configurações
- [x] Endpoint: getSettings (retornar CPM, comissão, mínimo de saque, banner)
- [x] Endpoint: updateSettings (admin only)
- [x] Lógica: carregar settings em cache ou variável global

## Backend - API Pública
- [x] Endpoint: POST /api/trpc/api.generateLink (apiKey, originalUrl, title)
- [x] Endpoint: POST /api/trpc/api.getStats (apiKey, shortCode)
- [x] Validar API key do usuário
- [x] Retornar shortCode, shortUrl, originalUrl, clicks, validClicks, earnings

## Backend - Testes
- [ ] Teste: createShortLink com URL válida
- [ ] Teste: validação de cliques contra fraude
- [ ] Teste: cálculo de ganhos por CPM
- [ ] Teste: sistema de indicação e comissões
- [ ] Teste: solicitação e aprovação de saques

## Frontend - Autenticação
- [x] Página: Login (redirect para Manus OAuth)
- [x] Página: Callback OAuth (processar resposta)
- [x] Lógica: armazenar estado de autenticação
- [x] Lógica: logout

## Frontend - Dashboard do Usuário
- [x] Página: Dashboard (visão geral)
  - [x] Card: saldo atual
  - [x] Card: total de cliques válidos
  - [x] Card: total de links criados
  - [x] Card: ganhos totais
  - [ ] Gráfico: histórico de ganhos (últimos 7 dias)
- [x] Página: Meus Links
  - [x] Listagem de links criados
  - [x] Botão: copiar link para clipboard
  - [x] Botão: visualizar estatísticas
  - [x] Botão: editar título
  - [x] Botão: deletar link
  - [x] Formulário: criar novo link (URL + título opcional)
- [x] Página: Indicações
  - [x] Exibir link de referência
  - [x] Botão: copiar link de referência
  - [x] Listagem: usuários indicados
  - [x] Coluna: comissões ganhas por indicado
  - [x] Total de comissões

## Frontend - Página de Anúncio
- [x] Página: /r/:shortCode
  - [x] Exibir banner/propaganda (carregado de settings)
  - [x] Contador regressivo (5-10 segundos)
  - [x] Botão "Continuar" (desabilitado até fim da contagem)
  - [x] Redirecionamento automático após contagem
  - [x] Design elegante com espaço para anúncio

## Frontend - Saques
- [x] Página: Saques
  - [x] Saldo disponível para saque
  - [x] Formulário: solicitar saque (valor, validar mínimo)
  - [x] Histórico: saques anteriores (data, valor, status)
  - [x] Status visual: pendente (amarelo), aprovado (verde), rejeitado (vermelho)

## Frontend - Painel Administrativo
- [x] Página: Admin Dashboard
  - [x] Gráfico: estatísticas gerais (total de usuários, links, cliques, ganhos)
  - [x] Card: valor atual de CPM
  - [x] Card: percentual de comissão de referência
  - [x] Card: mínimo de saque
- [x] Página: Gerenciar Usuários
  - [x] Listagem: todos os usuários
  - [x] Coluna: email, nome, saldo, role
  - [x] Ação: promover/rebaixar para admin
  - [x] Ação: visualizar estatísticas do usuário
- [ ] Página: Gerenciar Links
  - [ ] Listagem: todos os links
  - [ ] Coluna: usuário, URL original, código curto, cliques, ganhos
  - [ ] Filtro: por usuário, por data
- [x] Página: Gerenciar Saques
  - [x] Listagem: saques pendentes
  - [x] Ação: aprovar saque
  - [x] Ação: rejeitar saque
  - [ ] Histórico: saques aprovados/rejeitados
- [x] Página: Configurações
  - [x] Campo: CPM (valor por 1000 cliques)
  - [x] Campo: percentual de comissão de referência
  - [x] Campo: mínimo de saque
  - [ ] Campo: URL do banner de propaganda
  - [ ] Campo: texto do banner
  - [x] Botão: salvar configurações

## Frontend - Design System
- [x] Paleta de cores:
  - [x] Primária: Azul profundo (#1e3a8a ou similar)
  - [x] Secundária: Roxo (#7c3aed ou similar)
  - [x] Acentuada: Laranja (#f97316 ou similar)
  - [x] Neutros: Cinzas para backgrounds e borders
- [x] Tipografia:
  - [x] Body: Inter (já incluída)
  - [x] Títulos: Playfair Display (adicionar via Google Fonts)
- [x] Componentes:
  - [x] Botões com hover elegante
  - [x] Cards com sombras suaves
  - [x] Inputs com borders refinados
  - [x] Animações suaves em transições
- [x] Responsividade: mobile-first design
- [ ] Acessibilidade: WCAG 2.1 AA

## Frontend - Navegação
- [x] Layout: DashboardLayout para admin
- [x] Sidebar: links para Dashboard, Meus Links, Indicações, Saques
- [x] Sidebar Admin: links adicionais para Gerenciar Usuários, Links, Saques, Configurações
- [x] Header: logo, usuário logado, botão logout
- [x] Página inicial: landing page com CTA para login

## Integração e Testes
- [ ] Testar fluxo completo: login → criar link → clicar → receber ganho
- [ ] Testar anti-fraude: múltiplos cliques bloqueados
- [ ] Testar indicação: novo usuário com código de referência
- [ ] Testar saque: solicitar, aprovar, rejeitar
- [ ] Testar admin: alterar CPM, aprovar saques, gerenciar usuários
- [ ] Testar responsividade em mobile, tablet, desktop
- [ ] Testar API pública com curl/postman

## Deployment
- [ ] Criar checkpoint final
- [ ] Publicar projeto
- [ ] Gerar URL pública
