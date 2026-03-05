#!/bin/bash

# ShikhshaPath Startup Script
# This script starts both the backend and frontend servers

echo "==================================="
echo "  ShikhshaPath - Starting Servers"
echo "==================================="
echo ""

# Check if node_modules exists in server
if [ ! -d "server/node_modules" ]; then
    echo "Installing backend dependencies..."
    cd server
    npm install
    cd ..
fi

# Check if node_modules exists in src (frontend)
if [ ! -d "src/node_modules" ]; then
    echo "Installing frontend dependencies..."
    cd src
    npm install
    cd ..
fi

# Setup database if it doesn't exist
if [ ! -f "data/shikhshapath.db" ]; then
    echo "Setting up database..."
    cd server
    npm run db:migrate
    npm run db:seed
    cd ..
fi

# Start backend server
echo ""
echo "Starting Backend Server..."
cd server
npm run dev &
SERVER_PID=$!
cd ..

# Wait for backend to start
sleep 3

# Start frontend server
echo ""
echo "Starting Frontend Server..."
cd src
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "==================================="
echo "  Servers Started Successfully!"
echo "==================================="
echo ""
echo "Frontend: http://localhost:5173"
echo "Backend:  http://localhost:5000"
echo ""
echo "Demo Credentials:"
echo "  Student: student@shikhshapath.in / Student@1234"
echo "  Admin:   admin@shikhshapath.in / Admin@1234"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for user to press Ctrl+C
wait $SERVER_PID $FRONTEND_PID
