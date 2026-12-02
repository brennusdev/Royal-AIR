# Privacidade e LGPD — decisões iniciais

Este documento registra decisões técnicas iniciais, não constitui parecer jurídico nem declara conformidade legal.

## Princípios

- Minimizar dados pessoais e pedir localização somente em nível amplo e opcional.
- Manter perfil/evidências privados por padrão; compartilhamento com empresa requer consentimento específico, revogável e associado a uma finalidade.
- Registrar versão, finalidade, escopo e data de consentimentos.
- Separar conteúdo privado do candidato de observações internas de organização.
- Permitir correção, exportação e solicitação de exclusão, preservando somente registros que tenham base/obrigação documentada.
- Definir retenção por categoria antes do lançamento e permitir revisão jurídica.
- Registrar acessos relevantes a perfis compartilhados sem copiar conteúdo sensível para logs.

## Controles implementados no MVP

A pessoa autenticada pode baixar uma exportação JSON em `GET /api/v1/auth/export` e excluir a conta em `DELETE /api/v1/auth/account`. As relações próprias usam cascata Prisma. Check-ins e mensagens do assistente têm exclusão individual/coletiva. O processamento por provedor externo de IA exige consentimento explícito versionado e pode ser retirado.

## Controles preparados para implementação

O schema agora modela auditoria (`AuditEvent`), retenção configurável (`RetentionPolicy`), MFA TOTP sem segredo em texto puro e solicitação de exclusão assíncrona (`AccountDeletionJob`). `npm run db:purge-retention` é um comando idempotente para scheduler, mas deve ser configurado com revisão de retenção, backups e observabilidade externos.

## Limitações atuais

A interface/protótipo legado com `localStorage` permanece separada e não é cadastro seguro. Exportação e exclusão da conta/dados estão implementadas no MVP, mas exclusão de backups, retenção legal aprovada, instrumentação completa de auditoria, worker/scheduler de filas assíncronas e revisão de operadores ainda requerem configuração externa e validação jurídica antes de lançamento.
