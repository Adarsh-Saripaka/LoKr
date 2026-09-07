import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  FolderTree,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  ExternalLink,
  Shield,
  Layers,
  Folder,
} from 'lucide-react';
import { useVault } from '../hooks/useVault';
import { Button } from '../components/Button';
import { ConfirmModal } from '../components/ConfirmModal';
import toast from 'react-hot-toast';

export const CategoriesPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    categories,
    credentials,
    addCategory,
    renameCategory,
    deleteCategory,
    setCategoryFilter,
  } = useVault();

  const [newCatName, setNewCatName] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    try {
      await addCategory(newCatName.trim());
      toast.success(`Category "${newCatName.trim()}" created`, { icon: '📁' });
      setNewCatName('');
      setIsAdding(false);
    } catch {
      toast.error('Failed to create category');
    }
  };

  const handleStartRename = (id: string, currentName: string) => {
    setEditingId(id);
    setEditingName(currentName);
  };

  const handleSaveRename = async (id: string) => {
    if (!editingName.trim()) return;
    try {
      await renameCategory(id, editingName.trim());
      toast.success('Category renamed', { icon: '✏️' });
      setEditingId(null);
    } catch {
      toast.error('Failed to rename category');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCategory(deleteTarget.id);
      toast.success(`Deleted category "${deleteTarget.name}". Credentials moved to Logins.`, {
        icon: '🗑️',
      });
      setDeleteTarget(null);
    } catch {
      toast.error('Failed to delete category');
    }
  };

  const handleSelectCategory = (catId: string) => {
    setCategoryFilter(catId);
    navigate('/vault');
  };

  return (
    <div className="flex-1 p-8 md:p-12 max-w-5xl mx-auto w-full space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/5">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/15 border border-blue-400/30 flex items-center justify-center text-blue-400 shadow-md">
              <FolderTree className="w-5 h-5" />
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Vault Categories
            </h1>
          </div>
          <p className="text-xs text-slate-400 pl-13">
            Organize credentials into schemas and folders. Click any category to filter the vault dashboard.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => setIsAdding(true)}
          leftIcon={<Plus className="w-5 h-5" />}
          className="shadow-xl shadow-blue-500/25 font-bold px-6"
        >
          New Category
        </Button>
      </div>

      {/* Inline Create Form */}
      {isAdding && (
        <form
          onSubmit={handleCreate}
          className="p-6 rounded-3xl bg-[#121627]/90 backdrop-blur-xl border border-blue-500/40 shadow-2xl space-y-4 animate-slide-up"
        >
          <h2 className="text-base font-bold text-white">
            Create New Category
          </h2>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="text"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="e.g. Crypto Wallets, Cloud Services, Work VPN"
              autoFocus
              className="flex-1 bg-white/[0.05] border border-white/10 focus:border-blue-500 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-inner"
            />
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => setIsAdding(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={!newCatName.trim()}
                className="font-bold"
              >
                Save Category
              </Button>
            </div>
          </div>
        </form>
      )}

      {/* Category List Cards */}
      <div className="space-y-4">
        {categories.map((cat) => {
          const itemCount = credentials.filter((c) => c.categoryId === cat.id).length;
          const isEditing = editingId === cat.id;

          return (
            <div
              key={cat.id}
              className="group p-5 rounded-2xl bg-[#121627]/90 hover:bg-[#181e35] border border-white/10 hover:border-blue-500/40 transition-all flex items-center justify-between gap-4 shadow-lg backdrop-blur-md"
            >
              {isEditing ? (
                <div className="flex items-center gap-3 flex-1">
                  <input
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    autoFocus
                    className="flex-1 bg-white/[0.08] border border-blue-500 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-inner"
                  />
                  <button
                    onClick={() => handleSaveRename(cat.id)}
                    className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center cursor-pointer shadow-md transition-colors"
                  >
                    <Check className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => handleSelectCategory(cat.id)}
                  className="flex items-center gap-4 cursor-pointer flex-1 select-none"
                >
                  <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-blue-400 group-hover:bg-gradient-to-br group-hover:from-blue-600 group-hover:to-indigo-600 group-hover:text-white transition-all shadow-md group-hover:scale-105">
                    <Layers className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white group-hover:text-blue-300 transition-colors">
                      {cat.name}
                    </h2>
                    <p className="text-xs text-slate-400 font-medium">
                      {itemCount} {itemCount === 1 ? 'credential' : 'credentials'} stored
                    </p>
                  </div>
                </div>
              )}

              {/* Action Buttons with Comfortable 42px Hit Areas */}
              <div className="flex items-center gap-2.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleSelectCategory(cat.id)}
                  rightIcon={<ExternalLink className="w-4 h-4" />}
                  className="hidden sm:inline-flex"
                >
                  Filter Vault
                </Button>

                <button
                  type="button"
                  onClick={() => handleStartRename(cat.id, cat.name)}
                  title="Rename category"
                  className="w-[42px] h-[42px] min-w-[42px] min-h-[42px] rounded-xl flex items-center justify-center text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all cursor-pointer"
                >
                  <Edit2 className="w-4 h-4" />
                </button>

                {cat.id !== 'cat-logins' && (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ id: cat.id, name: cat.name })}
                    title="Delete category"
                    className="w-[42px] h-[42px] min-w-[42px] min-h-[42px] rounded-xl flex items-center justify-center text-slate-400 hover:text-red-400 bg-white/5 hover:bg-red-500/10 border border-white/10 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title={`Delete Category "${deleteTarget?.name}"?`}
        message="Deleting this category will not delete any stored passwords. All credentials in this category will be safely reassigned to 'Logins'."
        confirmLabel="Delete Category"
        cancelLabel="Keep Category"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
