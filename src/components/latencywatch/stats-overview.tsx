/**
 * CRYPTSK LatencyWatch - Stats Overview
 */

'use client';

import { MetricCard } from './metric-card';
import type { LatencyMetrics } from '@/lib/latencywatch';

interface StatsOverviewProps {
  metrics: Record<string, LatencyMetrics>;
}

export function StatsOverview({ metrics }: StatsOverviewProps) {
  const stats = Object.values(metrics);
  
  if (stats.length === 0) {
    return null;
  }

  // Calculate aggregate stats
  const avgLatency = stats.reduce((sum, m) => sum + m.avgLatency, 0) / stats.length;
  const avgJitter = stats.reduce((sum, m) => sum + m.jitter, 0) / stats.length;
  const avgPacketLoss = stats.reduce((sum, m) => sum + m.packetLoss, 0) / stats.length;
  const healthyCount = stats.filter(m => m.status === 'healthy').length;
  const warningCount = stats.filter(m => m.status === 'warning').length;
  const criticalCount = stats.filter(m => m.status === 'critical').length;

  const overallStatus = criticalCount > 0 
    ? 'critical' 
    : warningCount > 0 
      ? 'warning' 
      : 'healthy';

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
      <MetricCard
        title="Average Latency"
        value={avgLatency.toFixed(1)}
        unit="ms"
        status={overallStatus}
        subtitle="All targets"
      />
      <MetricCard
        title="Average Jitter"
        value={avgJitter.toFixed(1)}
        unit="ms"
        status={avgJitter < 30 ? 'healthy' : avgJitter < 100 ? 'warning' : 'critical'}
        subtitle="All targets"
      />
      <MetricCard
        title="Packet Loss"
        value={avgPacketLoss.toFixed(1)}
        unit="%"
        status={avgPacketLoss < 5 ? 'healthy' : avgPacketLoss < 20 ? 'warning' : 'critical'}
        subtitle="Average"
      />
      <MetricCard
        title="Healthy"
        value={healthyCount}
        unit={`of ${stats.length}`}
        status="healthy"
        subtitle="Targets"
      />
      <MetricCard
        title="Warning"
        value={warningCount}
        unit={`of ${stats.length}`}
        status={warningCount > 0 ? 'warning' : 'healthy'}
        subtitle="Targets"
      />
      <MetricCard
        title="Critical"
        value={criticalCount}
        unit={`of ${stats.length}`}
        status={criticalCount > 0 ? 'critical' : 'healthy'}
        subtitle="Targets"
      />
    </div>
  );
}
