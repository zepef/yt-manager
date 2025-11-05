'use client';

import { useEffect, useState } from 'react';
import { Channel } from '@/types';
import ChannelCard from '@/components/ChannelCard';
import Link from 'next/link';

export default function Home() {
  const [channels, setChannels] = useState<(Channel & { _count?: { videos: number } })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [syncingChannelId, setSyncingChannelId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newChannel, setNewChannel] = useState({ channelId: '', channelUrl: '', username: '' });
  const [error, setError] = useState('');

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
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!newChannel.channelId && !newChannel.channelUrl && !newChannel.username) {
      setError('Veuillez fournir un ID de chaîne, une URL ou un nom d\'utilisateur');
      return;
    }

    try {
      const response = await fetch('/api/channels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newChannel),
      });

      if (response.ok) {
        setNewChannel({ channelId: '', channelUrl: '', username: '' });
        setShowAddForm(false);
        loadChannels();
      } else {
        const data = await response.json();
        setError(data.error || 'Erreur lors de l\'ajout de la chaîne');
      }
    } catch (error) {
      setError('Erreur lors de l\'ajout de la chaîne');
    }
  };

  const handleSync = async (channelId: string) => {
    setSyncingChannelId(channelId);
    try {
      const response = await fetch(`/api/channels/${channelId}/sync`, {
        method: 'POST',
      });

      if (response.ok) {
        const data = await response.json();
        alert(`Synchronisation terminée : ${data.added} ajoutées, ${data.updated} mises à jour`);
        loadChannels();
      } else {
        alert('Erreur lors de la synchronisation');
      }
    } catch (error) {
      alert('Erreur lors de la synchronisation');
    } finally {
      setSyncingChannelId(null);
    }
  };

  const handleDelete = async (channelId: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette chaîne et toutes ses vidéos ?')) {
      return;
    }

    try {
      const response = await fetch(`/api/channels?id=${channelId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        loadChannels();
      } else {
        alert('Erreur lors de la suppression');
      }
    } catch (error) {
      alert('Erreur lors de la suppression');
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-zinc-600 dark:text-zinc-400">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            YouTube Manager
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Gérez vos chaînes YouTube et recherchez facilement dans vos vidéos
          </p>
        </div>

        {/* Navigation */}
        <div className="flex gap-4 mb-8">
          <Link
            href="/"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            Mes chaînes
          </Link>
          <Link
            href="/search"
            className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 rounded hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors"
          >
            Recherche avancée
          </Link>
        </div>

        {/* Add Channel Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors"
          >
            {showAddForm ? 'Annuler' : '+ Ajouter une chaîne'}
          </button>
        </div>

        {/* Add Channel Form */}
        {showAddForm && (
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
              Ajouter une chaîne YouTube
            </h2>

            <form onSubmit={handleAddChannel} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  ID de chaîne
                </label>
                <input
                  type="text"
                  value={newChannel.channelId}
                  onChange={(e) => setNewChannel({ ...newChannel, channelId: e.target.value })}
                  placeholder="UCxxxxxxxxxxxxxxxxxxxxxx"
                  className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  URL de la chaîne
                </label>
                <input
                  type="text"
                  value={newChannel.channelUrl}
                  onChange={(e) => setNewChannel({ ...newChannel, channelUrl: e.target.value })}
                  placeholder="https://www.youtube.com/@username"
                  className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Nom d'utilisateur
                </label>
                <input
                  type="text"
                  value={newChannel.username}
                  onChange={(e) => setNewChannel({ ...newChannel, username: e.target.value })}
                  placeholder="@username"
                  className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50"
                />
              </div>

              {error && (
                <div className="text-red-600 dark:text-red-400 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
              >
                Ajouter
              </button>
            </form>
          </div>
        )}

        {/* Channels List */}
        {channels.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-zinc-600 dark:text-zinc-400 mb-4">
              Aucune chaîne ajoutée pour le moment
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-500">
              Ajoutez des chaînes pour commencer à rechercher dans vos vidéos
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {channels.map((channel) => (
              <ChannelCard
                key={channel.id}
                channel={channel}
                onSync={handleSync}
                onDelete={handleDelete}
                isLoading={syncingChannelId === channel.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
