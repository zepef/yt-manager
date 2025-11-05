// API Route for individual video operations

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

interface RouteParams {
  params: Promise<{
    videoId: string;
  }>;
}

// PATCH /api/videos/[videoId] - Update video properties (favorite, watched)
export async function PATCH(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { videoId } = await params;
    const body = await request.json();

    const { favorite, watched } = body;

    const updateData: any = {};

    if (typeof favorite === 'boolean') {
      updateData.favorite = favorite;
    }

    if (typeof watched === 'boolean') {
      updateData.watched = watched;
      updateData.watchedAt = watched ? new Date() : null;
    }

    const video = await prisma.video.update({
      where: { id: videoId },
      data: updateData,
      include: { channel: true },
    });

    return NextResponse.json(video);
  } catch (error) {
    console.error('Error updating video:', error);
    return NextResponse.json(
      { error: 'Failed to update video' },
      { status: 500 }
    );
  }
}

// GET /api/videos/[videoId] - Get video details
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { videoId } = await params;

    const video = await prisma.video.findUnique({
      where: { id: videoId },
      include: { channel: true },
    });

    if (!video) {
      return NextResponse.json(
        { error: 'Video not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(video);
  } catch (error) {
    console.error('Error fetching video:', error);
    return NextResponse.json(
      { error: 'Failed to fetch video' },
      { status: 500 }
    );
  }
}
