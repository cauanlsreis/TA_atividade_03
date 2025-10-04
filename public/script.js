// Conectar ao servidor Socket.IO
const socket = io();

// Elementos DOM
const connectedUsersElement = document.getElementById('connectedUsers');
const popularRoomNameElement = document.getElementById('popularRoomName');
const popularRoomCountElement = document.getElementById('popularRoomCount');
const roomsListElement = document.getElementById('roomsList');
const roomInputElement = document.getElementById('roomInput');
const joinBtn = document.getElementById('joinBtn');
const leaveBtn = document.getElementById('leaveBtn');
const currentRoomElement = document.getElementById('currentRoom');
const alertElement = document.getElementById('alert');
const alertMessageElement = document.getElementById('alertMessage');

// Variável para controlar a room atual
let currentRoom = null;
let roomChart = null;

// Inicializar gráfico (Extra)
function initChart() {
    const ctx = document.getElementById('roomChart').getContext('2d');
    roomChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [
                    '#3498db', '#e74c3c', '#f39c12', '#27ae60', 
                    '#9b59b6', '#1abc9c', '#e67e22', '#34495e'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { font: { size: 12 } }
                }
            }
        }
    });
}

// Atualizar gráfico (Extra)
function updateChart(roomStats) {
    if (!roomChart || roomStats.length === 0) {
        if (roomChart) {
            roomChart.data.labels = ['Nenhuma room'];
            roomChart.data.datasets[0].data = [1];
            roomChart.update();
        }
        return;
    }
    
    const labels = roomStats.map(room => room.name);
    const data = roomStats.map(room => room.count);
    
    roomChart.data.labels = labels;
    roomChart.data.datasets[0].data = data;
    roomChart.update();
}

// Função para entrar em uma room
function joinRoom() {
    const roomName = roomInputElement.value.trim();
    
    if (!roomName) {
        alert('Por favor, digite o nome da room!');
        return;
    }
    
    // Se já está em uma room, sair primeiro
    if (currentRoom) {
        socket.emit('leave-room', currentRoom);
    }
    
    // Entrar na nova room
    socket.emit('join-room', roomName);
    
    // Desabilitar botão temporariamente
    joinBtn.disabled = true;
    joinBtn.textContent = 'Entrando...';
    
    // Limpar input
    roomInputElement.value = '';
    
    // Timeout para reabilitar caso algo dê errado
    setTimeout(() => {
        if (joinBtn.disabled && joinBtn.textContent === 'Entrando...') {
            joinBtn.disabled = false;
            joinBtn.textContent = 'Entrar';
        }
    }, 3000);
}

// Função para sair da room atual
function leaveRoom() {
    if (!currentRoom) return;
    
    socket.emit('leave-room', currentRoom);
    currentRoom = null;
    currentRoomElement.textContent = 'Nenhuma';
    
    // Atualizar interface
    joinBtn.disabled = false;
    leaveBtn.disabled = true;
}

// Função para atualizar a lista de rooms
function updateRoomsList(rooms) {
    if (rooms.length === 0) {
        roomsListElement.innerHTML = '<p>Nenhuma room ativa</p>';
        return;
    }
    
    const roomsHTML = rooms.map((room, index) => {
        let roomClass = 'room-item';
        let statusText = '';
        
        if (room.count >= 5) {
            roomClass += ' full';
            statusText = ' (LOTADA)';
        } else if (room.count >= 4) {
            roomClass += ' warning';
            statusText = ' (QUASE CHEIA)';
        }
        
        return `
            <div class="${roomClass}">
                <span class="room-item-name">${room.name}${statusText}</span>
                <span class="room-item-count">${room.count}/5 usuários</span>
            </div>
        `;
    }).join('');
    
    roomsListElement.innerHTML = roomsHTML;
}

// Mostrar alerta para rooms com muitos usuários (Extra)
function checkRoomAlert(roomStats) {
    const overcrowdedRooms = roomStats.filter(room => room.count > 5);
    
    if (overcrowdedRooms.length > 0) {
        const roomNames = overcrowdedRooms.map(room => room.name).join(', ');
        const message = `Atenção! ${overcrowdedRooms.length === 1 ? 'A room' : 'As rooms'} ${roomNames} ${overcrowdedRooms.length === 1 ? 'possui' : 'possuem'} mais de 5 usuários!`;
        showAlert(message);
    }
}

// Mostrar alerta (Extra)
function showAlert(message) {
    alertMessageElement.textContent = message;
    alertElement.style.display = 'block';
    
    // Auto-hide após 4 segundos
    setTimeout(() => {
        closeAlert();
    }, 4000);
}

// Fechar alerta (Extra)
function closeAlert() {
    alertElement.style.display = 'none';
}

// Event Listeners
joinBtn.addEventListener('click', joinRoom);
leaveBtn.addEventListener('click', leaveRoom);

roomInputElement.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        joinRoom();
    }
});

// Socket Event Listeners
socket.on('connect', () => {
    console.log('Conectado ao servidor!');
});

socket.on('disconnect', () => {
    console.log('Desconectado do servidor!');
});

socket.on('dashboard-update', (data) => {
    // Atualizar número de usuários conectados
    connectedUsersElement.textContent = data.connectedUsers;
    
    // Atualizar room mais popular
    popularRoomNameElement.textContent = data.mostPopularRoom.name;
    popularRoomCountElement.textContent = `${data.mostPopularRoom.count} ${data.mostPopularRoom.count === 1 ? 'usuário' : 'usuários'}`;
    
    // Atualizar lista de rooms
    updateRoomsList(data.roomStats);
    
    // Atualizar gráfico (Extra)
    updateChart(data.roomStats);
    
    // Verificar alertas (Extra)
    checkRoomAlert(data.roomStats);
});

// Evento quando room está cheia
socket.on('room-full', (data) => {
    showAlert(`Room "${data.roomName}" está lotada! (${data.currentCount}/5 usuários). Tente outra room.`);
    // Reabilitar botão de entrada
    joinBtn.disabled = false;
    joinBtn.textContent = 'Entrar';
});

// Evento quando entrada na room foi confirmada
socket.on('room-joined', (data) => {
    currentRoom = data.roomName;
    currentRoomElement.textContent = data.roomName;
    
    // Atualizar interface
    joinBtn.disabled = true;
    joinBtn.textContent = 'Entrar';
    leaveBtn.disabled = false;
    
    showAlert(`Você entrou na room "${data.roomName}"!`);
});

// Evento quando room está cheia
socket.on('room-full', (data) => {
    showAlert(`Room "${data.roomName}" está lotada! (${data.currentCount}/5 usuários). Tente outra room.`);
    // Reabilitar botão de entrada
    joinBtn.disabled = false;
});

// Evento quando entrada na room foi confirmada
socket.on('room-joined', (data) => {
    currentRoom = data.roomName;
    currentRoomElement.textContent = data.roomName;
    
    // Atualizar interface
    joinBtn.disabled = true;
    leaveBtn.disabled = false;
    
    showAlert(`Você entrou na room "${data.roomName}"!`);
});

// Inicializar aplicação
document.addEventListener('DOMContentLoaded', () => {
    console.log('Dashboard inicializado!');
    initChart();
});

// Função global para fechar alerta
window.closeAlert = closeAlert;