#!/bin/bash

# Script para iniciar el desarrollo con hot reloading para microfrontends
# Ejecuta tanto el core-mfe como el host en paralelo

echo "🚀 Starting microfrontend development environment..."

# Función para limpiar procesos al salir
cleanup() {
    echo "🛑 Stopping development servers..."
    kill $(jobs -p) 2>/dev/null
    exit 0
}

# Configurar trap para limpiar al salir
trap cleanup SIGINT SIGTERM

# Cambiar al directorio core-mfe y ejecutar npm run dev en background
echo "📦 Starting core-mfe on port 5001..."
cd core-mfe && npm run dev &
CORE_PID=$!

# Esperar un momento para que se inicie core-mfe
sleep 3

# Cambiar al directorio host y ejecutar npm run dev en background  
echo "🏠 Starting host on port 3000..."
cd ../host && npm run dev &
HOST_PID=$!

echo "✅ Both servers are starting..."
echo "📍 Core-MFE: http://localhost:5001"
echo "📍 Host: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop all servers"

# Esperar a que ambos procesos terminen
wait $CORE_PID $HOST_PID