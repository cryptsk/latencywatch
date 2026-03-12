/**
 * CRYPTSK LatencyWatch - Metrics Calculator
 * Calculates latency, jitter, and packet loss metrics
 */

import { 
  PingResult, 
  LatencyMetrics, 
  HistoryEntry,
  DEFAULT_CONFIG,
  LatencyWatchConfig 
} from '../types';

export class MetricsCalculator {
  private config: LatencyWatchConfig;

  constructor(config: Partial<LatencyWatchConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Calculate metrics from a series of ping results
   */
  calculateMetrics(results: PingResult[]): LatencyMetrics | null {
    if (results.length === 0) {
      return null;
    }

    const latestResult = results[results.length - 1];
    const successfulResults = results.filter(r => r.success && r.latency !== null);
    
    // Calculate basic latency stats
    const latencies = successfulResults.map(r => r.latency!);
    
    const avgLatency = latencies.length > 0 
      ? latencies.reduce((a, b) => a + b, 0) / latencies.length 
      : 0;
    
    const minLatency = latencies.length > 0 
      ? Math.min(...latencies) 
      : 0;
    
    const maxLatency = latencies.length > 0 
      ? Math.max(...latencies) 
      : 0;

    // Calculate jitter (variation in latency)
    const jitter = this.calculateJitter(latencies);

    // Calculate packet loss
    const packetsSent = results.length;
    const packetsReceived = successfulResults.length;
    const packetLoss = packetsSent > 0 
      ? ((packetsSent - packetsReceived) / packetsSent) * 100 
      : 0;

    // Calculate rolling averages
    const rollingWindow = results.slice(-this.config.rollingWindowSize);
    const rollingLatencies = rollingWindow
      .filter(r => r.success && r.latency !== null)
      .map(r => r.latency!);
    
    const rollingAvgLatency = rollingLatencies.length > 0
      ? rollingLatencies.reduce((a, b) => a + b, 0) / rollingLatencies.length
      : 0;
    
    const rollingJitter = this.calculateJitter(rollingLatencies);
    
    const rollingPacketLoss = rollingWindow.length > 0
      ? ((rollingWindow.length - rollingLatencies.length) / rollingWindow.length) * 100
      : 0;

    // Determine health status
    const status = this.determineStatus(
      avgLatency,
      packetLoss,
      rollingAvgLatency,
      rollingPacketLoss
    );

    return {
      targetId: latestResult.targetId,
      host: latestResult.host,
      timestamp: Date.now(),
      avgLatency: Math.round(avgLatency * 100) / 100,
      minLatency: Math.round(minLatency * 100) / 100,
      maxLatency: Math.round(maxLatency * 100) / 100,
      jitter: Math.round(jitter * 100) / 100,
      packetLoss: Math.round(packetLoss * 100) / 100,
      packetsSent,
      packetsReceived,
      rollingAvgLatency: Math.round(rollingAvgLatency * 100) / 100,
      rollingJitter: Math.round(rollingJitter * 100) / 100,
      rollingPacketLoss: Math.round(rollingPacketLoss * 100) / 100,
      status,
    };
  }

  /**
   * Calculate jitter - RFC 3550 definition
   * Jitter = average deviation of latency differences
   */
  private calculateJitter(latencies: number[]): number {
    if (latencies.length < 2) {
      return 0;
    }

    let totalDeviation = 0;
    for (let i = 1; i < latencies.length; i++) {
      totalDeviation += Math.abs(latencies[i] - latencies[i - 1]);
    }

    return totalDeviation / (latencies.length - 1);
  }

  /**
   * Determine health status based on metrics
   */
  private determineStatus(
    avgLatency: number,
    packetLoss: number,
    rollingAvgLatency: number,
    rollingPacketLoss: number
  ): 'healthy' | 'warning' | 'critical' | 'unknown' {
    const { healthThresholds } = this.config;

    // Check critical conditions
    if (
      avgLatency >= healthThresholds.critical ||
      packetLoss >= healthThresholds.packetLossCritical ||
      rollingAvgLatency >= healthThresholds.critical ||
      rollingPacketLoss >= healthThresholds.packetLossCritical
    ) {
      return 'critical';
    }

    // Check warning conditions
    if (
      avgLatency >= healthThresholds.warning ||
      packetLoss >= healthThresholds.packetLossWarning ||
      rollingAvgLatency >= healthThresholds.warning ||
      rollingPacketLoss >= healthThresholds.packetLossWarning
    ) {
      return 'warning';
    }

    return 'healthy';
  }

  /**
   * Create a history entry from results
   */
  createHistoryEntry(metrics: LatencyMetrics): HistoryEntry {
    return {
      timestamp: metrics.timestamp,
      latency: metrics.avgLatency,
      jitter: metrics.jitter,
      packetLoss: metrics.packetLoss,
    };
  }

  /**
   * Calculate statistics summary
   */
  calculateSummary(history: HistoryEntry[]): {
    avgLatency: number;
    maxLatency: number;
    minLatency: number;
    avgJitter: number;
    avgPacketLoss: number;
    uptime: number;
  } {
    if (history.length === 0) {
      return {
        avgLatency: 0,
        maxLatency: 0,
        minLatency: 0,
        avgJitter: 0,
        avgPacketLoss: 0,
        uptime: 100,
      };
    }

    const validLatencies = history
      .filter(h => h.latency !== null && h.latency > 0)
      .map(h => h.latency!);

    return {
      avgLatency: validLatencies.length > 0
        ? Math.round((validLatencies.reduce((a, b) => a + b, 0) / validLatencies.length) * 100) / 100
        : 0,
      maxLatency: validLatencies.length > 0 ? Math.max(...validLatencies) : 0,
      minLatency: validLatencies.length > 0 ? Math.min(...validLatencies) : 0,
      avgJitter: Math.round((history.reduce((a, h) => a + h.jitter, 0) / history.length) * 100) / 100,
      avgPacketLoss: Math.round((history.reduce((a, h) => a + h.packetLoss, 0) / history.length) * 100) / 100,
      uptime: Math.round((history.filter(h => h.latency !== null && h.latency > 0).length / history.length) * 10000) / 100,
    };
  }
}

// Singleton instance
export const metricsCalculator = new MetricsCalculator();
