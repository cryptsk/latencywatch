/**
 * CRYPTSK LatencyWatch - Control Panel
 */

'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Play, 
  Square, 
  Pause, 
  FileJson, 
  FileSpreadsheet,
  Activity,
  Server
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MonitoringState } from '@/lib/latencywatch';

interface ControlPanelProps {
  state: MonitoringState;
  connected: boolean;
  targetCount: number;
  onStart: () => void;
  onStop: () => void;
  onPause: () => void;
  onResume: () => void;
  onExportJSON: () => void;
  onExportCSV: () => void;
}

export function ControlPanel({
  state,
  connected,
  targetCount,
  onStart,
  onStop,
  onPause,
  onResume,
  onExportJSON,
  onExportCSV,
}: ControlPanelProps) {
  const stateConfig = {
    idle: { label: 'Idle', className: 'bg-secondary text-muted-foreground' },
    running: { label: 'Running', className: 'bg-lw-healthy/20 text-lw-healthy' },
    paused: { label: 'Paused', className: 'bg-lw-warning/20 text-lw-warning' },
    error: { label: 'Error', className: 'bg-lw-critical/20 text-lw-critical' },
  };

  const config = stateConfig[state];

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Control Panel
          </CardTitle>
          <div className="flex items-center gap-2">
            <div className={cn(
              'w-2 h-2 rounded-full',
              connected ? 'bg-lw-healthy' : 'bg-lw-critical'
            )} />
            <span className="text-xs text-muted-foreground">
              {connected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center gap-3">
          {/* Status Badge */}
          <div className="flex items-center gap-2">
            <Badge 
              variant="outline" 
              className={cn('border-border', config.className)}
            >
              <Activity className="h-3 w-3 mr-1" />
              {config.label}
            </Badge>
            <Badge variant="outline" className="border-border text-muted-foreground">
              <Server className="h-3 w-3 mr-1" />
              {targetCount} targets
            </Badge>
          </div>

          {/* Control Buttons */}
          <div className="flex items-center gap-2 ml-auto">
            {state === 'idle' && (
              <Button
                size="sm"
                onClick={onStart}
                className="bg-primary hover:bg-primary/90"
              >
                <Play className="h-4 w-4 mr-1" />
                Start
              </Button>
            )}

            {state === 'running' && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onPause}
                  className="border-lw-warning text-lw-warning hover:bg-lw-warning/10"
                >
                  <Pause className="h-4 w-4 mr-1" />
                  Pause
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={onStop}
                >
                  <Square className="h-4 w-4 mr-1" />
                  Stop
                </Button>
              </>
            )}

            {state === 'paused' && (
              <>
                <Button
                  size="sm"
                  onClick={onResume}
                  className="bg-primary hover:bg-primary/90"
                >
                  <Play className="h-4 w-4 mr-1" />
                  Resume
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={onStop}
                >
                  <Square className="h-4 w-4 mr-1" />
                  Stop
                </Button>
              </>
            )}
          </div>

          {/* Export Buttons */}
          <div className="flex items-center gap-2 border-l border-border pl-3">
            <Button
              size="sm"
              variant="ghost"
              onClick={onExportJSON}
              className="text-muted-foreground hover:text-foreground"
            >
              <FileJson className="h-4 w-4 mr-1" />
              JSON
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={onExportCSV}
              className="text-muted-foreground hover:text-foreground"
            >
              <FileSpreadsheet className="h-4 w-4 mr-1" />
              CSV
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
