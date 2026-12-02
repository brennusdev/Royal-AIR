# Elevare · evolução pessoal

Aplicação em desenvolvimento para acompanhar estudos, hábitos e desenvolvimento pessoal com apoio de uma conversa contextual com IA. O produto nasceu como uma plataforma de evidências técnicas e está evoluindo para um assistente pessoal de evolução: ele ajuda a transformar relatos e registros em pequenos próximos passos, sem substituir médicos, nutricionistas, psicólogos ou outros profissionais.

> **Status importante:** o MVP possui chat persistido e integração opcional com provedor compatível de IA, além de fallback local. O processamento externo exige consentimento explícito e não representa diagnóstico, terapia ou avaliação profissional. MFA completo, auditoria operacional, worker de exclusão, backups, monitoramento e deploy ainda precisam de validação externa. Não use dados reais sensíveis neste ambiente.

## Visão rápida para estudar

- `apps/web`: interface React. [App.tsx](apps/web/src/App.tsx) organiza a página e [WellbeingPanel.tsx](apps/web/src/features/wellbeing/WellbeingPanel.tsx) mostra o check-in e o chat demonstrativo.
- `apps/api`: API Fastify. [app.ts](apps/api/src/app.ts) registra plugins, autenticação e rotas.
- `packages/shared`: schemas e tipos compartilhados entre frontend e backend.
- `prisma/schema.prisma`: modelos do PostgreSQL; migrations versionam alterações do banco.
- `docker-compose.yml`: executa PostgreSQL, Mailpit, migrações, API e frontend.
- `docs/`: decisões, arquitetura, segurança e estado de implementação.

O produto não promete emprego, diagnóstico, peso ideal ou resultado clínico. Uma recomendação deve ser vista como orientação geral e sempre respeitar o contexto e o consentimento da pessoa.

## O que o MVP faz

O MVP é a primeira versão pequena, funcional e testável do produto. Ele não tenta analisar a vida inteira da pessoa de uma vez. A primeira experiência combina:

1. **Conta e privacidade:** cadastro, confirmação por e-mail, login, logout e recuperação de senha.
2. **Perfil:** informações básicas e preferências do usuário.
3. **Check-in:** horas de sono, energia e minutos de foco.
4. **Chat contextual:** espaço para relatar como a pessoa está e receber um próximo passo pequeno. As mensagens são persistidas pela API; o provedor externo é opcional, depende de consentimento e possui fallback local. Não há diagnóstico.
5. **Estudos:** trilhas demonstrativas, etapas e progresso autorrelatado.
6. **Portfólio e desafios:** registros privados de práticas, projetos e rascunhos.

### Como usar a interface

1. Suba o projeto seguindo [Instalação e execução](#instalação-e-execução).
2. Abra `http://localhost:5173`.
3. Crie uma conta e confirme o e-mail pelo Mailpit em `http://localhost:8025`.
4. Entre na conta e explore perfil, trilhas, desafios e evidências.
5. Use o painel de acompanhamento para registrar sono/energia/foco e conversar com o assistente.
6. O histórico do chat e os check-ins são carregados da API; se a API estiver indisponível, a interface informa a falha sem apagar o texto local.

### Como interpretar o acompanhamento

- Um registro isolado não prova uma tendência; compare vários dias.
- O painel serve para reflexão e planejamento, não para pontuar o valor da pessoa.
- Relações entre sono, energia, foco e estudos só devem ser tratadas como hipóteses até serem validadas com mais dados.
- Sintomas, sofrimento emocional, questões alimentares ou decisões de saúde exigem um profissional qualificado.

## Estado atual

A especificação do produto está em `docs/implementation-status.md`. A interface HTML antiga em `Backend/` e o script MySQL em `BancoDeDados/banco.sql` são protótipos legados; a aplicação nova está sendo construída em `apps/web`, `apps/api`, `packages/shared` e `prisma/`.

Cadastro de candidato, confirmação de e-mail, login/logout, recuperação de senha por e-mail, edição do próprio perfil, trilhas autorrelatadas e desafios fictícios com rascunho/envio privado já têm uma implementação inicial. A plataforma continua em desenvolvimento: oferece exportação JSON e controles preparados para MFA TOTP, auditoria, retenção e exclusão assíncrona; as rotas/UI de MFA e o worker de exclusão ainda precisam ser integrados e operados. Avaliação por avaliadores, perfis para recrutadores e fluxos de contratação permanecem pendentes. A integração Vercel está preparada em código, mas nenhum deployment foi criado. Não use dados reais; consulte [o estado e os limites](docs/implementation-status.md).

## Trilhas de estudo

A área autenticada oferece duas trilhas demonstrativas: fundamentos de backend e frontend. Cada uma apresenta um objetivo, etapas ordenadas, justificativa, atividade prática e estimativa de tempo. A pessoa escolhe uma trilha, acompanha o progresso e marca as etapas conforme estuda. O progresso é autorrelatado: não mede domínio, não é uma avaliação profissional e não garante emprego ou qualquer resultado “100%”. O catálogo e a integração com PostgreSQL ainda precisam de validação em runtime.

O portfólio privado permite registrar práticas ou projetos em texto, opcionalmente com um link HTTP(S), e remover os próprios registros. Eles são identificados como autorrelatados e não são verificados por avaliadores. Desafios demonstrativos exibem critérios antes do início e aceitam abordagem em texto e link HTTP(S); rascunhos e envios ficam privados e ainda não são avaliados. Não inclua segredos, dados sensíveis, código confidencial ou conteúdo de terceiros. Revisão profissional e compartilhamento permanecem pendentes.

## Stack

- Node.js 24 LTS e npm workspaces.
- React, TypeScript e Vite no frontend.
- Fastify, TypeScript, Zod e REST no backend.
- PostgreSQL com Prisma.
- Vitest para testes.

As versões instaladas ficam fixadas no `package-lock.json`; as restrições de Node estão no `package.json`.

## Pré-requisitos

- Node.js 24.13 ou superior na linha 24.x e npm 11.
- Docker Desktop com Compose para executar o conjunto completo local. Sem Docker, configure PostgreSQL e SMTP acessíveis pela API no `.env`.

## Instalação e execução

1. Copie `.env.example` para `.env` e ajuste a URL do banco se necessário.
2. Instale as dependências: `npm ci`.
3. Inicie toda a aplicação: `docker compose up --build`.
4. Acesse `http://localhost:5173`; API em `http://localhost:3000`; caixa de e-mail de desenvolvimento em `http://localhost:8025`.

O Compose inicia PostgreSQL, aplica migrações pendentes e então inicia API e frontend. O Mailpit recebe os e-mails de confirmação e redefinição localmente; nenhuma mensagem é enviada a endereços externos. O banco mantém dados no volume `postgres_data`.

Para executar API e frontend pelo npm em vez de contêineres, inicie `db` e `mailpit` com `docker compose up -d db mailpit`, execute `npm run db:setup` e depois `npm run dev`.

O endpoint `GET /api/v1/health` verifica se a API está ativa; `GET /api/v1/health/ready` também testa o banco. A especificação OpenAPI está em `GET /api/v1/openapi.json`.

## Fluxo técnico: do navegador ao banco

1. O React renderiza `App` e os componentes de cada funcionalidade.
2. O frontend chama endpoints `/api/v1/...` com `fetch` e cookies de sessão.
3. O Fastify recebe a requisição, valida o corpo com Zod e verifica a sessão.
4. Os módulos de rota delegam operações aos stores Prisma, em vez de espalhar SQL pela aplicação.
5. O Prisma traduz as operações para PostgreSQL usando o schema e as migrations.
6. O backend devolve JSON; o frontend atualiza o estado React e a tela.

O arquivo [routes.ts](apps/api/src/modules/auth/routes.ts) é um bom lugar para estudar validação, autenticação e cookies. As rotas de evolução ficam em `apps/api/src/modules/wellbeing/routes.ts`: `GET/POST /api/v1/my/wellbeing/check-ins` registra check-ins e `GET/POST /api/v1/my/assistant/messages` lê e persiste a conversa. O provedor opcional em `assistant-provider.ts` recebe apenas a mensagem e um contexto limitado de check-ins e mensagens recentes autorizados pelo próprio usuário; em falhas, usa resposta local. O [prisma-store.ts](apps/api/src/modules/auth/prisma-store.ts) mostra como a API fica separada do acesso ao banco. O [platform-runtime.ts](apps/api/src/platform-runtime.ts) conecta configuração, Prisma, e-mail e Fastify.

## Comentários e aprendizado

Sim: vale comentar o código para estudar, mas comentários devem explicar **por que** algo existe, uma decisão de segurança ou o fluxo que não é óbvio. Não é útil comentar cada linha repetindo o que o código já diz. Neste projeto, prefira:

- comentários curtos em decisões de arquitetura e privacidade;
- tipos e nomes claros para explicar a intenção;
- documentação de endpoints e exemplos no README;
- testes para registrar comportamentos esperados;
- evitar comentários desatualizados quando a implementação mudar.

Para aprender por etapas, comece por `apps/web/src/App.tsx`, depois `WellbeingPanel.tsx`, `apps/api/src/app.ts`, autenticação e, por fim, `prisma/schema.prisma`. Faça uma alteração pequena, rode `npm run typecheck` e observe o resultado antes de avançar.

## Comandos de qualidade

- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run build`
- `npm run db:validate`
- `npm run db:seed` (competências, trilhas e desafios fictícios identificados como conteúdo de demonstração)

## Docker

O Compose de desenvolvimento inclui PostgreSQL, Mailpit, API e frontend. Código-fonte é montado para edição com recarga automática; o serviço `migrate` aplica migrações antes de iniciar a API. As imagens são voltadas ao desenvolvimento e não representam uma configuração de produção. Requer Docker Desktop com Docker Compose.

## Conta e autenticação

- O cadastro cria somente usuários candidatos; papéis adicionais não podem ser enviados pelo cliente.
- A conta fica pendente até confirmar o endereço no Mailpit.
- Senhas são derivadas com scrypt; sessões usam cookie `HttpOnly`, `SameSite=Lax`, token aleatório e hash persistido no banco.
- Recuperação usa token de uso único e revoga as sessões existentes.
- `GET /api/v1/auth/me` e `PATCH /api/v1/profile` acessam apenas a conta autenticada; perfis começam privados.
- `GET /api/v1/auth/export` baixa os dados da conta em JSON e `DELETE /api/v1/auth/account` remove permanentemente os dados em cascata; confirme a retenção legal e backups antes de produção.
- O processamento por provedor externo de IA exige consentimento explícito em `POST /api/v1/auth/consent/ai-processing`; sem consentimento, o assistente não processa mensagens.
- Os textos aceitos durante cadastro são rascunhos de desenvolvimento, não documentos jurídicos finais.

## Variáveis de ambiente

Copie `.env.example` para `.env`. Nunca publique o `.env` nem coloque senhas, tokens ou chaves de IA no código. As variáveis principais são:

- `DATABASE_URL`: conexão do PostgreSQL.
- `API_HOST` e `API_PORT`: endereço da API.
- `WEB_ORIGIN`: origem permitida pelo CORS e pela proteção de origem.
- `SMTP_URL` e `EMAIL_FROM`: envio local de confirmação e recuperação.
- `TERMS_VERSION` e `PRIVACY_VERSION`: versões dos textos aceitos.
- `SESSION_COOKIE_SECURE`: use `false` localmente com HTTP; em produção, use HTTPS e `true`.
- `AI_PROVIDER_URL`: URL opcional de uma API compatível com `chat/completions`.
- `AI_PROVIDER_API_KEY`: chave opcional, mantida somente no backend; nunca coloque no frontend ou Git.
- `AI_MODEL`: nome do modelo enviado ao provedor. Sem URL e chave, o sistema usa o fallback local.

## Documentação

- Arquitetura, entidades e papéis: `docs/architecture.md` e `docs/data-model.md`.
- Segurança e privacidade: `docs/security.md` e `docs/privacy-lgpd.md`.
- Avaliação responsável: `docs/evaluation-rubrics.md`.
- Preparação e limites do deploy na Vercel: `docs/deployment-vercel.md`.
- Decisão de stack: `docs/decisions/ADR-0001-modular-monolith.md`.
- Progresso real das fases: `docs/implementation-status.md`.

## Protótipo anterior

As páginas estáticas em `Backend/` ainda não fazem parte da nova aplicação e contêm uma identidade visual provisória. O SQL em `BancoDeDados/banco.sql` é específico para MySQL e **não** deve ser aplicado à base PostgreSQL da nova aplicação. A migração dos dados não foi iniciada.
