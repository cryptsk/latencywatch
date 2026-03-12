#!/usr/bin/env bun
/**
 * CRYPTSK LatencyWatch - CLI Tool
 * Network Latency & Jitter Monitor
 * 
 * (c) CRYPTSK Pvt Ltd
 * https://cryptsk.com
 */

import { createLatencyWatch, PingTarget, LatencyMetrics, MonitoringState } from '../src/lib/latencywatch';
import * as fs from 'fs';
import * as path from 'path';

const CLI_VERSION = '1.0.0';
const CLI_NAME = 'latencywatch';

// ANSI Colors
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
};

// Symbols
const symbols = {
  check: '✓',
  cross: '✗',
  bullet: '•',
  arrow: '→',
  clock: '⏱',
  chart: '📊',
  warning: '⚠',
  info: 'ℹ',
};

function printBanner() {
  console.log(`
${colors.cyan}${colors.bright}╔═══════════════════════════════════════════════════════════╗
║              CRYPTSK LatencyWatch v${CLI_VERSION}                  ║
║           Network Latency & Jitter Monitor                 ║
║                  (c) CRYPTSK Pvt Ltd                       ║
╚═══════════════════════════════════════════════════════════╝${colors.reset}
`);
}

function printHelp() {
  printBanner();
  console.log(`
${colors.bright}USAGE${colors.reset}
  ${CLI_NAME} <command> [options]

${colors.bright}COMMANDS${colors.reset}
  add <host> [alias]    Add a target to monitor
  remove <id|host>      Remove a target
  list                  List all targets
  start                 Start monitoring
  stop                  Stop monitoring
  status                Show current status and metrics
  export [--json|--csv] Export monitoring data
  clear                 Clear all targets and history
  help                  Show this help message
  version               Show version

${colors.bright}EXAMPLES${colors.reset}
  ${CLI_NAME} add 8.8.8.8 "Google DNS"
  ${CLI_NAME} add 1.1.1.1
  ${CLI_NAME} start
  ${CLI_NAME} status
  ${CLI_NAME} export --json
  ${CLI_NAME} remove 8.8.8.8

${colors.bright}OPTIONS${colors.reset}
  --json         Export in JSON format
  --csv          Export in CSV format
  --help, -h     Show help message
  --version, -v  Show version

${colors.bright}STATUS INDICATORS${colors.reset}
  ${colors.green}●${colors.reset} Healthy    Low latency, no packet loss
  ${colors.yellow}●${colors.reset} Warning    Elevated latency or packet loss
  ${colors.red}●${colors.reset} Critical   High latency or significant packet loss

${colors.bright}ABOUT${colors.reset}
  CRYPTSK LatencyWatch - Production-ready network monitoring tool
  Made with care for the Linux security community.
  
  Company:    CRYPTSK Pvt Ltd
  Website:    https://cryptsk.com
  Support:    info@cryptsk.com
  License:    MIT License
`);
}

function formatLatency(latency: number): string {
  if (latency < 50) return `${colors.green}${latency.toFixed(1)}ms${colors.reset}`;
  if (latency < 100) return `${colors.yellow}${latency.toFixed(1)}ms${colors.reset}`;
  return `${colors.red}${latency.toFixed(1)}ms${colors.reset}`;
}

function formatPacketLoss(loss: number): string {
  if (loss === 0) return `${colors.green}0%${colors.reset}`;
  if (loss < 5) return `${colors.green}${loss.toFixed(1)}%${colors.reset}`;
  if (loss < 20) return `${colors.yellow}${loss.toFixed(1)}%${colors.reset}`;
  return `${colors.red}${loss.toFixed(1)}%${colors.reset}`;
}

function formatJitter(jitter: number): string {
  if (jitter < 30) return `${colors.green}${jitter.toFixed(1)}ms${colors.reset}`;
  if (jitter < 100) return `${colors.yellow}${jitter.toFixed(1)}ms${colors.reset}`;
  return `${colors.red}${jitter.toFixed(1)}ms${colors.reset}`;
}

function getStatusSymbol(status: string): string {
  switch (status) {
    case 'healthy': return `${colors.green}●${colors.reset}`;
    case 'warning': return `${colors.yellow}●${colors.reset}`;
    case 'critical': return `${colors.red}●${colors.reset}`;
    default: return `${colors.white}○${colors.reset}`;
  }
}

// Initialize LatencyWatch
const latencyWatch = createLatencyWatch({}, process.cwd());
const { monitor, historyBuffer, targetManager } = latencyWatch;

// CLI Commands
const commands = {
  add: (args: string[]) => {
    if (args.length < 1) {
      console.error(`${colors.red}Error: Host is required${colors.reset}`);
      console.log(`Usage: ${CLI_NAME} add <host> [alias]`);
      process.exit(1);
    }
    
    const host = args[0];
    const alias = args[1];
    
    try {
      const target = targetManager.addTarget(host, alias);
      console.log(`${colors.green}${symbols.check}${colors.reset} Added target: ${colors.cyan}${target.host}${colors.reset}${alias ? ` (${alias})` : ''}`);
      console.log(`  ID: ${target.id}`);
    } catch (error) {
      console.error(`${colors.red}${symbols.cross} ${error instanceof Error ? error.message : 'Failed to add target'}${colors.reset}`);
      process.exit(1);
    }
  },

  remove: (args: string[]) => {
    if (args.length < 1) {
      console.error(`${colors.red}Error: Target ID or host is required${colors.reset}`);
      console.log(`Usage: ${CLI_NAME} remove <id|host>`);
      process.exit(1);
    }
    
    const identifier = args[0];
    const targets = targetManager.getAllTargets();
    const target = targets.find(t => t.id === identifier || t.host === identifier);
    
    if (!target) {
      console.error(`${colors.red}${symbols.cross} Target not found: ${identifier}${colors.reset}`);
      process.exit(1);
    }
    
    targetManager.removeTarget(target.id);
    console.log(`${colors.green}${symbols.check}${colors.reset} Removed target: ${target.host}`);
  },

  list: () => {
    const targets = targetManager.getAllTargets();
    
    if (targets.length === 0) {
      console.log(`${colors.yellow}No targets configured${colors.reset}`);
      console.log(`\nAdd a target with: ${CLI_NAME} add <host>`);
      return;
    }
    
    console.log(`\n${colors.bright}Configured Targets:${colors.reset}\n`);
    console.log('  ID                                   Host              Alias              Status');
    console.log('  ──────────────────────────────────── ───────────────── ────────────────── ──────');
    
    for (const target of targets) {
      const status = target.enabled ? `${colors.green}enabled${colors.reset}` : `${colors.red}disabled${colors.reset}`;
      console.log(`  ${target.id} ${target.host.padEnd(18)} ${(target.alias || '-').padEnd(18)} ${status}`);
    }
    
    console.log(`\n${colors.cyan}Total: ${targets.length} target(s)${colors.reset}`);
  },

  start: async () => {
    const targets = targetManager.getAllTargets();
    
    if (targets.length === 0) {
      console.log(`${colors.yellow}${symbols.warning} No targets configured${colors.reset}`);
      console.log(`Add a target with: ${CLI_NAME} add <host>`);
      return;
    }
    
    console.log(`${colors.cyan}${symbols.arrow} Starting latency monitor...${colors.reset}`);
    console.log(`${colors.cyan}${symbols.bullet}${colors.reset} Monitoring ${targets.length} target(s)\n`);
    console.log(`${colors.cyan}${symbols.bullet}${colors.reset} CRYPTSK LatencyWatch - https://cryptsk.com\n`);
    
    // Start monitoring
    monitor.start();
    
    // Subscribe to metrics
    monitor.onMetrics((targetId: string, metrics: LatencyMetrics) => {
      const target = targetManager.getTarget(targetId);
      const symbol = getStatusSymbol(metrics.status);
      
      process.stdout.write('\x1b[2K\r'); // Clear line
      
      console.log(
        `${symbol} ${colors.bright}${(target?.alias || target?.host || targetId).padEnd(20)}${colors.reset} ` +
        `Latency: ${formatLatency(metrics.avgLatency).padEnd(20)} ` +
        `Jitter: ${formatJitter(metrics.jitter).padEnd(16)} ` +
        `Loss: ${formatPacketLoss(metrics.packetLoss)}`
      );
    });
    
    // Keep running
    await new Promise(() => {});
  },

  stop: () => {
    monitor.stop();
    console.log(`${colors.green}${symbols.check}${colors.reset} Monitoring stopped`);
  },

  status: () => {
    const targets = targetManager.getAllTargets();
    const metrics = historyBuffer.getAllMetrics();
    const stats = historyBuffer.getStats();
    
    console.log(`\n${colors.bright}System Status:${colors.reset}\n`);
    console.log(`  Monitor State:  ${monitor.getState()}`);
    console.log(`  Targets:        ${targets.length}`);
    console.log(`  History Entries: ${stats.totalEntries}`);
    
    if (stats.oldestEntry && stats.newestEntry) {
      const duration = (stats.newestEntry - stats.oldestEntry) / 1000;
      console.log(`  History Span:   ${Math.floor(duration / 60)}m ${Math.floor(duration % 60)}s`);
    }
    
    if (targets.length === 0) {
      console.log(`\n${colors.yellow}No targets configured${colors.reset}`);
      return;
    }
    
    console.log(`\n${colors.bright}Target Metrics:${colors.reset}\n`);
    
    for (const target of targets) {
      const m = metrics.get(target.id);
      
      if (!m) {
        console.log(`  ${colors.white}○${colors.reset} ${target.host.padEnd(20)} ${colors.yellow}Waiting for data...${colors.reset}`);
        continue;
      }
      
      const symbol = getStatusSymbol(m.status);
      const statusText = m.status.toUpperCase();
      
      console.log(`\n  ${symbol} ${colors.bright}${(target.alias || target.host).padEnd(20)}${colors.reset} [${statusText}]`);
      console.log(`    ${colors.cyan}Host:${colors.reset}          ${target.host}`);
      console.log(`    ${colors.cyan}Latency:${colors.reset}       ${formatLatency(m.avgLatency)} (min: ${m.minLatency.toFixed(1)}ms, max: ${m.maxLatency.toFixed(1)}ms)`);
      console.log(`    ${colors.cyan}Jitter:${colors.reset}        ${formatJitter(m.jitter)}`);
      console.log(`    ${colors.cyan}Packet Loss:${colors.reset}   ${formatPacketLoss(m.packetLoss)} (${m.packetsReceived}/${m.packetsSent} packets)`);
      console.log(`    ${colors.cyan}Rolling Avg:${colors.reset}    ${formatLatency(m.rollingAvgLatency)} (60s)`);
    }
    
    console.log();
  },

  export: (args: string[]) => {
    const format = args.includes('--csv') ? 'csv' : 'json';
    const targets = targetManager.getAllTargets();
    
    if (format === 'csv') {
      console.log('# CRYPTSK LatencyWatch Export');
      console.log(`# Generated: ${new Date().toISOString()}`);
      console.log('# Company: CRYPTSK Pvt Ltd');
      console.log('# Website: https://cryptsk.com');
      console.log('');
      const csv = historyBuffer.exportCSV(targets);
      console.log(csv);
    } else {
      const json = historyBuffer.exportJSON(targets);
      console.log(json);
    }
  },

  clear: () => {
    const targets = targetManager.getAllTargets();
    for (const target of targets) {
      targetManager.removeTarget(target.id);
    }
    historyBuffer.clear();
    console.log(`${colors.green}${symbols.check}${colors.reset} All targets and history cleared`);
  },

  help: () => {
    printHelp();
  },

  version: () => {
    console.log(`CRYPTSK LatencyWatch v${CLI_VERSION}`);
    console.log('(c) CRYPTSK Pvt Ltd');
    console.log('https://cryptsk.com');
  },
};

// Parse arguments
function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
    commands.help();
    process.exit(0);
  }
  
  if (args[0] === '--version' || args[0] === '-v') {
    commands.version();
    process.exit(0);
  }
  
  const command = args[0];
  const commandArgs = args.slice(1).filter(a => !a.startsWith('--'));
  
  if (!(command in commands)) {
    console.error(`${colors.red}Unknown command: ${command}${colors.reset}`);
    console.log(`Run '${CLI_NAME} help' for usage information`);
    process.exit(1);
  }
  
  (commands as Record<string, (args: string[]) => void | Promise<void>>)[command](commandArgs);
}

main();
