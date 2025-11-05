// Types for YouTube Manager

export interface Channel {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  subscriberCount?: number;
  videoCount?: number;
  customUrl?: string;
  publishedAt?: Date;
  addedAt: Date;
  updatedAt: Date;
}

export interface Video {
  id: string;
  channelId: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  duration?: number; // in seconds
  viewCount?: number;
  likeCount?: number;
  commentCount?: number;
  publishedAt?: Date;
  addedAt: Date;
  favorite: boolean;
  watched: boolean;
  watchedAt?: Date;
  channel?: Channel;
}

export interface SearchFilters {
  channelIds?: string[];
  query?: string;
  dateFrom?: Date;
  dateTo?: Date;
  minDuration?: number; // in seconds
  maxDuration?: number; // in seconds
  minViews?: number;
  maxViews?: number;
  sortBy?: 'date' | 'views' | 'relevance' | 'title' | 'duration';
  sortOrder?: 'asc' | 'desc';
  onlyFavorites?: boolean;
  onlyUnwatched?: boolean;
}

export interface SearchResult {
  videos: Video[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface YouTubeChannelImport {
  channelId?: string;
  channelUrl?: string;
  username?: string;
}
