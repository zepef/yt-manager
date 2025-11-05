'use client';

import { useEffect, useState } from 'react';
import { Channel, Video, SearchFilters } from '@/types';
import VideoCard from '@/components/VideoCard';
import Link from 'next/link';

export default function SearchPage() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  const [filters, setFilters] = useState<SearchFilters>({
    channelIds: [],
    query: '',
    sortBy: 'date',
    sortOrder: 'desc',
  });

  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    loadChannels();
  }, []);

  const loadChannels = async () => {
    try {
      const response = await fetch('/api/channels');
      if (response.ok) {
        const data = await response.json();
        setChannels(data);
      }
    } catch (error) {
      console.error('Error loading channels:', error);
    }
  };

  const handleSearch = async (page = 1) => {
    setIsLoading(true);
    setCurrentPage(page);

    try {
      const params = new URLSearchParams();

      if (filters.channelIds && filters.channelIds.length > 0) {
        params.append('channelIds', filters.channelIds.join(','));
      }
      if (filters.query) params.append('query', filters.query);
      if (filters.dateFrom) params.append('dateFrom', filters.dateFrom.toISOString());
      if (filters.dateTo) params.append('dateTo', filters.dateTo.toISOString());
      if (filters.minDuration) params.append('minDuration', filters.minDuration.toString());
      if (filters.maxDuration) params.append('maxDuration', filters.maxDuration.toString());
      if (filters.minViews) params.append('minViews', filters.minViews.toString());
      if (filters.maxViews) params.append('maxViews', filters.maxViews.toString());
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
      if (filters.onlyFavorites) params.append('onlyFavorites', 'true');
      if (filters.onlyUnwatched) params.append('onlyUnwatched', 'true');
      params.append('page', page.toString());

      const response = await fetch(`/api/videos/search?${params.toString()}`);

      if (response.ok) {
        const data = await response.json();
        setVideos(data.videos);
        setTotalCount(data.totalCount);
        setTotalPages(data.totalPages);
      }
    } catch (error) {
      console.error('Error searching videos:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleFavorite = async (videoId: string, favorite: boolean) => {
    await fetch(`/api/videos/${videoId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ favorite }),
    });
  };

  const handleToggleWatched = async (videoId: string, watched: boolean) => {
    await fetch(`/api/videos/${videoId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ watched }),
    });
  };

  const handleChannelToggle = (channelId: string) => {
    setFilters((prev) => {
      const channelIds = prev.channelIds || [];
      if (channelIds.includes(channelId)) {
        return { ...prev, channelIds: channelIds.filter((id) => id !== channelId) };
      } else {
        return { ...prev, channelIds: [...channelIds, channelId] };
      }
    });
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            Recherche avancée
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Recherchez dans vos vidéos avec des filtres puissants
          </p>
        </div>

        {/* Navigation */}
        <div className="flex gap-4 mb-8">
          <Link
            href="/"
            className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 rounded hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors"
          >
            Mes chaînes
          </Link>
          <Link
            href="/search"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            Recherche avancée
          </Link>
        </div>

        {/* Search Form */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-6 mb-6">
          <div className="space-y-4">
            {/* Query */}
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Recherche
              </label>
              <input
                type="text"
                value={filters.query}
                onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                placeholder="Mots-clés dans le titre ou la description..."
                className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
              />
            </div>

            {/* Channel Selection */}
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                Chaînes ({filters.channelIds?.length || 0} sélectionnées)
              </label>
              <div className="flex flex-wrap gap-2">
                {channels.map((channel) => (
                  <button
                    key={channel.id}
                    onClick={() => handleChannelToggle(channel.id)}
                    className={`px-3 py-1.5 text-sm rounded transition-colors ${
                      filters.channelIds?.includes(channel.id)
                        ? 'bg-blue-600 text-white'
                        : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 hover:bg-zinc-300 dark:hover:bg-zinc-700'
                    }`}
                  >
                    {channel.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Advanced Filters Toggle */}
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-blue-600 dark:text-blue-400 text-sm hover:underline"
            >
              {showAdvanced ? '- Masquer les filtres avancés' : '+ Afficher les filtres avancés'}
            </button>

            {/* Advanced Filters */}
            {showAdvanced && (
              <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                {/* Duration */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      Durée min (secondes)
                    </label>
                    <input
                      type="number"
                      value={filters.minDuration || ''}
                      onChange={(e) =>
                        setFilters({ ...filters, minDuration: parseInt(e.target.value) || undefined })
                      }
                      placeholder="Ex: 60"
                      className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      Durée max (secondes)
                    </label>
                    <input
                      type="number"
                      value={filters.maxDuration || ''}
                      onChange={(e) =>
                        setFilters({ ...filters, maxDuration: parseInt(e.target.value) || undefined })
                      }
                      placeholder="Ex: 600"
                      className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
                    />
                  </div>
                </div>

                {/* Views */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      Vues min
                    </label>
                    <input
                      type="number"
                      value={filters.minViews || ''}
                      onChange={(e) =>
                        setFilters({ ...filters, minViews: parseInt(e.target.value) || undefined })
                      }
                      placeholder="Ex: 1000"
                      className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      Vues max
                    </label>
                    <input
                      type="number"
                      value={filters.maxViews || ''}
                      onChange={(e) =>
                        setFilters({ ...filters, maxViews: parseInt(e.target.value) || undefined })
                      }
                      placeholder="Ex: 100000"
                      className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
                    />
                  </div>
                </div>

                {/* Sort */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      Trier par
                    </label>
                    <select
                      value={filters.sortBy}
                      onChange={(e) =>
                        setFilters({ ...filters, sortBy: e.target.value as any })
                      }
                      className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
                    >
                      <option value="date">Date de publication</option>
                      <option value="views">Nombre de vues</option>
                      <option value="title">Titre</option>
                      <option value="duration">Durée</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      Ordre
                    </label>
                    <select
                      value={filters.sortOrder}
                      onChange={(e) =>
                        setFilters({ ...filters, sortOrder: e.target.value as any })
                      }
                      className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
                    >
                      <option value="desc">Décroissant</option>
                      <option value="asc">Croissant</option>
                    </select>
                  </div>
                </div>

                {/* Checkboxes */}
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={filters.onlyFavorites}
                      onChange={(e) =>
                        setFilters({ ...filters, onlyFavorites: e.target.checked })
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-zinc-700 dark:text-zinc-300">
                      Favoris uniquement
                    </span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={filters.onlyUnwatched}
                      onChange={(e) =>
                        setFilters({ ...filters, onlyUnwatched: e.target.checked })
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-zinc-700 dark:text-zinc-300">
                      Non vues uniquement
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* Search Button */}
            <button
              onClick={() => handleSearch(1)}
              disabled={isLoading}
              className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Recherche...' : 'Rechercher'}
            </button>
          </div>
        </div>

        {/* Results */}
        {videos.length > 0 && (
          <>
            <div className="mb-4">
              <p className="text-zinc-600 dark:text-zinc-400">
                {totalCount} résultat{totalCount > 1 ? 's' : ''} trouvé{totalCount > 1 ? 's' : ''}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {videos.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  onToggleFavorite={handleToggleFavorite}
                  onToggleWatched={handleToggleWatched}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2">
                <button
                  onClick={() => handleSearch(currentPage - 1)}
                  disabled={currentPage === 1 || isLoading}
                  className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 rounded hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Précédent
                </button>
                <span className="px-4 py-2 text-zinc-900 dark:text-zinc-50">
                  Page {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => handleSearch(currentPage + 1)}
                  disabled={currentPage === totalPages || isLoading}
                  className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 rounded hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Suivant
                </button>
              </div>
            )}
          </>
        )}

        {!isLoading && videos.length === 0 && (
          <div className="text-center py-12">
            <p className="text-zinc-600 dark:text-zinc-400">
              Aucun résultat trouvé
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
