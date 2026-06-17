#!/bin/bash
set -e

# Install git if needed
if ! command -v git &> /dev/null; then
    echo "Installing git..."
    sudo apt-get install -y git
fi

cd "$(dirname "$0")"

# Init repo
git init

# Configure identity (minimal)
git config user.email "terralucas03@gmail.com"
git config user.name "Terra"

# Create .gitignore
cat > .gitignore << 'EOF'
node_modules/
*.db
*.db-shm
*.db-wal
.env
dist/
.DS_Store
EOF

# Stage everything
git add .

# Commit
git commit -m "feat: Sport Store e-commerce completo

- Frontend: React 18 + React Router + TailwindCSS + Vite
- Backend: Node.js + Express + SQLite (better-sqlite3) + JWT
- 8 categorias, 32 produtos com seed data
- Carrinho com drawer lateral (fecha ao trocar de rota)
- Checkout 3 etapas: endereço, frete simulado, pagamento
- Painel admin: dashboard, CRUD produtos/categorias/pedidos/usuários
- Área do cliente: perfil, histórico de pedidos
- Auth JWT com roles (admin/customer)

Co-Authored-By: Claude Sonnet 4.6 <noreply@anthropic.com>"

echo ""
echo "✅ Repositório criado e commit realizado!"
git log --oneline
