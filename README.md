# MATTRYS GRUPOS PRO

Plataforma inicial funcional para diretório de grupos de WhatsApp, com cadastro, perfis básicos, envio de grupos para aprovação e painel administrativo via API.

## Requisitos
- Node.js 20 ou superior
- Uma instância ativa do RavenDB Cloud
- Certificado de cliente (PFX) baixado no painel do RavenDB Cloud

## 1. Preparar o RavenDB Cloud
1. Entre no painel do RavenDB Cloud e crie uma instância.
2. Abra o banco de dados e crie/seleciona `MATTRYS_GRUPOS_PRO`.
3. Gere/baixe o certificado de cliente (PFX) e guarde-o localmente.
4. Não publique o certificado nem a senha dele no GitHub.

## 2. Configurar localmente
```bash
npm install
```
Copie `.env.example` para `.env` e preencha:
- `RAVEN_URL`: URL HTTPS da instância.
- `RAVEN_DATABASE`: nome exato do banco.
- `RAVEN_CERT_PATH`: caminho local do arquivo PFX.
- `RAVEN_CERT_PASSWORD`: senha do certificado, se houver.
- `JWT_SECRET`: chave aleatória longa e exclusiva.
- `BOOTSTRAP_ADMIN_EMAIL`: e-mail que receberá perfil admin no primeiro cadastro correspondente.

Inicie:
```bash
npm start
```
Acesse `http://localhost:3000`.

## 3. Primeiro administrador
1. Defina `BOOTSTRAP_ADMIN_EMAIL` no `.env` antes de criar a conta.
2. Cadastre-se no site usando exatamente esse e-mail.
3. A conta será criada com papel `admin`.
4. A API administrativa exige autenticação e papel `admin`.

**Atenção:** não deixe o e-mail de bootstrap configurado depois que a conta administrativa estiver criada. Remova a variável e reinicie o servidor.

## 4. Publicar no GitHub
1. Crie um repositório vazio no GitHub.
2. Extraia este ZIP no computador.
3. Confira que `.env`, `certs/` e `node_modules/` não estão dentro do repositório.
4. Envie os arquivos para o GitHub.
5. Configure o deploy em um serviço que execute Node.js (por exemplo, Render, Railway ou VPS).
6. Cadastre as variáveis de ambiente e disponibilize o certificado ao serviço de forma privada.

GitHub Pages sozinho não executa Node.js e não hospeda este backend.

## Rotas principais
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/groups`
- `POST /api/groups` (autenticado; cria como pendente)
- `GET /api/admin/groups` (admin)
- `PATCH /api/admin/groups/:id` com `{ "status": "approved" | "rejected" }` (admin)

## Segurança incluída
- Senhas com Argon2id.
- JWT em cookie HttpOnly, SameSite Strict.
- Helmet e rate limiting.
- Validação básica de entradas e links de convite HTTPS do WhatsApp.
- Segredos e certificado fora do repositório.

## Limitações importantes antes de produção
Este é um ponto de partida funcional, não uma auditoria de segurança nem um serviço pronto para grande escala. Configure HTTPS no deploy, política de privacidade/LGPD, verificação de e-mail, recuperação de senha, proteção CSRF adequada caso mude a estratégia de cookies, moderação de conteúdo, backup e monitoramento. Faça testes com a versão exata do RavenDB e do driver antes de abrir ao público. O código nunca consegue criar sua instância RavenDB ou configurar sua conta GitHub automaticamente.
