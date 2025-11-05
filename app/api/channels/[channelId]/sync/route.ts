// API Route to sync videos from a channel

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { youtubeClient } from '@/lib/youtube/client';

interface RouteParams {
  params: Promise<{
    channelId: string;
  }>;
}

// POST /api/channels/[channelId]/sync - Sync videos from a channel
export async function POST(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const { channelId } = await params;

    // Check if channel exists
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
    });

    if (!channel) {
      return NextResponse.json(
        { error: 'Channel not found' },
        { status: 404 }
      );
    }

    // Get videos from YouTube API
    const { videos } = await youtubeClient.getChannelVideos(channelId, {
      maxResults: 50, // Get latest 50 videos
    });

    // Upsert videos to database
    let addedCount = 0;
    let updatedCount = 0;

    for (const video of videos) {
      const existingVideo = await prisma.video.findUnique({
        where: { id: video.id },
      });

      if (existingVideo) {
        await prisma.video.update({
          where: { id: video.id },
          data: {
            title: video.title,
            description: video.description,
            thumbnailUrl: video.thumbnailUrl,
            duration: video.duration,
            viewCount: video.viewCount,
            likeCount: video.likeCount,
            commentCount: video.commentCount,
          },
        });
        updatedCount++;
      } else {
        await prisma.video.create({
          data: {
            id: video.id,
            channelId: video.channelId,
            title: video.title,
            description: video.description,
            thumbnailUrl: video.thumbnailUrl,
            duration: video.duration,
            viewCount: video.viewCount,
            likeCount: video.likeCount,
            commentCount: video.commentCount,
            publishedAt: video.publishedAt,
          },
        });
        addedCount++;
      }
    }

    // Update channel stats
    await prisma.channel.update({
      where: { id: channelId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({
      success: true,
      added: addedCount,
      updated: updatedCount,
      total: videos.length,
    });
  } catch (error) {
    console.error('Error syncing channel:', error);
    return NextResponse.json(
      { error: 'Failed to sync channel' },
      { status: 500 }
    );
  }
}
