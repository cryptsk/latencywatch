/**
 * CRYPTSK LatencyWatch - Export API
 * REST API for data export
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

// GET /api/export - Export data
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const format = searchParams.get('format') || 'json';

  const { historyBuffer, targetManager } = getLatencyWatch();
  const targets = targetManager.getAllTargets();

  if (format === 'csv') {
    const csv = historyBuffer.exportCSV(targets);
    
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="latencywatch-export-${Date.now()}.csv"`,
      },
    });
  }

  // Default to JSON
  const json = historyBuffer.exportJSON(targets);
  
  return new NextResponse(json, {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="latencywatch-export-${Date.now()}.json"`,
    },
  });
}
