/**
 * CRYPTSK LatencyWatch - Monitor Control API
 * REST API for monitoring control
 */

import { NextRequest, NextResponse } from 'next/server';
import { createLatencyWatch, MonitoringState } from '@/lib/latencywatch';

// Singleton instance for API routes
let latencyWatchInstance: ReturnType<typeof createLatencyWatch> | null = null;

function getLatencyWatch() {
  if (!latencyWatchInstance) {
    latencyWatchInstance = createLatencyWatch({}, process.cwd());
  }
  return latencyWatchInstance;
}

// GET /api/monitor - Get monitor status
export async function GET() {
  const { monitor, historyBuffer, targetManager } = getLatencyWatch();
  
  return NextResponse.json({
    success: true,
    data: {
      state: monitor.getState(),
      targets: targetManager.getAllTargets(),
      stats: historyBuffer.getStats(),
    },
  });
}

// POST /api/monitor - Control monitor
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    const { monitor } = getLatencyWatch();

    switch (action) {
      case 'start':
        monitor.start();
        break;
      case 'stop':
        monitor.stop();
        break;
      case 'pause':
        monitor.pause();
        break;
      case 'resume':
        monitor.resume();
        break;
      case 'cycle':
        // Run a single cycle
        await monitor.runSingleCycle();
        break;
      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      data: {
        state: monitor.getState(),
      },
    });
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to control monitor' 
      },
      { status: 400 }
    );
  }
}
