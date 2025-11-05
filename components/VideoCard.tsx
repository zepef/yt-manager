'use client';

import { Video } from '@/types';
import { formatDuration, formatNumber, formatRelativeTime, getYouTubeVideoUrl } from '@/lib/utils';
import Image from 'next/image';
import { useState } from 'react';

interface VideoCardProps {
  video: Video;
  onToggleFavorite?: (videoId: string, favorite: boolean) => void;
  onToggleWatched?: (videoId: string, watched: boolean) => void;
}

export default function VideoCard({ video, onToggleFavorite, onToggleWatched }: VideoCardProps) {
  const [isFavorite, setIsFavorite] = useState(video.favorite);
  const [isWatched, setIsWatched] = useState(video.watched);

  const handleFavorite = async () => {
    const newFavorite = !isFavorite;
    setIsFavorite(newFavorite);
    if (onToggleFavorite) {
      await onToggleFavorite(video.id, newFavorite);
    }
  };

  const handleWatched = async () => {
    const newWatched = !isWatched;
    setIsWatched(newWatched);
    if (onToggleWatched) {
      await onToggleWatched(video.id, newWatched);
    }
  };

  return (
    <div className="border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
      <a
        href={getYouTubeVideoUrl(video.id)}
        target="_blank"
        rel="noopener noreferrer"
        className="block relative"
      >
        {video.thumbnailUrl && (
          <div className="relative aspect-video bg-zinc-200 dark:bg-zinc-800">
            <Image
              src={video.thumbnailUrl}
              alt={video.title}
              fill
              className="object-cover"
            />
            {video.duration && (
              <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded">
                {formatDuration(video.duration)}
              </span>
            )}
          </div>
        )}
      </a>

      <div className="p-3">
        <a
          href={getYouTubeVideoUrl(video.id)}
          target="_blank"
          rel="noopener noreferrer"
          className="block"
        >
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 line-clamp-2 mb-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            {video.title}
          </h3>
        </a>

        {video.channel && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-2">
            {video.channel.title}
          </p>
        )}

        <div className="flex items-center gap-3 text-xs text-zinc-600 dark:text-zinc-400 mb-3">
          {video.viewCount !== null && video.viewCount !== undefined && (
            <span>{formatNumber(video.viewCount)} vues</span>
          )}
          {video.publishedAt && (
            <span>{formatRelativeTime(video.publishedAt)}</span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
          <button
            onClick={handleFavorite}
            className={`flex-1 px-3 py-1.5 text-sm rounded transition-colors ${
              isFavorite
                ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700'
            }`}
          >
            {isFavorite ? '★ Favori' : '☆ Favori'}
          </button>

          <button
            onClick={handleWatched}
            className={`flex-1 px-3 py-1.5 text-sm rounded transition-colors ${
              isWatched
                ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                : 'bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700'
            }`}
          >
            {isWatched ? '✓ Vu' : 'Marquer vu'}
          </button>
        </div>
      </div>
    </div>
  );
}
