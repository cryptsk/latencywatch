/**
 * CRYPTSK LatencyWatch - Targets API
 * REST API for target management
 */

import { NextRequest, NextResponse } from 'next/server';
import { createLatencyWatch, PingTarget } from '@/lib/latencywatch';

// Singleton instance for API routes
let latencyWatchInstance: ReturnType<typeof createLatencyWatch> | null = null;

function getLatencyWatch() {
  if (!latencyWatchInstance) {
    latencyWatchInstance = createLatencyWatch({}, process.cwd());
  }
  return latencyWatchInstance;
}

// GET /api/targets - Get all targets
export async function GET() {
  const { targetManager } = getLatencyWatch();
  const targets = targetManager.getAllTargets();
  
  return NextResponse.json({
    success: true,
    data: targets,
  });
}

// POST /api/targets - Add a new target
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { host, alias } = body;

    if (!host) {
      return NextResponse.json(
        { success: false, error: 'Host is required' },
        { status: 400 }
      );
    }

    const { targetManager, historyBuffer } = getLatencyWatch();
    const target = targetManager.addTarget(host, alias);
    historyBuffer.initTarget(target);

    return NextResponse.json({
      success: true,
      data: target,
    });
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to add target' 
      },
      { status: 400 }
    );
  }
}

// DELETE /api/targets - Remove a target
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Target ID is required' },
        { status: 400 }
      );
    }

    const { targetManager, historyBuffer } = getLatencyWatch();
    const success = targetManager.removeTarget(id);

    return NextResponse.json({
      success,
      data: { id },
    });
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to remove target' 
      },
      { status: 400 }
    );
  }
}

// PATCH /api/targets - Update target
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, enabled, alias } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Target ID is required' },
        { status: 400 }
      );
    }

    const { targetManager } = getLatencyWatch();
    
    if (typeof enabled === 'boolean') {
      targetManager.setTargetEnabled(id, enabled);
    }
    
    if (alias) {
      targetManager.updateAlias(id, alias);
    }

    const target = targetManager.getTarget(id);

    return NextResponse.json({
      success: true,
      data: target,
    });
  } catch (error) {
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to update target' 
      },
      { status: 400 }
    );
  }
}
