/**
 * CRYPTSK LatencyWatch - Status Badge Component
 */

'use client';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  status: 'healthy' | 'warning' | 'critical' | 'unknown';
  className?: string;
}

const statusConfig = {
  healthy: {
    label: 'Healthy',
    className: 'bg-lw-healthy/20 text-lw-healthy border-lw-healthy/30',
  },
  warning: {
    label: 'Warning',
    className: 'bg-lw-warning/20 text-lw-warning border-lw-warning/30',
  },
  critical: {
    label: 'Critical',
    className: 'bg-lw-critical/20 text-lw-critical border-lw-critical/30',
  },
  unknown: {
    label: 'Unknown',
    className: 'bg-secondary text-muted-foreground border-border',
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <Badge 
      variant="outline" 
      className={cn(config.className, className)}
    >
      {config.label}
    </Badge>
  );
}
