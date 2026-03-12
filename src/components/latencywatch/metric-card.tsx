/**
 * CRYPTSK LatencyWatch - Metric Card Component
 */

'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  status?: 'healthy' | 'warning' | 'critical';
  className?: string;
}

export function MetricCard({
  title,
  value,
  unit,
  subtitle,
  trend,
  status = 'healthy',
  className,
}: MetricCardProps) {
  const statusColors = {
    healthy: 'text-lw-healthy',
    warning: 'text-lw-warning',
    critical: 'text-lw-critical',
  };

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;

  return (
    <Card className={cn('bg-card border-border', className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-end gap-1">
          <span className={cn('text-2xl font-bold', statusColors[status])}>
            {value}
          </span>
          {unit && (
            <span className="text-sm text-muted-foreground mb-1">{unit}</span>
          )}
          {trend && (
            <TrendIcon className={cn(
              'h-4 w-4 mb-1 ml-1',
              trend === 'up' && 'text-lw-warning',
              trend === 'down' && 'text-lw-healthy',
              trend === 'neutral' && 'text-muted-foreground'
            )} />
          )}
        </div>
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
        )}
      </CardContent>
    </Card>
  );
}
