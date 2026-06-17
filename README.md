# 🏆 Sport Store - E-commerce Esportivo

E-commerce completo para loja de artigos esportivos com React, Node.js e SQLite.

## ✨ Funcionalidades

### Loja
- 🏠 **Home** - Banner slider, categorias, produtos em destaque e mais vendidos
- 🛍️ **Catálogo** - Filtros por categoria, preço, marca e busca
- 📦 **Produto** - Galeria, tamanhos, cores, produtos relacionados
- 🛒 **Carrinho** - Drawer lateral + página completa
- 💳 **Checkout** - Endereço, frete simulado, PIX/Cartão/Boleto
- 👤 **Perfil** - Dados pessoais, alteração de senha
- 📋 **Pedidos** - Histórico com detalhes

### Admin (`/admin`)
- 📊 **Dashboard** - Stats, pedidos recentes, gráfico de status
- 📦 **Produtos** - CRUD completo, ativar/desativar, estoque
- 🏷️ **Categorias** - CRUD com slug automático
- 🛍️ **Pedidos** - Visualizar, alterar status
- 👥 **Clientes** - Listar, ativar/desativar

## 🚀 Como Executar

### Pré-requisitos
- Node.js 18+ ([download](https://nodejs.org/))
- npm 9+

### Instalação Rápida

```bash
# 1. Backend
cd sport-store/backend
npm install
npm run dev
# API rodando em http://localhost:3001

# 2. Frontend (novo terminal)
cd sport-store/frontend
npm install
npm run dev
# Loja em http://localhost:5173
```

## 🔐 Contas de Acesso

| Tipo | Email | Senha |
|------|-------|-------|
| Admin | admin@sportstore.com.br | admin123 |
| Cliente | joao@email.com | 123456 |

## 🗂️ Estrutura do Projeto

```
sport-store/
├── backend/
│   ├── server.js          # Express + rotas
│   ├── database.js        # SQLite + seed data
│   ├── middleware/
│   │   └── auth.js        # JWT middleware
│   └── routes/
│       ├── auth.js        # Login, registro
│       ├── products.js    # CRUD produtos
│       ├── categories.js  # CRUD categorias
│       ├── orders.js      # Pedidos
│       └── users.js       # Usuários
│
└── frontend/
    └── src/
        ├── App.jsx             # Rotas principais
        ├── contexts/           # AuthContext, CartContext
        ├── components/         # Navbar, Footer, ProductCard, CartDrawer
        └── pages/
            ├── Home.jsx
            ├── Products.jsx    # Catálogo com filtros
            ├── ProductDetail.jsx
            ├── Cart.jsx
            ├── Checkout.jsx
            ├── Login.jsx / Register.jsx
            ├── Profile.jsx / Orders.jsx
            └── admin/          # Painel administrativo
```

## 🛠️ Tecnologias

| Camada | Tecnologia |
|--------|-----------|
| Frontend | React 18, React Router 6, TailwindCSS 3 |
| Ícones | Lucide React |
| Notificações | React Hot Toast |
| HTTP Client | Axios |
| Backend | Node.js, Express 4 |
| Banco de Dados | SQLite (better-sqlite3) |
| Autenticação | JWT + bcrypt |
| Bundler | Vite 5 |

## 🎨 Design

- Cores: Vermelho esportivo (#E11D48) + Azul marinho (#1E3A5F)
- Fonte: Inter (Google Fonts)
- Responsivo: mobile, tablet e desktop
- Animações: transições suaves, hover effects

## 🔌 API Endpoints

```
POST /api/auth/login
POST /api/auth/register
GET  /api/auth/me

GET  /api/products          # Lista com filtros
GET  /api/products/:id      # Produto + relacionados
POST /api/products          # Admin
PUT  /api/products/:id      # Admin
DELETE /api/products/:id    # Admin

GET  /api/categories        # Ativas
GET  /api/categories/all    # Admin (todas)
POST /api/categories        # Admin
PUT  /api/categories/:id    # Admin
DELETE /api/categories/:id  # Admin

GET  /api/orders            # Admin: todos | User: próprios
POST /api/orders            # Criar pedido
PUT  /api/orders/:id/status # Admin
GET  /api/orders/stats      # Admin dashboard
GET  /api/orders/my         # Pedidos do usuário

GET  /api/users             # Admin
PUT  /api/users/:id         # Admin/próprio
PUT  /api/users/:id/toggle  # Admin ativar/desativar

POST /api/shipping/calculate # Simulação de frete
```

## 🏗️ Preparado Para

- ✅ Integração com gateways de pagamento (Mercado Pago, Stripe, PagSeguro)
- ✅ Integração com Correios/transportadoras (Melhor Envio)
- ✅ Upload de imagens (Multer já configurado)
- ✅ Troca para MySQL/PostgreSQL (substituir better-sqlite3)
- ✅ Deploy em Vercel (frontend) + Railway/Render (backend)

## 🐛 Solução de Problemas

**Porta em uso:**
```bash
# Matar processo na porta 3001
kill $(lsof -t -i:3001)
```

**Banco de dados corrompido:**
```bash
rm backend/sport_store.db
npm run dev  # recria e semeia automaticamente
```
