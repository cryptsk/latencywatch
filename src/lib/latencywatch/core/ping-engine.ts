/**
 * CRYPTSK LatencyWatch - Ping Engine
 * TCP-based latency measurement (works in containers without ICMP permissions)
 */

import * as net from 'net';
import * as dns from 'dns';
import { PingResult, PingTarget, DEFAULT_CONFIG } from '../types';

// Common ports to try for TCP latency measurement
const TCP_PORTS = [443, 80, 53];

export class PingEngine {
  private config = DEFAULT_CONFIG;
  private sequenceCounter = 0;
  private activePings = new Map<string, AbortController>();

  /**
   * Execute a TCP-based "ping" to measure latency
   * Measures time to establish TCP connection
   */
  async ping(target: PingTarget): Promise<PingResult> {
    const sequence = ++this.sequenceCounter;
    const startTime = Date.now();

    return new Promise((resolve) => {
      // Create abort controller for timeout
      const abortController = new AbortController();
      this.activePings.set(target.id, abortController);

      // Set timeout
      const timeoutId = setTimeout(() => {
        abortController.abort();
        this.activePings.delete(target.id);
        resolve({
          targetId: target.id,
          host: target.host,
          timestamp: startTime,
          latency: null,
          sequence,
          success: false,
        });
      }, this.config.pingTimeout);

      // Try to measure latency using TCP connection
      this.measureTCPLatency(target.host, abortController.signal)
        .then((latency) => {
          clearTimeout(timeoutId);
          this.activePings.delete(target.id);
          
          if (latency !== null) {
            resolve({
              targetId: target.id,
              host: target.host,
              timestamp: startTime,
              latency,
              sequence,
              success: true,
            });
          } else {
            resolve({
              targetId: target.id,
              host: target.host,
              timestamp: startTime,
              latency: null,
              sequence,
              success: false,
            });
          }
        })
        .catch(() => {
          clearTimeout(timeoutId);
          this.activePings.delete(target.id);
          resolve({
            targetId: target.id,
            host: target.host,
            timestamp: startTime,
            latency: null,
            sequence,
            success: false,
          });
        });
    });
  }

  /**
   * Measure latency using TCP connection attempt
   */
  private async measureTCPLatency(host: string, signal: AbortSignal): Promise<number | null> {
    // First resolve DNS if needed
    let resolvedHost = host;
    
    // Check if it's an IP address
    const isIP = net.isIP(host) !== 0;
    
    if (!isIP) {
      try {
        // Resolve DNS and measure that time too
        const dnsStart = Date.now();
        const addresses = await this.resolveDNS(host, signal);
        if (addresses.length === 0) return null;
        resolvedHost = addresses[0];
        // DNS resolution time is part of latency
      } catch {
        return null;
      }
    }

    // Try connecting to common ports
    for (const port of TCP_PORTS) {
      if (signal.aborted) return null;
      
      try {
        const latency = await this.tcpConnect(resolvedHost, port, signal);
        if (latency !== null) {
          return latency;
        }
      } catch {
        // Try next port
        continue;
      }
    }

    return null;
  }

  /**
   * Resolve DNS hostname to IP address
   */
  private resolveDNS(hostname: string, signal: AbortSignal): Promise<string[]> {
    return new Promise((resolve, reject) => {
      if (signal.aborted) {
        reject(new Error('Aborted'));
        return;
      }

      const abortHandler = () => {
        reject(new Error('Aborted'));
      };
      signal.addEventListener('abort', abortHandler);

      dns.lookup(hostname, { all: true }, (err, addresses) => {
        signal.removeEventListener('abort', abortHandler);
        
        if (err) {
          reject(err);
        } else {
          resolve(addresses.map((addr) => addr.address));
        }
      });
    });
  }

  /**
   * Measure TCP connection time
   */
  private tcpConnect(host: string, port: number, signal: AbortSignal): Promise<number | null> {
    return new Promise((resolve) => {
      if (signal.aborted) {
        resolve(null);
        return;
      }

      const startTime = Date.now();
      const socket = new net.Socket();
      let resolved = false;

      const cleanup = () => {
        socket.destroy();
      };

      const onSuccess = () => {
        if (resolved) return;
        resolved = true;
        const latency = Date.now() - startTime;
        cleanup();
        resolve(latency);
      };

      const onError = () => {
        if (resolved) return;
        resolved = true;
        cleanup();
        resolve(null);
      };

      const abortHandler = () => {
        if (resolved) return;
        resolved = true;
        cleanup();
        resolve(null);
      };

      signal.addEventListener('abort', abortHandler);

      socket.setTimeout(this.config.pingTimeout);

      socket.on('connect', onSuccess);
      socket.on('timeout', onError);
      socket.on('error', onError);
      socket.on('close', () => {
        signal.removeEventListener('abort', abortHandler);
      });

      // Try to connect
      socket.connect(port, host);
    });
  }

  /**
   * Cancel any active ping for a target
   */
  cancelPing(targetId: string): void {
    const controller = this.activePings.get(targetId);
    if (controller) {
      controller.abort();
      this.activePings.delete(targetId);
    }
  }

  /**
   * Cancel all active pings
   */
  cancelAll(): void {
    for (const [targetId] of this.activePings) {
      this.cancelPing(targetId);
    }
  }

  /**
   * Get number of active pings
   */
  getActivePingCount(): number {
    return this.activePings.size;
  }
}

// Singleton instance
export const pingEngine = new PingEngine();
