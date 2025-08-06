// server/server.js
const WebSocket = require('ws');

const server = new WebSocket.Server({ port: 8080 });

server.on('connection', (ws) => {
  console.log('🟢 Client connected');

  const sendData = () => {
    const temperature = (20 + Math.random() * 10).toFixed(2);
    const humidity = (40 + Math.random() * 20).toFixed(2);
    const payload = {
      temperature: parseFloat(temperature),
      humidity: parseFloat(humidity),
      time: Date.now(),
    };

    ws.send(JSON.stringify(payload));
    setTimeout(sendData, 2000); // Send every 2 seconds
  };

  sendData();

  ws.on('close', () => {
    console.log('🔴 Client disconnected');
  });
});

console.log('🚀 WebSocket Server running at ws://localhost:8080');
