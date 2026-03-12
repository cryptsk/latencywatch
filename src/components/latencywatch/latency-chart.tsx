/**
 * CRYPTSK LatencyWatch - Latency Chart Component
 */

'use client';

import { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Line,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { HistoryEntry } from '@/lib/latencywatch';

interface LatencyChartProps {
  history: HistoryEntry[];
  title?: string;
  height?: number;
  showJitter?: boolean;
  showPacketLoss?: boolean;
}

export function LatencyChart({
  history,
  title = 'Latency History',
  height = 200,
  showJitter = false,
}: LatencyChartProps) {
  const chartData = useMemo(() => {
    return history.map((entry, index) => ({
      time: new Date(entry.timestamp).toLocaleTimeString(),
      latency: entry.latency ?? null,
      jitter: entry.jitter,
      packetLoss: entry.packetLoss,
      index,
    }));
  }, [history]);

  const maxLatency = useMemo(() => {
    const valid = history.filter(h => h.latency !== null).map(h => h.latency!);
    return Math.max(...valid, 100);
  }, [history]);

  if (history.length === 0) {
    return (
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-48 text-muted-foreground">
          No data available yet
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border-border">
      {title && (
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        </CardHeader>
      )}
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="latencyGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--lw-healthy))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--lw-healthy))" stopOpacity={0} />
              </linearGradient>
              {showJitter && (
                <linearGradient id="jitterGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--lw-warning))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--lw-warning))" stopOpacity={0} />
                </linearGradient>
              )}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="time" 
              stroke="hsl(var(--muted-foreground))" 
              fontSize={10}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis 
              stroke="hsl(var(--muted-foreground))" 
              fontSize={10}
              tickLine={false}
              domain={[0, maxLatency * 1.2]}
              tickFormatter={(value) => `${value}ms`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                color: 'hsl(var(--foreground))',
              }}
              labelStyle={{ color: 'hsl(var(--muted-foreground))' }}
              formatter={(value: number | null, name: string) => {
                if (value === null) return ['Timeout', name];
                if (name === 'latency') return [`${value.toFixed(1)} ms`, 'Latency'];
                if (name === 'jitter') return [`${value.toFixed(1)} ms`, 'Jitter'];
                if (name === 'packetLoss') return [`${value.toFixed(1)}%`, 'Packet Loss'];
                return [value, name];
              }}
            />
            <Area
              type="monotone"
              dataKey="latency"
              stroke="hsl(var(--lw-healthy))"
              strokeWidth={2}
              fill="url(#latencyGradient)"
              connectNulls={false}
            />
            {showJitter && (
              <Line
                type="monotone"
                dataKey="jitter"
                stroke="hsl(var(--lw-warning))"
                strokeWidth={1.5}
                dot={false}
                strokeDasharray="4 4"
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
