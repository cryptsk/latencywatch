/**
 * CRYPTSK LatencyWatch - WebSocket Service
 * Real-time latency monitoring service
 */

import { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { 
  createLatencyWatch,
  PingTarget,
  LatencyMetrics,
  MonitoringState,
  HistoryEntry,
  ExportData
} from '../../src/lib/latencywatch';

const PORT = 3003;

// Initialize LatencyWatch
const latencyWatch = createLatencyWatch({
  pingInterval: 1000,
  pingTimeout: 5000,
  historySize: 3600,
  rollingWindowSize: 60,
});

const { monitor, historyBuffer, targetManager } = latencyWatch;

// Create HTTP server and Socket.IO
const httpServer = new HttpServer();
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// Store connected clients
const connectedClients = new Set<string>();

// Subscribe to metrics updates
monitor.onMetrics((targetId: string, metrics: LatencyMetrics) => {
  io.emit('metrics', { targetId, metrics });
});

// Subscribe to state changes
monitor.onStateChange((state: MonitoringState) => {
  io.emit('state', state);
});

// Socket.IO connection handler
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);
  connectedClients.add(socket.id);

  // Send current state on connect
  socket.emit('state', monitor.getState());

  // Send current targets
  socket.emit('targets', targetManager.getAllTargets());

  // Send current metrics
  const metrics = monitor.getCurrentMetrics();
  socket.emit('metrics:all', Object.fromEntries(metrics));

  // === Target Management ===

  // Add target
  socket.on('target:add', (data: { host: string; alias?: string }) => {
    try {
      const target = targetManager.addTarget(data.host, data.alias);
      historyBuffer.initTarget(target);
      io.emit('targets', targetManager.getAllTargets());
      socket.emit('target:added', target);
    } catch (error) {
      socket.emit('error', { 
        event: 'target:add', 
        message: error instanceof Error ? error.message : 'Failed to add target' 
      });
    }
  });

  // Remove target
  socket.on('target:remove', (targetId: string) => {
    const success = targetManager.removeTarget(targetId);
    if (success) {
      io.emit('targets', targetManager.getAllTargets());
    }
    socket.emit('target:removed', { targetId, success });
  });

  // Toggle target enabled
  socket.on('target:toggle', (targetId: string) => {
    const target = targetManager.getTarget(targetId);
    if (target) {
      targetManager.setTargetEnabled(targetId, !target.enabled);
      io.emit('targets', targetManager.getAllTargets());
    }
  });

  // === Monitoring Control ===

  // Start monitoring
  socket.on('monitor:start', () => {
    monitor.start();
  });

  // Stop monitoring
  socket.on('monitor:stop', () => {
    monitor.stop();
  });

  // Pause monitoring
  socket.on('monitor:pause', () => {
    monitor.pause();
  });

  // Resume monitoring
  socket.on('monitor:resume', () => {
    monitor.resume();
  });

  // === History & Metrics ===

  // Get history for target
  socket.on('history:get', (data: { targetId: string; limit?: number }) => {
    const history = historyBuffer.getHistory(data.targetId, data.limit);
    socket.emit('history', { targetId: data.targetId, history });
  });

  // Get all histories
  socket.on('history:all', () => {
    const histories = historyBuffer.getAllHistories();
    socket.emit('history:all', Object.fromEntries(histories));
  });

  // === Export ===

  // Export as JSON
  socket.on('export:json', () => {
    const data = historyBuffer.exportJSON(targetManager.getAllTargets());
    socket.emit('export:json', data);
  });

  // Export as CSV
  socket.on('export:csv', () => {
    const data = historyBuffer.exportCSV(targetManager.getAllTargets());
    socket.emit('export:csv', data);
  });

  // === Stats ===

  // Get buffer stats
  socket.on('stats:get', () => {
    const stats = historyBuffer.getStats();
    socket.emit('stats', stats);
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
    connectedClients.delete(socket.id);
  });
});

// Start server
httpServer.listen(PORT, () => {
  console.log(`CRYPTSK LatencyWatch WebSocket Service running on port ${PORT}`);
  
  // Add some default targets for demo
  try {
    targetManager.addTarget('8.8.8.8', 'Google DNS');
    targetManager.addTarget('1.1.1.1', 'Cloudflare DNS');
    console.log('Default targets added: 8.8.8.8, 1.1.1.1');
  } catch (error) {
    // Targets may already exist
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Shutting down...');
  monitor.stop();
  io.close();
  httpServer.close();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('Shutting down...');
  monitor.stop();
  io.close();
  httpServer.close();
  process.exit(0);
});
