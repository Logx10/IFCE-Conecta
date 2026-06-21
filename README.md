# IFCE Conecta

Fórum de discussão para estudantes do IFCE, construído com **Laravel** (backend) e **React + Inertia.js** (frontend). Projeto desenvolvido para a disciplina de **Engenharia de Software** (Trabalho N2 — GCS, Implementação, Testes e Implantação).

## Funcionalidades

- Autenticação completa (login, registro, verificação de e-mail, recuperação de senha, autenticação em dois fatores) via Laravel Fortify
- Posts com categorias, tags, curtidas e contagem de visualizações
- Comentários com respostas (threads) e curtidas
- Perfil de usuário editável (nome, bio, avatar, senha)
- Moderação (edição/exclusão de posts e comentários por moderadores)

## Tecnologias

| Camada | Stack |
|---|---|
| Backend | PHP 8.4, Laravel 13, Laravel Fortify, Inertia.js |
| Frontend | React 19, TypeScript, Tailwind CSS, Vite |
| Banco de dados | SQLite (padrão local) — compatível com MySQL/PostgreSQL |
| Testes | Pest 4 (sobre PHPUnit 12) |

## Estrutura do projeto

O projeto segue a estrutura padrão do framework **Laravel**, que já organiza o código de forma equivalente à convenção genérica `src/`:

```
app/            → código-fonte da aplicação (models, controllers, actions) — equivalente ao "src/"
routes/         → definição de rotas (web.php, settings.php, console.php)
resources/js/   → frontend React/TypeScript (pages, components, hooks)
resources/css/  → estilos globais (Tailwind)
database/       → migrations, factories e seeders
tests/Feature/  → testes de integração (HTTP, banco de dados)
tests/Unit/     → testes unitários puros
config/         → arquivos de configuração do Laravel
public/         → ponto de entrada HTTP e assets compilados
```

> **Nota:** o Laravel usa `app/` como pasta principal do código-fonte (em vez de `src/`), seguindo a convenção oficial do framework — é o equivalente direto da pasta `src/` da convenção genérica de projetos.

## Requisitos

- PHP **8.4** ou superior
- Composer
- Node.js 20+ e npm
- Extensão SQLite do PHP (ou MySQL/PostgreSQL, se preferir outro banco)

## Instalação

```bash
# 1. Clonar o repositório
git clone https://github.com/Logx10/IFCE-Conecta.git
cd IFCE-Conecta

# 2. Instalar dependências do backend
composer install

# 3. Instalar dependências do frontend
npm install

# 4. Configurar o ambiente
cp .env.example .env
php artisan key:generate

# 5. Criar o banco SQLite e rodar as migrations
touch database/database.sqlite
php artisan migrate

# 6. (Opcional) Popular o banco com dados de exemplo
php artisan db:seed

# 7. Gerar os arquivos do Wayfinder (rotas/actions tipadas para o frontend)
php artisan wayfinder:generate

# 8. Buildar o frontend
npm run build
```

## Rodando a aplicação

```bash
composer run dev
```

Esse comando sobe o servidor PHP, a fila (queue) e o Vite (modo dev com hot-reload) ao mesmo tempo. Acesse `http://localhost:8000`.

Se estiver usando **Laravel Herd**, o servidor PHP já fica disponível automaticamente em `http://ifforum-app.test` — nesse caso, só é necessário rodar `npm run dev` para o frontend.

## Rodando os testes

```bash
# Rodar toda a suíte de testes
php artisan test

# Rodar um arquivo ou filtro específico
php artisan test --filter=NomeDoTeste

# Rodar com relatório de cobertura de código (exige Xdebug ou PCOV)
php artisan test --coverage

# Exigir um mínimo de cobertura (falha se ficar abaixo do valor)
php artisan test --coverage --min=70

# Gerar um relatório HTML navegável dos testes
php artisan test --testdox-html=storage/app/test-report.html
```

> A suíte cobre autenticação (login, registro, 2FA, verificação de e-mail, redefinição de senha), configurações de conta e o domínio do fórum (posts, comentários, perfil e curtidas), com cobertura de código acima de 70%.

## Qualidade de código

```bash
# Formatação do código PHP (Laravel Pint)
composer run lint

# Verificação de formatação/lint sem alterar arquivos
composer run lint:check

# Lint do frontend (ESLint)
npm run lint

# Verificação de tipos TypeScript
npm run types:check

# Formatação do frontend (Prettier)
npm run format
```

## Variáveis de ambiente

O projeto usa SQLite por padrão (`DB_CONNECTION=sqlite`), sem necessidade de configurar um servidor de banco de dados separado para desenvolvimento local. Veja `.env.example` para a lista completa de variáveis disponíveis (e-mail, cache, fila, sessão, etc.).

## Licença

Projeto acadêmico desenvolvido para a disciplina de Engenharia de Software.
