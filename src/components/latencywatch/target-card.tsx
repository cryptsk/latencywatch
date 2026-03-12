/**
 * CRYPTSK LatencyWatch - Target Card Component
 */

'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { 
  Trash2, 
  Wifi,
  WifiOff,
  Clock,
  TrendingUp,
  AlertTriangle,
  Activity
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PingTarget, LatencyMetrics, HistoryEntry } from '@/lib/latencywatch';
import { StatusBadge } from './status-badge';
import { LatencyChart } from './latency-chart';

interface TargetCardProps {
  target: PingTarget;
  metrics?: LatencyMetrics;
  history: HistoryEntry[];
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
}

export function TargetCard({
  target,
  metrics,
  history,
  onToggle,
  onRemove,
}: TargetCardProps) {
  const [showChart, setShowChart] = useState(false);

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'healthy':
        return 'border-lw-healthy/50';
      case 'warning':
        return 'border-lw-warning/50';
      case 'critical':
        return 'border-lw-critical/50';
      default:
        return 'border-border';
    }
  };

  const getLatencyColor = (latency: number) => {
    if (latency < 50) return 'text-lw-healthy';
    if (latency < 100) return 'text-lw-warning';
    return 'text-lw-critical';
  };

  const getJitterColor = (jitter: number) => {
    if (jitter < 30) return 'text-lw-healthy';
    if (jitter < 100) return 'text-lw-warning';
    return 'text-lw-critical';
  };

  const getPacketLossColor = (loss: number) => {
    if (loss < 5) return 'text-lw-healthy';
    if (loss < 20) return 'text-lw-warning';
    return 'text-lw-critical';
  };

  return (
    <Card className={cn(
      'bg-card transition-all duration-300',
      getStatusColor(metrics?.status),
      !target.enabled && 'opacity-50'
    )}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn(
              'p-2 rounded-lg',
              metrics?.status === 'healthy' && 'bg-lw-healthy/20',
              metrics?.status === 'warning' && 'bg-lw-warning/20',
              metrics?.status === 'critical' && 'bg-lw-critical/20',
              !metrics?.status && 'bg-secondary',
            )}>
              {target.enabled ? (
                <Wifi className={cn(
                  'h-4 w-4',
                  metrics?.status === 'healthy' && 'text-lw-healthy',
                  metrics?.status === 'warning' && 'text-lw-warning',
                  metrics?.status === 'critical' && 'text-lw-critical',
                  !metrics?.status && 'text-muted-foreground',
                )} />
              ) : (
                <WifiOff className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
            <div>
              <CardTitle className="text-base font-semibold text-foreground">
                {target.alias || target.host}
              </CardTitle>
              <p className="text-xs text-muted-foreground">{target.host}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {metrics && <StatusBadge status={metrics.status} />}
            <Switch
              checked={target.enabled}
              onCheckedChange={() => onToggle(target.id)}
            />
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-lw-critical"
              onClick={() => onRemove(target.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {metrics ? (
          <div className="grid grid-cols-4 gap-4 mb-3">
            {/* Latency */}
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                <Clock className="h-3 w-3" />
                <span className="text-xs">Latency</span>
              </div>
              <div className={cn('text-lg font-bold', getLatencyColor(metrics.avgLatency))}>
                {metrics.avgLatency.toFixed(1)}
                <span className="text-xs text-muted-foreground ml-1">ms</span>
              </div>
              <div className="text-xs text-muted-foreground">
                {metrics.minLatency.toFixed(0)} - {metrics.maxLatency.toFixed(0)}
              </div>
            </div>

            {/* Jitter */}
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                <TrendingUp className="h-3 w-3" />
                <span className="text-xs">Jitter</span>
              </div>
              <div className={cn('text-lg font-bold', getJitterColor(metrics.jitter))}>
                {metrics.jitter.toFixed(1)}
                <span className="text-xs text-muted-foreground ml-1">ms</span>
              </div>
              <div className="text-xs text-muted-foreground">
                Roll: {metrics.rollingJitter.toFixed(0)}ms
              </div>
            </div>

            {/* Packet Loss */}
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                <AlertTriangle className="h-3 w-3" />
                <span className="text-xs">Loss</span>
              </div>
              <div className={cn('text-lg font-bold', getPacketLossColor(metrics.packetLoss))}>
                {metrics.packetLoss.toFixed(1)}
                <span className="text-xs text-muted-foreground ml-1">%</span>
              </div>
              <div className="text-xs text-muted-foreground">
                {metrics.packetsReceived}/{metrics.packetsSent}
              </div>
            </div>

            {/* Rolling Avg */}
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                <Activity className="h-3 w-3" />
                <span className="text-xs">Roll Avg</span>
              </div>
              <div className={cn('text-lg font-bold', getLatencyColor(metrics.rollingAvgLatency))}>
                {metrics.rollingAvgLatency.toFixed(1)}
                <span className="text-xs text-muted-foreground ml-1">ms</span>
              </div>
              <div className="text-xs text-muted-foreground">
                60s avg
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-4 text-muted-foreground">
            Waiting for data...
          </div>
        )}

        {/* Chart Toggle */}
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-muted-foreground hover:text-foreground"
          onClick={() => setShowChart(!showChart)}
        >
          {showChart ? 'Hide' : 'Show'} Chart
        </Button>

        {showChart && (
          <div className="mt-3">
            <LatencyChart 
              history={history.slice(-60)} 
              title="Last 60 seconds"
              height={150}
              showJitter
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
