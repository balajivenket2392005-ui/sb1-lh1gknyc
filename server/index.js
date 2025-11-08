/**
 * Arduino Serial to WebSocket Server
 *
 * INSTALLATION:
 * -------------
 * 1. Navigate to the server directory:
 *    cd server
 *
 * 2. Install dependencies:
 *    npm install
 *
 * 3. Connect your Arduino via USB
 *
 * 4. Update the SERIAL_PORT constant below with your Arduino's port:
 *    - Windows: 'COM3', 'COM4', etc.
 *    - macOS: '/dev/tty.usbmodem*' or '/dev/tty.usbserial*'
 *    - Linux: '/dev/ttyUSB0', '/dev/ttyACM0', etc.
 *
 * 5. Run the server:
 *    npm start
 *    or
 *    node index.js
 *
 * 6. Open your web browser and connect via WebSocket to ws://localhost:8080
 *
 * FINDING YOUR ARDUINO PORT:
 * --------------------------
 * Run this in the server directory to list available ports:
 *    node -e "import('serialport').then(sp => sp.SerialPort.list().then(ports => console.log(ports)))"
 */

import { SerialPort } from 'serialport';
import { ReadlineParser } from '@serialport/parser-readline';
import { WebSocketServer } from 'ws';

// ==================== CONFIGURATION ====================
const SERIAL_PORT = 'COM5'; // UPDATE THIS WITH YOUR ARDUINO PORT
const BAUD_RATE = 9600;
const WEBSOCKET_PORT = 8080;

// ==================== WEBSOCKET SETUP ====================
const wss = new WebSocketServer({ port: WEBSOCKET_PORT });

console.log(`[WebSocket] Server started on port ${WEBSOCKET_PORT}`);
console.log(`[WebSocket] Waiting for client connections...`);

// Store all connected clients
const clients = new Set();

wss.on('connection', (ws) => {
  clients.add(ws);
  console.log(`[WebSocket] New client connected (Total: ${clients.size})`);

  // Send welcome message
  ws.send(
    JSON.stringify({
      type: 'connection',
      message: 'Connected to Arduino Serial Stream',
      timestamp: new Date().toISOString(),
    })
  );

  ws.on('close', () => {
    clients.delete(ws);
    console.log(`[WebSocket] Client disconnected (Total: ${clients.size})`);
  });

  ws.on('error', (error) => {
    console.error(`[WebSocket] Client error:`, error.message);
    clients.delete(ws);
  });
});

// ==================== BROADCAST FUNCTION ====================
function broadcast(data) {
  const message = JSON.stringify({
    type: 'data',
    data: data,
    timestamp: new Date().toISOString(),
  });

  clients.forEach((client) => {
    if (client.readyState === 1) {
      // WebSocket.OPEN
      try {
        client.send(message);
      } catch (error) {
        console.error(`[WebSocket] Error sending to client:`, error.message);
      }
    }
  });
}

// ==================== SERIAL PORT SETUP ====================
let serialPort;
let parser;

function connectSerial() {
  try {
    serialPort = new SerialPort({
      path: SERIAL_PORT,
      baudRate: BAUD_RATE,
      autoOpen: false,
    });

    // Parser to read line-by-line
    parser = serialPort.pipe(new ReadlineParser({ delimiter: '\n' }));

    // Open the port
    serialPort.open((err) => {
      if (err) {
        console.error(
          `[Serial] Error opening port ${SERIAL_PORT}:`,
          err.message
        );
        console.log(`[Serial] Retrying in 5 seconds...`);
        setTimeout(connectSerial, 5000);
        return;
      }
      console.log(`[Serial] Connected to ${SERIAL_PORT} at ${BAUD_RATE} baud`);
    });

    // Handle incoming data
    parser.on('data', (line) => {
      const trimmedLine = line.trim();
      if (trimmedLine) {
        console.log(`[Serial] >>> ${trimmedLine}`);
        broadcast(trimmedLine);
      }
    });

    // Handle serial port errors
    serialPort.on('error', (err) => {
      console.error(`[Serial] Port error:`, err.message);
    });

    // Handle serial port close
    serialPort.on('close', () => {
      console.log(
        `[Serial] Port closed. Attempting to reconnect in 5 seconds...`
      );
      setTimeout(connectSerial, 5000);
    });
  } catch (error) {
    console.error(`[Serial] Setup error:`, error.message);
    console.log(`[Serial] Retrying in 5 seconds...`);
    setTimeout(connectSerial, 5000);
  }
}

// ==================== START SERVER ====================
connectSerial();

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n[Server] Shutting down gracefully...');

  if (serialPort && serialPort.isOpen) {
    serialPort.close(() => {
      console.log('[Serial] Port closed');
    });
  }

  wss.close(() => {
    console.log('[WebSocket] Server closed');
    process.exit(0);
  });
});

console.log('\n========================================');
console.log('Arduino Serial to WebSocket Server');
console.log('========================================');
console.log(`Serial Port: ${SERIAL_PORT}`);
console.log(`Baud Rate: ${BAUD_RATE}`);
console.log(`WebSocket Port: ${WEBSOCKET_PORT}`);
console.log('========================================\n');
