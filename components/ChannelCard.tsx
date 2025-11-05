'use client';

import { Channel } from '@/types';
import { formatNumber, getYouTubeChannelUrl } from '@/lib/utils';
import Image from 'next/image';

interface ChannelCardProps {
  channel: Channel & { _count?: { videos: number } };
  onSync?: (channelId: string) => void;
  onDelete?: (channelId: string) => void;
  isLoading?: boolean;
}

export default function ChannelCard({ channel, onSync, onDelete, isLoading }: ChannelCardProps) {
  return (
    <div className="border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors">
      <div className="flex items-start gap-4">
        {/* Thumbnail */}
        {channel.thumbnailUrl && (
          <Image
            src={channel.thumbnailUrl}
            alt={channel.title}
            width={88}
            height={88}
            className="rounded-full"
          />
        )}

        {/* Channel Info */}
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 truncate">
            {channel.title}
          </h3>

          {channel.customUrl && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-2">
              {channel.customUrl}
            </p>
          )}

          {channel.description && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 mb-3">
              {channel.description}
            </p>
          )}

          <div className="flex items-center gap-4 text-sm text-zinc-600 dark:text-zinc-400">
            {channel.subscriberCount !== null && channel.subscriberCount !== undefined && (
              <span>{formatNumber(channel.subscriberCount)} abonnés</span>
            )}
            {channel.videoCount !== null && channel.videoCount !== undefined && (
              <span>{formatNumber(channel.videoCount)} vidéos</span>
            )}
            {channel._count?.videos !== undefined && (
              <span className="text-blue-600 dark:text-blue-400">
                {channel._count.videos} en cache
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          <a
            href={getYouTubeChannelUrl(channel.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 text-sm bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded transition-colors text-center"
          >
            Voir sur YT
          </a>

          {onSync && (
            <button
              onClick={() => onSync(channel.id)}
              disabled={isLoading}
              className="px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Sync...' : 'Synchroniser'}
            </button>
          )}

          {onDelete && (
            <button
              onClick={() => onDelete(channel.id)}
              disabled={isLoading}
              className="px-3 py-1.5 text-sm bg-red-600 hover:bg-red-700 text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Supprimer
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
