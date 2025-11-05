// API Route for advanced video search

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/videos/search - Search videos with advanced filters
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Parse filters
    const channelIds = searchParams.get('channelIds')?.split(',').filter(Boolean);
    const query = searchParams.get('query') || '';
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');
    const minDuration = searchParams.get('minDuration');
    const maxDuration = searchParams.get('maxDuration');
    const minViews = searchParams.get('minViews');
    const maxViews = searchParams.get('maxViews');
    const sortBy = searchParams.get('sortBy') || 'publishedAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const onlyFavorites = searchParams.get('onlyFavorites') === 'true';
    const onlyUnwatched = searchParams.get('onlyUnwatched') === 'true';
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '20');

    // Build where clause
    const where: any = {
      AND: [],
    };

    // Channel filter
    if (channelIds && channelIds.length > 0) {
      where.AND!.push({
        channelId: { in: channelIds },
      });
    }

    // Text search (title or description)
    if (query) {
      where.AND!.push({
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ],
      });
    }

    // Date filters
    if (dateFrom || dateTo) {
      where.AND!.push({
        publishedAt: {
          ...(dateFrom && { gte: new Date(dateFrom) }),
          ...(dateTo && { lte: new Date(dateTo) }),
        },
      });
    }

    // Duration filters
    if (minDuration || maxDuration) {
      where.AND!.push({
        duration: {
          ...(minDuration && { gte: parseInt(minDuration) }),
          ...(maxDuration && { lte: parseInt(maxDuration) }),
        },
      });
    }

    // Views filters
    if (minViews || maxViews) {
      where.AND!.push({
        viewCount: {
          ...(minViews && { gte: parseInt(minViews) }),
          ...(maxViews && { lte: parseInt(maxViews) }),
        },
      });
    }

    // Favorites filter
    if (onlyFavorites) {
      where.AND!.push({ favorite: true });
    }

    // Unwatched filter
    if (onlyUnwatched) {
      where.AND!.push({ watched: false });
    }

    // Remove AND if empty
    if (where.AND!.length === 0) {
      delete where.AND;
    }

    // Build orderBy
    const orderBy: any = {};
    switch (sortBy) {
      case 'date':
      case 'publishedAt':
        orderBy.publishedAt = sortOrder as 'asc' | 'desc';
        break;
      case 'views':
      case 'viewCount':
        orderBy.viewCount = sortOrder as 'asc' | 'desc';
        break;
      case 'title':
        orderBy.title = sortOrder as 'asc' | 'desc';
        break;
      case 'duration':
        orderBy.duration = sortOrder as 'asc' | 'desc';
        break;
      default:
        orderBy.publishedAt = 'desc';
    }

    // Execute query
    const [videos, totalCount] = await Promise.all([
      prisma.video.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          channel: true,
        },
      }),
      prisma.video.count({ where }),
    ]);

    return NextResponse.json({
      videos,
      totalCount,
      page,
      pageSize,
      totalPages: Math.ceil(totalCount / pageSize),
    });
  } catch (error) {
    console.error('Error searching videos:', error);
    return NextResponse.json(
      { error: 'Failed to search videos' },
      { status: 500 }
    );
  }
}
