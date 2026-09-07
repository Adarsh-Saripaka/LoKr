import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import {
  ArrowLeft,
  Copy,
  Check,
  Edit2,
  Trash2,
  ExternalLink,
  Clock,
  Calendar,
  Star,
  Eye,
  EyeOff,
  Globe,
  Mail,
  User,
  ShieldCheck,
  FileText,
  Key,
} from 'lucide-react';
import { useVault } from '../hooks/useVault';
import { useClipboard } from '../hooks/useClipboard';
import { LetterAvatar } from '../components/LetterAvatar';
import { CategoryBadge } from '../components/CategoryBadge';
import { Button } from '../components/Button';
import { ConfirmModal } from '../components/ConfirmModal';
import { formatDate } from '../utils';
import toast from 'react-hot-toast';

export const CredentialDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { credentials, categories, deleteCredential, toggleFavorite } = useVault();
  const { copy, isCopied, secondsRemaining } = useClipboard();

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const credential = credentials.find((c) => c.id === id);
  const category = categories.find((c) => c.id === credential?.categoryId);

  if (!credential) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
        <h2 className="text-2xl font-bold text-white mb-2">
          Credential Not Found
        </h2>
        <p className="text-sm text-slate-400 mb-6">
          This credential might have been deleted or the link is invalid.
        </p>
        <Button variant="secondary" onClick={() => navigate('/vault')}>
          Back to Vault
        </Button>
      </div>
    );
  }

  const passwordValue = credential.fields.password || '';

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteCredential(credential.id);
      toast.success(`Deleted ${credential.name}`, { icon: '🗑️' });
      navigate('/vault');
    } catch {
      toast.error('Failed to delete credential');
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handleToggleFav = async () => {
    try {
      await toggleFavorite(credential.id);
      toast.success(
        credential.isFavorite
          ? `Removed ${credential.name} from favorites`
          : `Added ${credential.name} to favorites`
      );
    } catch {
      toast.error('Failed to update favorite');
    }
  };

  const schemaFields = category?.fields || [
    { key: 'url', label: 'Website URL', type: 'url', required: false },
    { key: 'username', label: 'Username', type: 'text', required: true },
    { key: 'email', label: 'Email', type: 'email', required: false },
    { key: 'notes', label: 'Notes', type: 'textarea', required: false },
  ];

  return (
    <div className="flex-1 p-8 md:p-12 max-w-5xl mx-auto w-full space-y-8 animate-fade-in">
      {/* Top Navigation & Action Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate('/vault')}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
          className="self-start"
        >
          Back to Vault
        </Button>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleToggleFav}
            leftIcon={
              <Star
                className={`w-4 h-4 ${
                  credential.isFavorite
                    ? 'fill-amber-400 text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]'
                    : 'text-slate-400'
                }`}
              />
            }
          >
            {credential.isFavorite ? 'Favorited' : 'Favorite'}
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate(`/vault/${credential.id}/edit`)}
            leftIcon={<Edit2 className="w-4 h-4" />}
          >
            Edit Credential
          </Button>

          <Button
            variant="danger"
            size="sm"
            onClick={() => setShowDeleteModal(true)}
            leftIcon={<Trash2 className="w-4 h-4" />}
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Main Detail Header Card */}
      <div className="bg-[#121627]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-8 sm:p-10 space-y-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-white/5">
          <div className="flex items-center gap-5">
            <LetterAvatar name={credential.name} size="xl" />
            <div className="space-y-1.5">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-3xl font-black text-white tracking-tight">
                  {credential.name}
                </h1>
                <CategoryBadge
                  name={category?.name || 'Logins'}
                  icon={category?.icon}
                />
              </div>
              <p className="text-base text-slate-300 font-mono font-medium">
                {credential.fields.username || credential.fields.email || 'No username specified'}
              </p>
            </div>
          </div>

          {/* Timestamps */}
          <div className="text-xs text-slate-400 space-y-1.5 sm:text-right bg-white/[0.03] p-3 rounded-xl border border-white/5">
            <div className="flex items-center sm:justify-end gap-2">
              <Clock className="w-4 h-4 text-blue-400" />
              <span>Modified: {formatDate(credential.updatedAt)}</span>
            </div>
            <div className="flex items-center sm:justify-end gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>Created: {formatDate(credential.createdAt)}</span>
            </div>
          </div>
        </div>

        {/* HERO ACTION: Prominent Copy Password Banner */}
        <div className="p-6 sm:p-7 rounded-2xl bg-gradient-to-r from-blue-900/30 via-indigo-900/30 to-purple-900/20 border-2 border-blue-500/40 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 flex-1 min-w-0">
            <div className="flex items-center justify-between pr-3">
              <span className="text-xs font-black text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                <Key className="w-4 h-4" />
                Vault Password
              </span>
              <button
                type="button"
                onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                className="text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 bg-white/10 hover:bg-white/15 px-3 py-1 rounded-lg transition-colors cursor-pointer"
              >
                {isPasswordVisible ? (
                  <>
                    <EyeOff className="w-4 h-4 text-slate-300" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4 text-slate-300" />
                    <span>Reveal</span>
                  </>
                )}
              </button>
            </div>
            <p className="font-mono text-2xl text-white font-bold tracking-wider truncate py-1 select-all">
              {isPasswordVisible ? passwordValue : '••••••••••••••••'}
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <Button
              variant="primary"
              size="lg"
              onClick={() => copy(passwordValue, credential.name)}
              className="w-full md:w-auto font-black text-base px-10 py-4 shadow-xl shadow-blue-500/30"
              leftIcon={isCopied ? <Check className="w-5 h-5 text-emerald-300" /> : <Copy className="w-5 h-5" />}
            >
              {isCopied ? 'Copied to Clipboard!' : 'Copy Password'}
            </Button>
            {isCopied && secondsRemaining > 0 && (
              <span className="text-xs text-amber-300 font-bold animate-pulse px-2 py-1 rounded-md bg-amber-500/10 border border-amber-500/20">
                Auto-clearing clipboard in {secondsRemaining}s
              </span>
            )}
          </div>
        </div>

        {/* Schema-driven Fields Grid */}
        <div className="space-y-4 pt-2">
          <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Credential Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {schemaFields
              .filter((f) => f.type !== 'password' && f.type !== 'textarea')
              .map((field) => {
                const val = credential.fields[field.key];
                if (!val) return null;

                const isUrl = field.type === 'url' || field.key === 'url';

                return (
                  <div
                    key={field.key}
                    className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2 hover:border-white/20 transition-colors"
                  >
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      {field.label}
                    </span>
                    <div className="flex items-center justify-between gap-3">
                      {isUrl ? (
                        <a
                          href={val.startsWith('http') ? val : `https://${val}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm font-semibold text-blue-400 hover:text-blue-300 hover:underline flex items-center gap-1.5 truncate"
                        >
                          <span className="truncate">{val}</span>
                          <ExternalLink className="w-4 h-4 shrink-0" />
                        </a>
                      ) : (
                        <p className="text-sm font-mono font-semibold text-white truncate">
                          {val}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={() => copy(val, field.label)}
                        title={`Copy ${field.label}`}
                        className="w-9 h-9 min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Notes Section */}
          {credential.fields.notes && (
            <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2 mt-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <FileText className="w-4 h-4 text-blue-400" />
                <span>Notes & Recovery Codes</span>
              </div>
              <p className="text-sm text-slate-200 whitespace-pre-wrap font-sans leading-relaxed pt-2">
                {credential.fields.notes}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        title={`Delete "${credential.name}"?`}
        message="Are you sure you want to permanently delete this credential from your vault? This action cannot be undone."
        confirmLabel="Delete Credential"
        cancelLabel="Keep Credential"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  );
};
