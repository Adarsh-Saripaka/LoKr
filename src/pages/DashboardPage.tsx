import React from 'react';
import { useNavigate } from 'react-router';
import { Plus, KeyRound, Filter, X, Sparkles, Layers } from 'lucide-react';
import { useVault } from '../hooks/useVault';
import { SearchBar } from '../components/SearchBar';
import { CredentialCard } from '../components/CredentialCard';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { StatusBar } from '../components/StatusBar';
import toast from 'react-hot-toast';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    credentials,
    categories,
    searchQuery,
    setSearchQuery,
    activeCategoryFilter,
    setCategoryFilter,
    toggleFavorite,
    getFilteredCredentials,
    isLoading,
  } = useVault();

  const filteredItems = getFilteredCredentials();
  const activeCategory = categories.find((c) => c.id === activeCategoryFilter);

  const handleToggleFav = async (id: string, name: string, isFav: boolean) => {
    try {
      await toggleFavorite(id);
      toast.success(isFav ? `Removed ${name} from favorites` : `Added ${name} to favorites`, {
        icon: isFav ? '☆' : '★',
        duration: 2000,
      });
    } catch {
      toast.error('Failed to update favorite');
    }
  };

  return (
    <div className="flex flex-col min-h-full">
      {/* Sticky Top Bar: Search + Add Action */}
      <div className="sticky top-0 z-30 bg-[#080a0f]/90 backdrop-blur-xl border-b border-white/10 px-8 py-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-5 shadow-lg">
        {/* Search Bar */}
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by site name, username, or email..."
        />

        {/* Primary Action Button */}
        <div className="flex items-center gap-3 shrink-0">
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
      </div>

      {/* Main Content Area */}
      <div className="flex-1 p-8 md:p-10 max-w-7xl mx-auto w-full flex flex-col justify-between space-y-8">
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center py-28">
            <div className="w-10 h-10 rounded-full border-3 border-blue-500 border-t-transparent animate-spin" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex-1 flex items-center justify-center py-20">
            <EmptyState
              icon={<KeyRound className="w-10 h-10 text-blue-400" />}
              title={
                searchQuery
                  ? 'No matching credentials'
                  : activeCategoryFilter
                  ? `No passwords in ${activeCategory?.name || 'this category'}`
                  : 'Your vault is empty'
              }
              description={
                searchQuery
                  ? `We couldn't find any credentials matching "${searchQuery}". Try another keyword or reset search.`
                  : activeCategoryFilter
                  ? 'You haven\'t added any passwords under this category yet.'
                  : 'Start by storing your first encrypted password locally on your device.'
              }
              actionLabel={
                searchQuery
                  ? 'Clear Search'
                  : activeCategoryFilter
                  ? 'View All Items'
                  : 'Add Your First Password'
              }
              onAction={
                searchQuery
                  ? () => setSearchQuery('')
                  : activeCategoryFilter
                  ? () => setCategoryFilter(null)
                  : () => navigate('/vault/add')
              }
            />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Header & Quick Category Filter Pills */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-white/5">
              <div>
                <h1 className="text-2xl font-black text-white tracking-tight">
                  {activeCategory ? activeCategory.name : 'All Vault Items'}
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                  Manage, inspect, or copy credentials. Everything is encrypted in local memory.
                </p>
              </div>

              {/* Category Filter Chips */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
                <button
                  type="button"
                  onClick={() => setCategoryFilter(null)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeCategoryFilter === null
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                      : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-white/5'
                  }`}
                >
                  All ({credentials.length})
                </button>
                {categories.map((cat) => {
                  const isSelected = activeCategoryFilter === cat.id;
                  const catCount = credentials.filter((c) => c.categoryId === cat.id).length;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoryFilter(isSelected ? null : cat.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                          : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-white/5'
                      }`}
                    >
                      <span>{cat.name}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-blue-800 text-blue-200' : 'bg-white/10 text-slate-400'}`}>
                        {catCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Credential Card Grid: 3 columns with spacious 24px gap */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredItems.map((credential) => {
                const category = categories.find((c) => c.id === credential.categoryId);
                return (
                  <CredentialCard
                    key={credential.id}
                    credential={credential}
                    category={category}
                    onClick={() => navigate(`/vault/${credential.id}`)}
                    onToggleFavorite={() => {
                      handleToggleFav(credential.id, credential.name, credential.isFavorite);
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom Status Bar */}
        <div className="pt-6">
          <StatusBar
            count={filteredItems.length}
            totalCount={credentials.length}
          />
        </div>
      </div>
    </div>
  );
};
