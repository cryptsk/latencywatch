/**
 * CRYPTSK LatencyWatch - WebSocket Hook
 * Real-time connection to latency monitoring service
 */

'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import type { 
  PingTarget, 
  LatencyMetrics, 
  MonitoringState, 
  HistoryEntry 
} from '@/lib/latencywatch';

interface UseLatencySocketOptions {
  onMetrics?: (targetId: string, metrics: LatencyMetrics) => void;
  onStateChange?: (state: MonitoringState) => void;
  onTargetsChange?: (targets: PingTarget[]) => void;
  onError?: (error: { event: string; message: string }) => void;
}

interface LatencySocketState {
  connected: boolean;
  state: MonitoringState;
  targets: PingTarget[];
  metrics: Record<string, LatencyMetrics>;
  histories: Record<string, HistoryEntry[]>;
}

const LATENCY_SERVICE_PORT = 3003;

export function useLatencySocket(options: UseLatencySocketOptions = {}) {
  const socketRef = useRef<Socket | null>(null);
  const [socketState, setSocketState] = useState<LatencySocketState>({
    connected: false,
    state: 'idle',
    targets: [],
    metrics: {},
    histories: {},
  });

  // Initialize socket connection
  useEffect(() => {
    const socket = io(`/?XTransformPort=${LATENCY_SERVICE_PORT}`, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Connected to LatencyWatch service');
      setSocketState(prev => ({ ...prev, connected: true }));
    });

    socket.on('disconnect', (reason) => {
      console.log('Disconnected from LatencyWatch service:', reason);
      setSocketState(prev => ({ ...prev, connected: false }));
    });

    // Handle targets
    socket.on('targets', (targets: PingTarget[]) => {
      setSocketState(prev => ({ ...prev, targets }));
      options.onTargetsChange?.(targets);
    });

    // Handle state changes
    socket.on('state', (state: MonitoringState) => {
      setSocketState(prev => ({ ...prev, state }));
      options.onStateChange?.(state);
    });

    // Handle metrics updates
    socket.on('metrics', ({ targetId, metrics }: { targetId: string; metrics: LatencyMetrics }) => {
      setSocketState(prev => ({
        ...prev,
        metrics: { ...prev.metrics, [targetId]: metrics },
      }));
      options.onMetrics?.(targetId, metrics);
    });

    // Handle all metrics
    socket.on('metrics:all', (metrics: Record<string, LatencyMetrics>) => {
      setSocketState(prev => ({ ...prev, metrics }));
    });

    // Handle history
    socket.on('history', ({ targetId, history }: { targetId: string; history: HistoryEntry[] }) => {
      setSocketState(prev => ({
        ...prev,
        histories: { ...prev.histories, [targetId]: history },
      }));
    });

    // Handle all histories
    socket.on('history:all', (histories: Record<string, HistoryEntry[]>) => {
      setSocketState(prev => ({ ...prev, histories }));
    });

    // Handle connection errors
    socket.on('connect_error', (error: Error) => {
      console.warn('LatencyWatch connection error:', error.message);
      setSocketState(prev => ({ ...prev, connected: false }));
    });

    // Handle errors from server
    socket.on('error', (error: unknown) => {
      console.warn('LatencyWatch server error:', error);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Control methods
  const addTarget = useCallback((host: string, alias?: string) => {
    socketRef.current?.emit('target:add', { host, alias });
  }, []);

  const removeTarget = useCallback((targetId: string) => {
    socketRef.current?.emit('target:remove', targetId);
  }, []);

  const toggleTarget = useCallback((targetId: string) => {
    socketRef.current?.emit('target:toggle', targetId);
  }, []);

  const startMonitor = useCallback(() => {
    socketRef.current?.emit('monitor:start');
  }, []);

  const stopMonitor = useCallback(() => {
    socketRef.current?.emit('monitor:stop');
  }, []);

  const pauseMonitor = useCallback(() => {
    socketRef.current?.emit('monitor:pause');
  }, []);

  const resumeMonitor = useCallback(() => {
    socketRef.current?.emit('monitor:resume');
  }, []);

  const getHistory = useCallback((targetId: string, limit?: number) => {
    socketRef.current?.emit('history:get', { targetId, limit });
  }, []);

  const exportJSON = useCallback(() => {
    socketRef.current?.emit('export:json');
  }, []);

  const exportCSV = useCallback(() => {
    socketRef.current?.emit('export:csv');
  }, []);

  return {
    ...socketState,
    addTarget,
    removeTarget,
    toggleTarget,
    startMonitor,
    stopMonitor,
    pauseMonitor,
    resumeMonitor,
    getHistory,
    exportJSON,
    exportCSV,
  };
}
