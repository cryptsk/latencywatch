/**
 * CRYPTSK LatencyWatch - Monitor Engine
 * Main monitoring orchestration
 */

import { 
  PingTarget, 
  LatencyMetrics, 
  MonitoringState,
  DEFAULT_CONFIG,
  LatencyWatchConfig,
  HistoryEntry
} from '../types';
import { PingEngine } from './ping-engine';
import { MetricsCalculator } from './metrics-calculator';
import { HistoryBuffer } from './history-buffer';
import { TargetManager } from './target-manager';

export type MetricsCallback = (targetId: string, metrics: LatencyMetrics) => void;
export type StateCallback = (state: MonitoringState) => void;

export class MonitorEngine {
  private pingEngine: PingEngine;
  private metricsCalculator: MetricsCalculator;
  private historyBuffer: HistoryBuffer;
  private targetManager: TargetManager;
  private config: LatencyWatchConfig;

  private state: MonitoringState = 'idle';
  private intervalId: Timer | null = null;
  private metricsCallbacks: MetricsCallback[] = [];
  private stateCallbacks: StateCallback[] = [];

  constructor(
    pingEngine: PingEngine,
    metricsCalculator: MetricsCalculator,
    historyBuffer: HistoryBuffer,
    targetManager: TargetManager,
    config: Partial<LatencyWatchConfig> = {}
  ) {
    this.pingEngine = pingEngine;
    this.metricsCalculator = metricsCalculator;
    this.historyBuffer = historyBuffer;
    this.targetManager = targetManager;
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Start monitoring
   */
  start(): void {
    if (this.state === 'running') {
      return;
    }

    this.setState('running');
    this.runMonitoringLoop();
  }

  /**
   * Stop monitoring
   */
  stop(): void {
    if (this.intervalId) {
      clearTimeout(this.intervalId);
      this.intervalId = null;
    }
    
    this.pingEngine.cancelAll();
    this.setState('idle');
  }

  /**
   * Pause monitoring
   */
  pause(): void {
    if (this.state === 'running') {
      this.stop();
      this.setState('paused');
    }
  }

  /**
   * Resume monitoring
   */
  resume(): void {
    if (this.state === 'paused') {
      this.start();
    }
  }

  /**
   * Get current state
   */
  getState(): MonitoringState {
    return this.state;
  }

  /**
   * Run single ping cycle for all targets
   */
  async runSingleCycle(): Promise<Map<string, LatencyMetrics>> {
    const targets = this.targetManager.getEnabledTargets();
    const results = new Map<string, LatencyMetrics>();

    // Ping all targets in parallel
    const pingPromises = targets.map(async (target) => {
      try {
        const result = await this.pingEngine.ping(target);
        const metrics = this.historyBuffer.addResult(result);
        
        if (metrics) {
          results.set(target.id, metrics);
          this.notifyMetricsCallbacks(target.id, metrics);
        }
      } catch (error) {
        console.error(`Ping error for ${target.host}:`, error);
      }
    });

    await Promise.all(pingPromises);
    return results;
  }

  /**
   * Main monitoring loop
   */
  private async runMonitoringLoop(): Promise<void> {
    if (this.state !== 'running') {
      return;
    }

    try {
      await this.runSingleCycle();
    } catch (error) {
      console.error('Monitoring loop error:', error);
    }

    // Schedule next cycle
    this.intervalId = setTimeout(() => {
      this.runMonitoringLoop();
    }, this.config.pingInterval);
  }

  /**
   * Set monitoring state
   */
  private setState(state: MonitoringState): void {
    this.state = state;
    this.notifyStateCallbacks(state);
  }

  /**
   * Subscribe to metrics updates
   */
  onMetrics(callback: MetricsCallback): () => void {
    this.metricsCallbacks.push(callback);
    return () => {
      const index = this.metricsCallbacks.indexOf(callback);
      if (index > -1) {
        this.metricsCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Subscribe to state changes
   */
  onStateChange(callback: StateCallback): () => void {
    this.stateCallbacks.push(callback);
    return () => {
      const index = this.stateCallbacks.indexOf(callback);
      if (index > -1) {
        this.stateCallbacks.splice(index, 1);
      }
    };
  }

  /**
   * Notify metrics callbacks
   */
  private notifyMetricsCallbacks(targetId: string, metrics: LatencyMetrics): void {
    for (const callback of this.metricsCallbacks) {
      try {
        callback(targetId, metrics);
      } catch (error) {
        console.error('Metrics callback error:', error);
      }
    }
  }

  /**
   * Notify state callbacks
   */
  private notifyStateCallbacks(state: MonitoringState): void {
    for (const callback of this.stateCallbacks) {
      try {
        callback(state);
      } catch (error) {
        console.error('State callback error:', error);
      }
    }
  }

  /**
   * Get current metrics for all targets
   */
  getCurrentMetrics(): Map<string, LatencyMetrics> {
    return this.historyBuffer.getAllMetrics();
  }

  /**
   * Get history for a target
   */
  getHistory(targetId: string, limit?: number): HistoryEntry[] {
    return this.historyBuffer.getHistory(targetId, limit);
  }

  /**
   * Get target manager
   */
  getTargetManager(): TargetManager {
    return this.targetManager;
  }

  /**
   * Get history buffer
   */
  getHistoryBuffer(): HistoryBuffer {
    return this.historyBuffer;
  }

  /**
   * Update configuration
   */
  updateConfig(config: Partial<LatencyWatchConfig>): void {
    this.config = { ...this.config, ...config };
  }
}

// Singleton instance (will be initialized)
let monitorEngineInstance: MonitorEngine | null = null;

export function initMonitorEngine(
  pingEngine: PingEngine,
  metricsCalculator: MetricsCalculator,
  historyBuffer: HistoryBuffer,
  targetManager: TargetManager,
  config?: Partial<LatencyWatchConfig>
): MonitorEngine {
  monitorEngineInstance = new MonitorEngine(
    pingEngine,
    metricsCalculator,
    historyBuffer,
    targetManager,
    config
  );
  return monitorEngineInstance;
}

export function getMonitorEngine(): MonitorEngine | null {
  return monitorEngineInstance;
}
