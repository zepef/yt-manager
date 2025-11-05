// YouTube Data API v3 Client

import { google, youtube_v3 } from 'googleapis';

const youtube = google.youtube({
  version: 'v3',
  auth: process.env.YOUTUBE_API_KEY,
});

export class YouTubeClient {
  private client: youtube_v3.Youtube;

  constructor() {
    this.client = youtube;
  }

  /**
   * Get channel details by ID
   */
  async getChannel(channelId: string) {
    try {
      const response = await this.client.channels.list({
        part: ['snippet', 'statistics', 'contentDetails'],
        id: [channelId],
      });

      const channel = response.data.items?.[0];
      if (!channel) {
        throw new Error(`Channel not found: ${channelId}`);
      }

      return {
        id: channel.id!,
        title: channel.snippet?.title || '',
        description: channel.snippet?.description || '',
        thumbnailUrl: channel.snippet?.thumbnails?.high?.url || '',
        subscriberCount: parseInt(channel.statistics?.subscriberCount || '0'),
        videoCount: parseInt(channel.statistics?.videoCount || '0'),
        customUrl: channel.snippet?.customUrl || '',
        publishedAt: channel.snippet?.publishedAt ? new Date(channel.snippet.publishedAt) : null,
      };
    } catch (error) {
      console.error('Error fetching channel:', error);
      throw error;
    }
  }

  /**
   * Get channel ID from username or custom URL
   */
  async getChannelIdByUsername(username: string) {
    try {
      const response = await this.client.channels.list({
        part: ['id'],
        forHandle: username.startsWith('@') ? username : `@${username}`,
      });

      const channelId = response.data.items?.[0]?.id;
      if (!channelId) {
        // Try searching by custom URL
        const searchResponse = await this.client.search.list({
          part: ['snippet'],
          q: username,
          type: ['channel'],
          maxResults: 1,
        });
        return searchResponse.data.items?.[0]?.snippet?.channelId;
      }

      return channelId;
    } catch (error) {
      console.error('Error fetching channel by username:', error);
      throw error;
    }
  }

  /**
   * Get videos from a channel
   */
  async getChannelVideos(
    channelId: string,
    options: {
      maxResults?: number;
      pageToken?: string;
      publishedAfter?: Date;
      publishedBefore?: Date;
    } = {}
  ) {
    try {
      const { maxResults = 50, pageToken, publishedAfter, publishedBefore } = options;

      const response = await this.client.search.list({
        part: ['snippet'],
        channelId,
        maxResults,
        pageToken,
        order: 'date',
        type: ['video'],
        publishedAfter: publishedAfter?.toISOString(),
        publishedBefore: publishedBefore?.toISOString(),
      });

      const videoIds = response.data.items?.map(item => item.id?.videoId).filter(Boolean) as string[];

      if (videoIds.length === 0) {
        return {
          videos: [],
          nextPageToken: null,
        };
      }

      // Get video details
      const videosResponse = await this.client.videos.list({
        part: ['snippet', 'contentDetails', 'statistics'],
        id: videoIds,
      });

      const videos = videosResponse.data.items?.map(video => ({
        id: video.id!,
        channelId: video.snippet?.channelId!,
        title: video.snippet?.title || '',
        description: video.snippet?.description || '',
        thumbnailUrl: video.snippet?.thumbnails?.high?.url || '',
        duration: this.parseDuration(video.contentDetails?.duration || ''),
        viewCount: parseInt(video.statistics?.viewCount || '0'),
        likeCount: parseInt(video.statistics?.likeCount || '0'),
        commentCount: parseInt(video.statistics?.commentCount || '0'),
        publishedAt: video.snippet?.publishedAt ? new Date(video.snippet.publishedAt) : null,
      })) || [];

      return {
        videos,
        nextPageToken: response.data.nextPageToken,
      };
    } catch (error) {
      console.error('Error fetching channel videos:', error);
      throw error;
    }
  }

  /**
   * Search videos across multiple channels
   */
  async searchVideos(
    query: string,
    options: {
      channelIds?: string[];
      maxResults?: number;
      pageToken?: string;
      publishedAfter?: Date;
      publishedBefore?: Date;
      order?: 'date' | 'rating' | 'relevance' | 'title' | 'viewCount';
    } = {}
  ) {
    try {
      const { maxResults = 50, pageToken, publishedAfter, publishedBefore, order = 'relevance' } = options;

      // YouTube API doesn't support searching multiple channels at once
      // We'll need to search each channel separately if channelIds is provided
      if (options.channelIds && options.channelIds.length > 0) {
        const allVideos: any[] = [];

        for (const channelId of options.channelIds) {
          const response = await this.client.search.list({
            part: ['snippet'],
            channelId,
            q: query,
            maxResults: Math.ceil(maxResults / options.channelIds.length),
            pageToken,
            order,
            type: ['video'],
            publishedAfter: publishedAfter?.toISOString(),
            publishedBefore: publishedBefore?.toISOString(),
          });

          const videoIds = response.data.items?.map(item => item.id?.videoId).filter(Boolean) as string[];

          if (videoIds.length > 0) {
            const videosResponse = await this.client.videos.list({
              part: ['snippet', 'contentDetails', 'statistics'],
              id: videoIds,
            });

            const videos = videosResponse.data.items?.map(video => ({
              id: video.id!,
              channelId: video.snippet?.channelId!,
              title: video.snippet?.title || '',
              description: video.snippet?.description || '',
              thumbnailUrl: video.snippet?.thumbnails?.high?.url || '',
              duration: this.parseDuration(video.contentDetails?.duration || ''),
              viewCount: parseInt(video.statistics?.viewCount || '0'),
              likeCount: parseInt(video.statistics?.likeCount || '0'),
              commentCount: parseInt(video.statistics?.commentCount || '0'),
              publishedAt: video.snippet?.publishedAt ? new Date(video.snippet.publishedAt) : null,
            })) || [];

            allVideos.push(...videos);
          }
        }

        return {
          videos: allVideos,
          nextPageToken: null,
        };
      }

      // Search without channel restriction
      const response = await this.client.search.list({
        part: ['snippet'],
        q: query,
        maxResults,
        pageToken,
        order,
        type: ['video'],
        publishedAfter: publishedAfter?.toISOString(),
        publishedBefore: publishedBefore?.toISOString(),
      });

      const videoIds = response.data.items?.map(item => item.id?.videoId).filter(Boolean) as string[];

      if (videoIds.length === 0) {
        return {
          videos: [],
          nextPageToken: null,
        };
      }

      const videosResponse = await this.client.videos.list({
        part: ['snippet', 'contentDetails', 'statistics'],
        id: videoIds,
      });

      const videos = videosResponse.data.items?.map(video => ({
        id: video.id!,
        channelId: video.snippet?.channelId!,
        title: video.snippet?.title || '',
        description: video.snippet?.description || '',
        thumbnailUrl: video.snippet?.thumbnails?.high?.url || '',
        duration: this.parseDuration(video.contentDetails?.duration || ''),
        viewCount: parseInt(video.statistics?.viewCount || '0'),
        likeCount: parseInt(video.statistics?.likeCount || '0'),
        commentCount: parseInt(video.statistics?.commentCount || '0'),
        publishedAt: video.snippet?.publishedAt ? new Date(video.snippet.publishedAt) : null,
      })) || [];

      return {
        videos,
        nextPageToken: response.data.nextPageToken,
      };
    } catch (error) {
      console.error('Error searching videos:', error);
      throw error;
    }
  }

  /**
   * Parse ISO 8601 duration to seconds
   */
  private parseDuration(duration: string): number {
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return 0;

    const hours = parseInt(match[1] || '0');
    const minutes = parseInt(match[2] || '0');
    const seconds = parseInt(match[3] || '0');

    return hours * 3600 + minutes * 60 + seconds;
  }
}

export const youtubeClient = new YouTubeClient();
