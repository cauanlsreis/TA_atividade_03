# 📊 Dashboard em Tempo Real - Socket.IO

**Atividade Prática 03** - Painel em tempo real com Socket.IO que monitora usuários conectados e rooms ativas.

## ✅ Requisitos Implementados

### Básicos (100%)
- ✅ **Contagem de usuários** conectados em tempo real
- ✅ **Room mais popular** identificada automaticamente
- ✅ **Atualização automática** a cada 1 segundo
- ✅ **Sistema de rooms** funcional
- ✅ **Node.js + Express + Socket.IO**

### Extras (100%)
- ✅ **Ranking das rooms** (ordenado por popularidade)
- ✅ **Gráfico em tempo real** (Chart.js)
- ✅ **Sistema de alertas** + **bloqueio** para rooms lotadas (5+ usuários)

## 🚀 Como Usar

```bash
# Instalar dependências
npm install

# Executar servidor
npm start

# Acessar dashboard
http://localhost:3000
```

## 🧪 Teste

1. **Abra múltiplas abas** do navegador
2. **Entre em rooms** diferentes ("Geral", "Jogos", etc.)
3. **Observe**: contadores, ranking, gráfico e bloqueios automáticos

## 📁 Estrutura

```
├── server.js          # Servidor Socket.IO
├── package.json       # Dependências
└── public/            # Frontend
    ├── index.html     # Interface
    ├── styles.css     # Estilos
    └── script.js      # Lógica cliente
```

## 🛠️ Tecnologias

- **Backend**: Node.js + Express + Socket.IO
- **Frontend**: HTML5 + CSS3 + JavaScript
- **Gráficos**: Chart.js
- **Real-time**: Socket.IO

---

**Atividade 03 - Tópicos Avançados**