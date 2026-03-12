/**
 * CRYPTSK LatencyWatch - History Buffer
 * In-memory circular buffer for storing ping history
 */

import { 
  PingResult, 
  LatencyMetrics, 
  HistoryEntry,
  TargetHistory,
  PingTarget,
  DEFAULT_CONFIG,
  ExportData
} from '../types';
import { MetricsCalculator } from './metrics-calculator';

export class HistoryBuffer {
  private config = DEFAULT_CONFIG;
  private targetHistories = new Map<string, TargetHistory>();
  private pendingResults = new Map<string, PingResult[]>();
  private metricsCalculator = new MetricsCalculator();
  private currentMetrics = new Map<string, LatencyMetrics>();

  /**
   * Initialize history for a target
   */
  initTarget(target: PingTarget): void {
    if (!this.targetHistories.has(target.id)) {
      this.targetHistories.set(target.id, {
        targetId: target.id,
        host: target.host,
        entries: [],
        maxEntries: this.config.historySize,
      });
      this.pendingResults.set(target.id, []);
    }
  }

  /**
   * Add a ping result to history
   */
  addResult(result: PingResult): LatencyMetrics | null {
    // Get or create pending results array
    let pending = this.pendingResults.get(result.targetId);
    if (!pending) {
      pending = [];
      this.pendingResults.set(result.targetId, pending);
    }

    // Add result to pending
    pending.push(result);

    // Keep only last N results for metrics calculation
    const maxPending = this.config.rollingWindowSize * 2;
    if (pending.length > maxPending) {
      pending.shift();
    }

    // Calculate metrics
    const metrics = this.metricsCalculator.calculateMetrics(pending);
    if (metrics) {
      this.currentMetrics.set(result.targetId, metrics);

      // Add to history
      const history = this.targetHistories.get(result.targetId);
      if (history) {
        const entry = this.metricsCalculator.createHistoryEntry(metrics);
        history.entries.push(entry);

        // Trim to max size
        if (history.entries.length > history.maxEntries) {
          history.entries = history.entries.slice(-history.maxEntries);
        }
      }
    }

    return metrics;
  }

  /**
   * Get current metrics for a target
   */
  getMetrics(targetId: string): LatencyMetrics | undefined {
    return this.currentMetrics.get(targetId);
  }

  /**
   * Get all current metrics
   */
  getAllMetrics(): Map<string, LatencyMetrics> {
    return new Map(this.currentMetrics);
  }

  /**
   * Get history for a target
   */
  getHistory(targetId: string, limit?: number): HistoryEntry[] {
    const history = this.targetHistories.get(targetId);
    if (!history) return [];
    
    if (limit) {
      return history.entries.slice(-limit);
    }
    return [...history.entries];
  }

  /**
   * Get all histories
   */
  getAllHistories(): Map<string, HistoryEntry[]> {
    const result = new Map<string, HistoryEntry[]>();
    for (const [id, history] of this.targetHistories) {
      result.set(id, [...history.entries]);
    }
    return result;
  }

  /**
   * Remove target and its history
   */
  removeTarget(targetId: string): void {
    this.targetHistories.delete(targetId);
    this.pendingResults.delete(targetId);
    this.currentMetrics.delete(targetId);
  }

  /**
   * Clear all history
   */
  clear(): void {
    this.targetHistories.clear();
    this.pendingResults.clear();
    this.currentMetrics.clear();
  }

  /**
   * Export all data
   */
  export(targets: PingTarget[]): ExportData {
    const history: Record<string, HistoryEntry[]> = {};
    const metrics: Record<string, LatencyMetrics> = {};

    for (const [id, h] of this.targetHistories) {
      history[id] = [...h.entries];
    }

    for (const [id, m] of this.currentMetrics) {
      metrics[id] = m;
    }

    return {
      exportedAt: Date.now(),
      targets,
      metrics,
      history,
    };
  }

  /**
   * Export as JSON string
   */
  exportJSON(targets: PingTarget[]): string {
    return JSON.stringify(this.export(targets), null, 2);
  }

  /**
   * Export as CSV
   */
  exportCSV(targets: PingTarget[]): string {
    const lines: string[] = [
      'target_id,host,timestamp,latency_ms,jitter_ms,packet_loss_pct'
    ];

    for (const [targetId, history] of this.targetHistories) {
      const target = targets.find(t => t.id === targetId);
      const host = target?.host || 'unknown';
      
      for (const entry of history.entries) {
        lines.push(
          `${targetId},${host},${entry.timestamp},${entry.latency ?? 'null'},${entry.jitter},${entry.packetLoss}`
        );
      }
    }

    return lines.join('\n');
  }

  /**
   * Get buffer statistics
   */
  getStats(): {
    targets: number;
    totalEntries: number;
    oldestEntry: number | null;
    newestEntry: number | null;
  } {
    let totalEntries = 0;
    let oldestEntry: number | null = null;
    let newestEntry: number | null = null;

    for (const [, history] of this.targetHistories) {
      totalEntries += history.entries.length;
      
      if (history.entries.length > 0) {
        const first = history.entries[0].timestamp;
        const last = history.entries[history.entries.length - 1].timestamp;
        
        if (oldestEntry === null || first < oldestEntry) {
          oldestEntry = first;
        }
        if (newestEntry === null || last > newestEntry) {
          newestEntry = last;
        }
      }
    }

    return {
      targets: this.targetHistories.size,
      totalEntries,
      oldestEntry,
      newestEntry,
    };
  }
}

// Singleton instance
export const historyBuffer = new HistoryBuffer();
