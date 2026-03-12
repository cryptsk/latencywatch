/**
 * CRYPTSK LatencyWatch - Main Dashboard
 * (c) CRYPTSK Pvt Ltd
 */

'use client';

import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { useLatencySocket } from '@/hooks/use-latency-socket';
import { ControlPanel } from './control-panel';
import { TargetCard } from './target-card';
import { AddTargetDialog } from './add-target-dialog';
import { StatsOverview } from './stats-overview';
import { LatencyChart } from './latency-chart';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { 
  Activity, 
  AlertCircle, 
  WifiOff,
  Shield,
  Moon,
  Sun,
  ExternalLink,
  Github
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';

export function LatencyDashboard() {
  const { theme, setTheme } = useTheme();
  const {
    connected,
    state,
    targets,
    metrics,
    histories,
    addTarget,
    removeTarget,
    toggleTarget,
    startMonitor,
    stopMonitor,
    pauseMonitor,
    resumeMonitor,
    exportJSON,
    exportCSV,
  } = useLatencySocket();

  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  // Auto-start monitoring when connected
  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    
    if (connected && state === 'idle' && targets.length > 0) {
      startMonitor();
    }
    
    return () => clearTimeout(timer);
  }, [connected, state, targets.length]);

  const handleExportJSON = () => {
    const data = {
      exportedAt: new Date().toISOString(),
      exportedBy: 'CRYPTSK LatencyWatch',
      version: '1.0.0',
      company: 'CRYPTSK Pvt Ltd',
      website: 'https://cryptsk.com',
      targets,
      metrics,
      histories,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cryptsk-latencywatch-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    const lines = [
      '# CRYPTSK LatencyWatch Export',
      `# Generated: ${new Date().toISOString()}`,
      '# Company: CRYPTSK Pvt Ltd',
      '# Website: https://cryptsk.com',
      '',
      'target_id,host,alias,timestamp,latency_ms,jitter_ms,packet_loss_pct'
    ];
    
    for (const [targetId, history] of Object.entries(histories)) {
      const target = targets.find(t => t.id === targetId);
      for (const entry of history) {
        lines.push(
          `${targetId},${target?.host || 'unknown'},${target?.alias || ''},${entry.timestamp},${entry.latency ?? 'null'},${entry.jitter},${entry.packetLoss}`
        );
      }
    }
    
    const csv = lines.join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cryptsk-latencywatch-export-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10">
                <Image
                  src="/logo.png"
                  alt="CRYPTSK Logo"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <div>
                <h1 className="text-lg font-bold text-foreground flex items-center gap-2">
                  CRYPTSK LatencyWatch
                  <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary font-normal">
                    v1.0.0
                  </span>
                </h1>
                <p className="text-xs text-muted-foreground">
                  Network Latency & Jitter Monitor
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 text-muted-foreground text-xs">
                <Shield className="h-3.5 w-3.5" />
                <span>Read-only</span>
              </div>
              {mounted && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  className="h-8 w-8"
                  title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                >
                  {theme === 'dark' ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                asChild
                className="h-8 w-8"
              >
                <a 
                  href="https://github.com/cryptsk/latencywatch" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  title="View on GitHub"
                >
                  <Github className="h-4 w-4" />
                </a>
              </Button>
              <AddTargetDialog onAdd={addTarget} />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 flex-1">
        {/* Connection Alert */}
        {!connected && (
          <Alert className="mb-6 border-amber-500/30 bg-amber-500/10 dark:bg-amber-500/10">
            <AlertCircle className="h-4 w-4 text-amber-500" />
            <AlertTitle className="text-amber-600 dark:text-amber-400">Connecting...</AlertTitle>
            <AlertDescription className="text-muted-foreground">
              Establishing connection to the monitoring service...
            </AlertDescription>
          </Alert>
        )}

        {/* Control Panel */}
        <div className="mb-6">
          <ControlPanel
            state={state}
            connected={connected}
            targetCount={targets.length}
            onStart={startMonitor}
            onStop={stopMonitor}
            onPause={pauseMonitor}
            onResume={resumeMonitor}
            onExportJSON={handleExportJSON}
            onExportCSV={handleExportCSV}
          />
        </div>

        {/* Stats Overview */}
        {Object.keys(metrics).length > 0 && (
          <div className="mb-6">
            <StatsOverview metrics={metrics} />
          </div>
        )}

        {/* Main Content */}
        <Tabs defaultValue="targets" className="space-y-4">
          <TabsList className="bg-card border border-border">
            <TabsTrigger value="targets" className="data-[state=active]:bg-secondary">
              Targets ({targets.length})
            </TabsTrigger>
            <TabsTrigger value="history" className="data-[state=active]:bg-secondary">
              History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="targets" className="space-y-4">
            {targets.length === 0 ? (
              <Card className="bg-card border-border">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <WifiOff className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">
                    No Targets Configured
                  </h3>
                  <p className="text-sm text-muted-foreground text-center max-w-md mb-4">
                    Add monitoring targets to start tracking latency, jitter, and packet loss.
                    Common targets include DNS servers, gateways, and cloud services.
                  </p>
                  <AddTargetDialog onAdd={addTarget} />
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
                {targets.map((target) => (
                  <TargetCard
                    key={target.id}
                    target={target}
                    metrics={metrics[target.id]}
                    history={histories[target.id] || []}
                    onToggle={toggleTarget}
                    onRemove={removeTarget}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            {targets.length === 0 ? (
              <Card className="bg-card border-border">
                <CardContent className="flex items-center justify-center py-12 text-muted-foreground">
                  No history available. Add targets to start monitoring.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {/* Target Selector */}
                <div className="flex gap-2 flex-wrap">
                  {targets.map((target) => (
                    <button
                      key={target.id}
                      onClick={() => setSelectedTargetId(target.id)}
                      className={cn(
                        'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                        selectedTargetId === target.id
                          ? 'bg-primary/20 text-primary border border-primary/30'
                          : 'bg-secondary text-muted-foreground hover:text-foreground border border-transparent'
                      )}
                    >
                      {target.alias || target.host}
                    </button>
                  ))}
                </div>

                {/* History Chart */}
                {selectedTargetId && histories[selectedTargetId] && (
                  <Card className="bg-card border-border">
                    <CardContent className="pt-6">
                      <LatencyChart
                        history={histories[selectedTargetId]}
                        title={`${targets.find(t => t.id === selectedTargetId)?.alias || 
                         targets.find(t => t.id === selectedTargetId)?.host} - 
                        Latency History (${histories[selectedTargetId].length} samples)`}
                        height={300}
                        showJitter
                      />
                    </CardContent>
                  </Card>
                )}

                {!selectedTargetId && (
                  <Card className="bg-card border-border">
                    <CardContent className="flex items-center justify-center py-12 text-muted-foreground">
                      Select a target to view its history
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/80 mt-auto">
        <div className="container mx-auto px-4 py-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Company Info */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <div className="relative w-6 h-6">
                  <Image
                    src="/logo.png"
                    alt="CRYPTSK"
                    fill
                    className="object-contain"
                  />
                </div>
                <span className="font-semibold text-sm">CRYPTSK Pvt Ltd</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Made with care for the Linux security community.
              </p>
              <div className="flex items-center gap-3 mt-2">
                <a 
                  href="https://cryptsk.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1"
                >
                  <ExternalLink className="h-3 w-3" />
                  cryptsk.com
                </a>
                <a 
                  href="mailto:info@cryptsk.com"
                  className="text-xs text-muted-foreground hover:text-primary"
                >
                  info@cryptsk.com
                </a>
              </div>
            </div>

            {/* Project Info */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-foreground">Project</span>
              <div className="flex flex-col gap-1">
                <a 
                  href="https://github.com/cryptsk/latencywatch" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1"
                >
                  <Github className="h-3 w-3" />
                  GitHub Repository
                </a>
                <a 
                  href="https://github.com/cryptsk/latencywatch/issues" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-xs text-muted-foreground hover:text-primary"
                >
                  Report Issues
                </a>
                <span className="text-xs text-muted-foreground">
                  License: MIT License
                </span>
              </div>
            </div>

            {/* Status */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-foreground">Status</span>
              <div className="flex items-center gap-2">
                <div className={cn(
                  'w-2 h-2 rounded-full',
                  connected ? 'bg-lw-healthy' : 'bg-lw-critical'
                )} />
                <span className="text-xs text-muted-foreground">
                  WebSocket: {connected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className={cn(
                  'w-2 h-2 rounded-full',
                  state === 'running' ? 'bg-lw-healthy' : state === 'paused' ? 'bg-lw-warning' : 'bg-muted-foreground'
                )} />
                <span className="text-xs text-muted-foreground">
                  Monitor: {state.charAt(0).toUpperCase() + state.slice(1)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  localhost only (secure)
                </span>
              </div>
            </div>
          </div>
          
          <div className="border-t border-border mt-4 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} CRYPTSK Pvt Ltd. All rights reserved.
            </span>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <a href="https://cryptsk.com" target="_blank" rel="noopener noreferrer" className="hover:text-primary">
                Website
              </a>
              <a href="mailto:info@cryptsk.com" className="hover:text-primary">
                Contact
              </a>
              <a href="https://github.com/cryptsk" target="_blank" rel="noopener noreferrer" className="hover:text-primary">
                GitHub
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
