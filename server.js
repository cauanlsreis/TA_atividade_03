const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Variáveis para controle do dashboard
let connectedUsers = 0;
let rooms = new Map(); // Map para armazenar rooms e contadores

// Função para encontrar a room mais popular
function getMostPopularRoom() {
    if (rooms.size === 0) return { name: 'Nenhuma', count: 0 };
    
    let mostPopular = { name: 'Nenhuma', count: 0 };
    for (let [roomName, count] of rooms) {
        if (count > mostPopular.count) {
            mostPopular = { name: roomName, count: count };
        }
    }
    return mostPopular;
}

// Função para obter estatísticas das rooms
function getRoomStats() {
    const roomList = [];
    for (let [roomName, count] of rooms) {
        roomList.push({ name: roomName, count: count });
    }
    // Ordenar por número de usuários (decrescente)
    roomList.sort((a, b) => b.count - a.count);
    return roomList;
}

// Função para atualizar estatísticas do dashboard
function updateDashboard() {
    const mostPopularRoom = getMostPopularRoom();
    const roomStats = getRoomStats();
    
    const dashboardData = {
        connectedUsers: connectedUsers,
        mostPopularRoom: mostPopularRoom,
        roomStats: roomStats
    };
    
    // Emitir para todos os clientes conectados
    io.emit('dashboard-update', dashboardData);
}

// Configurar Socket.IO
io.on('connection', (socket) => {
    connectedUsers++;
    console.log(`Usuário conectado. Total: ${connectedUsers}`);
    
    // Enviar dados atuais para o novo cliente
    updateDashboard();
    
    // Quando um usuário tenta entrar em uma room
    socket.on('join-room', (roomName) => {
        const currentCount = rooms.get(roomName) || 0;
        
        // Verificar limite de 5 usuários
        if (currentCount >= 5) {
            socket.emit('room-full', { roomName, currentCount });
            console.log(`Tentativa de entrada negada na room ${roomName} (${currentCount} usuários)`);
            return;
        }
        
        socket.join(roomName);
        
        // Atualizar contador da room
        if (rooms.has(roomName)) {
            rooms.set(roomName, rooms.get(roomName) + 1);
        } else {
            rooms.set(roomName, 1);
        }
        
        socket.currentRoom = roomName;
        socket.emit('room-joined', { roomName });
        console.log(`Usuário entrou na room: ${roomName}`);
        updateDashboard();
    });
    
    // Quando um usuário sai de uma room
    socket.on('leave-room', (roomName) => {
        socket.leave(roomName);
        
        // Atualizar contador da room
        if (rooms.has(roomName)) {
            const newCount = rooms.get(roomName) - 1;
            if (newCount <= 0) {
                rooms.delete(roomName);
            } else {
                rooms.set(roomName, newCount);
            }
        }
        
        socket.currentRoom = null;
        console.log(`Usuário saiu da room: ${roomName}`);
        updateDashboard();
    });
    
    // Quando um usuário se desconecta
    socket.on('disconnect', () => {
        connectedUsers--;
        
        // Se o usuário estava em uma room, remover da contagem
        if (socket.currentRoom) {
            if (rooms.has(socket.currentRoom)) {
                const newCount = rooms.get(socket.currentRoom) - 1;
                if (newCount <= 0) {
                    rooms.delete(socket.currentRoom);
                } else {
                    rooms.set(socket.currentRoom, newCount);
                }
            }
        }
        
        console.log(`Usuário desconectado. Total: ${connectedUsers}`);
        updateDashboard();
    });
});

// Atualizar dashboard a cada 1 segundo
setInterval(() => {
    updateDashboard();
}, 1000);

// Rota principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    console.log(`Acesse http://localhost:${PORT} para ver o dashboard`);
});