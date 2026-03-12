/**
 * CRYPTSK LatencyWatch - Metrics API
 * REST API for metrics retrieval
 */

import { NextRequest, NextResponse } from 'next/server';
import { createLatencyWatch } from '@/lib/latencywatch';

// Singleton instance for API routes
let latencyWatchInstance: ReturnType<typeof createLatencyWatch> | null = null;

function getLatencyWatch() {
  if (!latencyWatchInstance) {
    latencyWatchInstance = createLatencyWatch({}, process.cwd());
  }
  return latencyWatchInstance;
}

// GET /api/metrics - Get current metrics
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const targetId = searchParams.get('targetId');
  const history = searchParams.get('history');
  const limit = searchParams.get('limit');

  const { monitor, historyBuffer } = getLatencyWatch();

  // Get history for specific target
  if (targetId && history === 'true') {
    const historyData = historyBuffer.getHistory(
      targetId, 
      limit ? parseInt(limit) : undefined
    );
    return NextResponse.json({
      success: true,
      data: {
        targetId,
        history: historyData,
      },
    });
  }

  // Get all histories
  if (history === 'all') {
    const histories = historyBuffer.getAllHistories();
    return NextResponse.json({
      success: true,
      data: Object.fromEntries(histories),
    });
  }

  // Get metrics for specific target
  if (targetId) {
    const metrics = historyBuffer.getMetrics(targetId);
    return NextResponse.json({
      success: true,
      data: metrics,
    });
  }

  // Get all current metrics
  const metrics = monitor.getCurrentMetrics();
  const targets = getLatencyWatch().targetManager.getAllTargets();

  return NextResponse.json({
    success: true,
    data: {
      metrics: Object.fromEntries(metrics),
      targets,
      stats: historyBuffer.getStats(),
    },
  });
}
