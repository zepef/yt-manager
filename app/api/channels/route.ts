// API Routes for Channels

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { youtubeClient } from '@/lib/youtube/client';

// GET /api/channels - Get all channels
export async function GET() {
  try {
    const channels = await prisma.channel.findMany({
      orderBy: { title: 'asc' },
      include: {
        _count: {
          select: { videos: true },
        },
      },
    });

    return NextResponse.json(channels);
  } catch (error) {
    console.error('Error fetching channels:', error);
    return NextResponse.json(
      { error: 'Failed to fetch channels' },
      { status: 500 }
    );
  }
}

// POST /api/channels - Add a new channel
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { channelId, channelUrl, username } = body;

    let finalChannelId = channelId;

    // If username is provided, get channel ID
    if (username && !finalChannelId) {
      finalChannelId = await youtubeClient.getChannelIdByUsername(username);
      if (!finalChannelId) {
        return NextResponse.json(
          { error: 'Channel not found' },
          { status: 404 }
        );
      }
    }

    // If channel URL is provided, extract channel ID
    if (channelUrl && !finalChannelId) {
      const match = channelUrl.match(/(?:channel\/|c\/|user\/|@)([^\/\?]+)/);
      if (match) {
        const identifier = match[1];
        if (identifier.startsWith('@') || channelUrl.includes('/c/') || channelUrl.includes('/user/')) {
          finalChannelId = await youtubeClient.getChannelIdByUsername(identifier);
        } else {
          finalChannelId = identifier;
        }
      }
    }

    if (!finalChannelId) {
      return NextResponse.json(
        { error: 'Channel ID is required' },
        { status: 400 }
      );
    }

    // Check if channel already exists
    const existingChannel = await prisma.channel.findUnique({
      where: { id: finalChannelId },
    });

    if (existingChannel) {
      return NextResponse.json(
        { error: 'Channel already exists', channel: existingChannel },
        { status: 409 }
      );
    }

    // Fetch channel details from YouTube
    const channelData = await youtubeClient.getChannel(finalChannelId);

    // Save to database
    const channel = await prisma.channel.create({
      data: {
        id: channelData.id,
        title: channelData.title,
        description: channelData.description,
        thumbnailUrl: channelData.thumbnailUrl,
        subscriberCount: channelData.subscriberCount,
        videoCount: channelData.videoCount,
        customUrl: channelData.customUrl,
        publishedAt: channelData.publishedAt,
      },
    });

    return NextResponse.json(channel, { status: 201 });
  } catch (error) {
    console.error('Error adding channel:', error);
    return NextResponse.json(
      { error: 'Failed to add channel' },
      { status: 500 }
    );
  }
}

// DELETE /api/channels?id={channelId} - Delete a channel
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const channelId = searchParams.get('id');

    if (!channelId) {
      return NextResponse.json(
        { error: 'Channel ID is required' },
        { status: 400 }
      );
    }

    await prisma.channel.delete({
      where: { id: channelId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting channel:', error);
    return NextResponse.json(
      { error: 'Failed to delete channel' },
      { status: 500 }
    );
  }
}
