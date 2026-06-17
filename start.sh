#!/bin/bash
# Sport Store - Script de inicialização

echo "🏆 Sport Store - Iniciando..."
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não encontrado!"
    echo "   Instale em: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js $(node --version) encontrado"

# Backend
echo ""
echo "📦 Instalando dependências do backend..."
cd "$(dirname "$0")/backend"
npm install --silent

echo "🚀 Iniciando backend em http://localhost:3001"
npm run dev &
BACKEND_PID=$!

# Wait for backend
sleep 3

# Frontend
echo ""
echo "📦 Instalando dependências do frontend..."
cd "$(dirname "$0")/frontend"
npm install --silent

echo "🌐 Iniciando frontend em http://localhost:5173"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "═══════════════════════════════════════════════"
echo "  🏆 SPORT STORE ESTÁ RODANDO!"
echo ""
echo "  🌐 Loja:  http://localhost:5173"
echo "  🔧 API:   http://localhost:3001"
echo ""
echo "  👑 Admin: admin@sportstore.com.br / admin123"
echo "  👤 User:  joao@email.com / 123456"
echo "═══════════════════════════════════════════════"
echo ""
echo "Pressione CTRL+C para parar"

wait $BACKEND_PID $FRONTEND_PID
