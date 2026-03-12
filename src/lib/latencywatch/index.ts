/**
 * CRYPTSK LatencyWatch
 * Network Latency & Jitter Monitor
 * 
 * Main entry point for the core library
 */

// Types
export * from './types';

// Core modules
export { PingEngine, pingEngine } from './core/ping-engine';
export { MetricsCalculator, metricsCalculator } from './core/metrics-calculator';
export { HistoryBuffer, historyBuffer } from './core/history-buffer';
export { 
  TargetManager, 
  initTargetManager, 
  getTargetManager 
} from './core/target-manager';
export { 
  MonitorEngine, 
  initMonitorEngine, 
  getMonitorEngine,
  type MetricsCallback,
  type StateCallback,
} from './core/monitor';

// Convenience function to initialize everything
import { PingEngine } from './core/ping-engine';
import { MetricsCalculator } from './core/metrics-calculator';
import { HistoryBuffer } from './core/history-buffer';
import { initTargetManager } from './core/target-manager';
import { initMonitorEngine, MonitorEngine } from './core/monitor';
import { LatencyWatchConfig, DEFAULT_CONFIG } from './types';

export interface LatencyWatchInstance {
  monitor: MonitorEngine;
  historyBuffer: HistoryBuffer;
  targetManager: ReturnType<typeof initTargetManager>;
}

export function createLatencyWatch(
  config: Partial<LatencyWatchConfig> = {},
  storageDir?: string
): LatencyWatchInstance {
  const finalConfig = { ...DEFAULT_CONFIG, ...config };
  
  const pingEngine = new PingEngine();
  const metricsCalculator = new MetricsCalculator(finalConfig);
  const historyBuffer = new HistoryBuffer();
  
  const targetManager = initTargetManager(historyBuffer, finalConfig, storageDir);
  
  const monitor = initMonitorEngine(
    pingEngine,
    metricsCalculator,
    historyBuffer,
    targetManager,
    finalConfig
  );

  return {
    monitor,
    historyBuffer,
    targetManager,
  };
}
