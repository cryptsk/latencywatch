/**
 * CRYPTSK LatencyWatch - Target Manager
 * Manages monitoring targets with persistent storage
 */

import { randomUUID } from 'crypto';
import { PingTarget, DEFAULT_CONFIG, LatencyWatchConfig } from '../types';
import { HistoryBuffer } from './history-buffer';
import * as fs from 'fs';
import * as path from 'path';

const TARGETS_FILE = 'latencywatch-targets.json';

export class TargetManager {
  private targets = new Map<string, PingTarget>();
  private historyBuffer: HistoryBuffer;
  private config: LatencyWatchConfig;
  private storagePath: string;

  constructor(
    historyBuffer: HistoryBuffer,
    config: Partial<LatencyWatchConfig> = {},
    storageDir?: string
  ) {
    this.historyBuffer = historyBuffer;
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.storagePath = storageDir 
      ? path.join(storageDir, TARGETS_FILE)
      : path.join(process.cwd(), TARGETS_FILE);
    
    this.loadTargets();
  }

  /**
   * Add a new target
   */
  addTarget(host: string, alias?: string): PingTarget {
    // Validate host format
    if (!this.isValidHost(host)) {
      throw new Error(`Invalid host format: ${host}`);
    }

    // Check for duplicates
    for (const [, target] of this.targets) {
      if (target.host === host) {
        throw new Error(`Target already exists: ${host}`);
      }
    }

    const target: PingTarget = {
      id: randomUUID(),
      host,
      alias: alias || host,
      enabled: true,
      createdAt: Date.now(),
    };

    this.targets.set(target.id, target);
    this.historyBuffer.initTarget(target);
    this.saveTargets();

    return target;
  }

  /**
   * Remove a target
   */
  removeTarget(id: string): boolean {
    const target = this.targets.get(id);
    if (!target) {
      return false;
    }

    this.targets.delete(id);
    this.historyBuffer.removeTarget(id);
    this.saveTargets();

    return true;
  }

  /**
   * Enable/disable a target
   */
  setTargetEnabled(id: string, enabled: boolean): boolean {
    const target = this.targets.get(id);
    if (!target) {
      return false;
    }

    target.enabled = enabled;
    this.saveTargets();
    return true;
  }

  /**
   * Get target by ID
   */
  getTarget(id: string): PingTarget | undefined {
    return this.targets.get(id);
  }

  /**
   * Get all targets
   */
  getAllTargets(): PingTarget[] {
    return Array.from(this.targets.values());
  }

  /**
   * Get enabled targets
   */
  getEnabledTargets(): PingTarget[] {
    return this.getAllTargets().filter(t => t.enabled);
  }

  /**
   * Update target alias
   */
  updateAlias(id: string, alias: string): boolean {
    const target = this.targets.get(id);
    if (!target) {
      return false;
    }

    target.alias = alias;
    this.saveTargets();
    return true;
  }

  /**
   * Validate host format (IP or hostname)
   */
  private isValidHost(host: string): boolean {
    // IPv4 pattern
    const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
    
    // IPv6 pattern (simplified)
    const ipv6Pattern = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/;
    
    // Hostname pattern
    const hostnamePattern = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

    // Check if valid
    if (ipv4Pattern.test(host)) {
      // Validate octets
      const octets = host.split('.').map(Number);
      return octets.every(o => o >= 0 && o <= 255);
    }

    return ipv6Pattern.test(host) || hostnamePattern.test(host);
  }

  /**
   * Save targets to file
   */
  private saveTargets(): void {
    try {
      const data = {
        version: 1,
        targets: this.getAllTargets(),
      };
      fs.writeFileSync(this.storagePath, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Failed to save targets:', error);
    }
  }

  /**
   * Load targets from file
   */
  private loadTargets(): void {
    try {
      if (fs.existsSync(this.storagePath)) {
        const data = JSON.parse(fs.readFileSync(this.storagePath, 'utf-8'));
        
        if (data.version === 1 && Array.isArray(data.targets)) {
          for (const target of data.targets) {
            this.targets.set(target.id, target);
            this.historyBuffer.initTarget(target);
          }
        }
      }
    } catch (error) {
      console.error('Failed to load targets:', error);
    }
  }

  /**
   * Get storage path
   */
  getStoragePath(): string {
    return this.storagePath;
  }
}

// Will be initialized with history buffer
let targetManagerInstance: TargetManager | null = null;

export function initTargetManager(
  historyBuffer: HistoryBuffer,
  config?: Partial<LatencyWatchConfig>,
  storageDir?: string
): TargetManager {
  targetManagerInstance = new TargetManager(historyBuffer, config, storageDir);
  return targetManagerInstance;
}

export function getTargetManager(): TargetManager | null {
  return targetManagerInstance;
}
