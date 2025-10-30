const WebSocket = require("ws");

const wss = new WebSocket.Server({ port: 3000 });
const players = {};
let count = 0;

console.log("Servidor en puerto 3000");

wss.on("connection", (ws) => {
    count++;
    const id = "P" + count;
    players[id] = { x: 200, y: 200 };
    
    console.log(id + " conectado");
    
    // Enviar ID
    ws.send(JSON.stringify({ type: "id", id: id }));
    
    // Recibir mensajes
    ws.on("message", (data) => {
        try {
            const msg = JSON.parse(data);
            if (msg.type === "pos") {
                players[id] = { x: msg.x, y: msg.y };
            }
        } catch (e) {}
    });
    
    // Desconexión
    ws.on("close", () => {
        console.log(id + " desconectado");
        delete players[id];
    });
});

// Broadcast cada 50ms
setInterval(() => {
    const state = JSON.stringify({
        type: "state",
        players: players
    });
    
    wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(state);
        }
    });
}, 50);