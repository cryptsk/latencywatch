/**
 * CRYPTSK LatencyWatch - Type Definitions
 * Network Latency & Jitter Monitor
 */

export interface PingTarget {
  id: string;
  host: string;
  alias?: string;
  enabled: boolean;
  createdAt: number;
  lastPing?: number;
}

export interface PingResult {
  targetId: string;
  host: string;
  timestamp: number;
  latency: number | null; // null = timeout/packet loss
  ttl?: number;
  sequence: number;
  success: boolean;
}

export interface LatencyMetrics {
  targetId: string;
  host: string;
  timestamp: number;
  
  // Latency stats (ms)
  avgLatency: number;
  minLatency: number;
  maxLatency: number;
  
  // Jitter (ms) - variation in latency
  jitter: number;
  
  // Packet loss
  packetLoss: number; // percentage 0-100
  packetsSent: number;
  packetsReceived: number;
  
  // Rolling averages
  rollingAvgLatency: number;
  rollingJitter: number;
  rollingPacketLoss: number;
  
  // Status
  status: 'healthy' | 'warning' | 'critical' | 'unknown';
}

export interface HistoryEntry {
  timestamp: number;
  latency: number | null;
  jitter: number;
  packetLoss: number;
}

export interface TargetHistory {
  targetId: string;
  host: string;
  entries: HistoryEntry[];
  maxEntries: number;
}

export interface LatencyWatchConfig {
  pingInterval: number; // ms between pings
  pingTimeout: number; // ms before timeout
  historySize: number; // number of entries to keep
  rollingWindowSize: number; // entries for rolling average
  healthThresholds: {
    warning: number; // ms - latency warning threshold
    critical: number; // ms - latency critical threshold
    packetLossWarning: number; // % packet loss warning
    packetLossCritical: number; // % packet loss critical
  };
}

export interface ExportData {
  exportedAt: number;
  targets: PingTarget[];
  metrics: Record<string, LatencyMetrics>;
  history: Record<string, HistoryEntry[]>;
}

export const DEFAULT_CONFIG: LatencyWatchConfig = {
  pingInterval: 1000, // 1 second
  pingTimeout: 5000, // 5 seconds
  historySize: 3600, // 1 hour at 1 sec intervals
  rollingWindowSize: 60, // 1 minute rolling average
  healthThresholds: {
    warning: 100, // 100ms
    critical: 300, // 300ms
    packetLossWarning: 5, // 5%
    packetLossCritical: 20, // 20%
  },
};

export type MonitoringState = 'idle' | 'running' | 'paused' | 'error';
