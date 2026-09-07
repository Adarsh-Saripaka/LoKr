import React from 'react';
import { useNavigate } from 'react-router';
import { Star, Plus } from 'lucide-react';
import { useVault } from '../hooks/useVault';
import { CredentialCard } from '../components/CredentialCard';
import { SearchBar } from '../components/SearchBar';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { StatusBar } from '../components/StatusBar';
import toast from 'react-hot-toast';

export const FavoritesPage: React.FC = () => {
  const navigate = useNavigate();
  const { credentials, categories, toggleFavorite } = useVault();
  const [search, setSearch] = React.useState('');

  const favorites = credentials.filter((c) => c.isFavorite);
  const filteredFavorites = favorites.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.fields.username?.toLowerCase().includes(search.toLowerCase()) ||
      c.fields.email?.toLowerCase().includes(search.toLowerCase())
  );

  const handleToggleFav = async (id: string, name: string) => {
    try {
      await toggleFavorite(id);
      toast.success(`Removed ${name} from favorites`, { icon: '☆' });
    } catch {
      toast.error('Failed to update favorite');
    }
  };

  return (
    <div className="flex flex-col min-h-full">
      {/* Sticky Top Bar */}
      <div className="sticky top-0 z-30 bg-[#080a0f]/90 backdrop-blur-xl border-b border-white/10 px-8 py-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-5 shadow-lg">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search favorite passwords..."
        />

        <Button
          variant="primary"
          size="md"
          onClick={() => navigate('/vault/add')}
          leftIcon={<Plus className="w-5 h-5" />}
          className="shadow-xl shadow-blue-500/25 px-6 font-bold"
        >
          Add Password
        </Button>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 md:p-10 max-w-7xl mx-auto w-full flex flex-col justify-between space-y-8">
        {favorites.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-24">
            <EmptyState
              icon={<Star className="w-10 h-10 text-amber-400 fill-amber-400/30" />}
              title="No favorite credentials yet"
              description="Click the star icon on any credential in your vault to bookmark it here for instant one-click access."
              actionLabel="Explore All Vault Items"
              onAction={() => navigate('/vault')}
            />
          </div>
        ) : filteredFavorites.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-24">
            <EmptyState
              icon={<Star className="w-10 h-10 text-amber-400" />}
              title="No matching favorites"
              description={`We couldn't find any starred credentials matching "${search}".`}
              actionLabel="Clear Search"
              onAction={() => setSearch('')}
            />
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex items-center gap-3 pb-2 border-b border-white/5">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shadow-md">
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white tracking-tight">
                  Favorite Credentials
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Frequently accessed logins and API tokens pinned for high-speed retrieval.
                </p>
              </div>
            </div>

            {/* Credential Card Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredFavorites.map((credential) => {
                const category = categories.find((c) => c.id === credential.categoryId);
                return (
                  <CredentialCard
                    key={credential.id}
                    credential={credential}
                    category={category}
                    onClick={() => navigate(`/vault/${credential.id}`)}
                    onToggleFavorite={() => handleToggleFav(credential.id, credential.name)}
                  />
                );
              })}
            </div>
          </div>
        )}

        <div className="pt-6">
          <StatusBar count={filteredFavorites.length} totalCount={favorites.length} />
        </div>
      </div>
    </div>
  );
};
