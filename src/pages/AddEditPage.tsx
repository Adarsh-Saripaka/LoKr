import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { ArrowLeft, Save, Sparkles, X, Shield, Lock } from 'lucide-react';
import { useVault } from '../hooks/useVault';
import { useUnsavedChanges } from '../hooks/useUnsavedChanges';
import { usePasswordGenerator } from '../hooks/usePasswordGenerator';
import { DynamicForm } from '../components/DynamicForm';
import { FormField } from '../components/FormField';
import { Button } from '../components/Button';
import { ConfirmModal } from '../components/ConfirmModal';
import { StrengthMeter } from '../components/StrengthMeter';
import toast from 'react-hot-toast';

export const AddEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const { credentials, categories, addCredential, updateCredential } = useVault();
  const { generate: generatePasswordValue, strength } = usePasswordGenerator();

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('cat-logins');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (isEditing && id) {
      const existing = credentials.find((c) => c.id === id);
      if (existing) {
        setName(existing.name);
        setCategoryId(existing.categoryId);
        setFields(existing.fields || {});
      } else {
        toast.error('Credential not found');
        navigate('/vault');
      }
    } else {
      const defaultCat = categories.find((c) => c.id === 'cat-logins') || categories[0];
      if (defaultCat) setCategoryId(defaultCat.id);
    }
  }, [id, isEditing, credentials, categories, navigate]);

  const { showPrompt, guardNavigation, confirmDiscard, cancelDiscard } =
    useUnsavedChanges(isDirty);

  const activeCategory =
    categories.find((c) => c.id === categoryId) || categories[0];

  const handleFieldChange = (key: string, value: string) => {
    setIsDirty(true);
    setFields((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleNameChange = (val: string) => {
    setIsDirty(true);
    setName(val);
    if (errors.name) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.name;
        return next;
      });
    }
  };

  const handleCategoryChange = (newCatId: string) => {
    setIsDirty(true);
    setCategoryId(newCatId);
  };

  const handleGeneratePasswordForField = (fieldKey: string) => {
    const newPass = generatePasswordValue();
    handleFieldChange(fieldKey, newPass);
    toast.success('Generated new strong password', { icon: '✨' });
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Credential / Service name is required';
    }

    if (activeCategory) {
      for (const field of activeCategory.fields) {
        if (field.required && !fields[field.key]?.trim()) {
          newErrors[field.key] = `${field.label} is required`;
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSaving(true);
    try {
      if (isEditing && id) {
        await updateCredential(id, {
          name: name.trim(),
          categoryId,
          fields,
        });
        toast.success(`Updated "${name}"`, { icon: '💾' });
        setIsDirty(false);
        navigate(`/vault/${id}`);
      } else {
        const newCred = await addCredential({
          name: name.trim(),
          categoryId,
          isFavorite: false,
          fields,
        });
        toast.success(`Saved "${name}" to vault`, { icon: '🎉' });
        setIsDirty(false);
        navigate(`/vault/${newCred.id}`);
      }
    } catch {
      toast.error('Failed to save credential');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex-1 p-8 md:p-12 max-w-3xl mx-auto w-full space-y-8 animate-fade-in">
      {/* Top Bar with Cancel / Discard Guard */}
      <div className="flex items-center justify-between">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => guardNavigation(() => navigate(isEditing ? `/vault/${id}` : '/vault'))}
          leftIcon={<ArrowLeft className="w-4 h-4" />}
        >
          Cancel
        </Button>
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 py-1 rounded-full bg-white/5 border border-white/10">
          {isEditing ? 'Editing Vault Item' : 'New Vault Item'}
        </span>
      </div>

      <div className="bg-[#121627]/90 backdrop-blur-xl border border-white/10 rounded-3xl p-8 sm:p-10 shadow-2xl space-y-8">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            {isEditing ? `Edit ${name || 'Credential'}` : 'Add New Credential'}
          </h1>
          <p className="text-sm text-slate-400 mt-1.5">
            All fields are encrypted in local memory. Only your master key can decrypt this data.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Item Name / Service */}
          <FormField
            label="Service / Website Name"
            required
            error={errors.name}
            htmlFor="name"
          >
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. GitHub, Google, Work VPN, Netflix"
              autoFocus
              className={`w-full bg-white/[0.04] hover:bg-white/[0.06] border ${
                errors.name ? 'border-red-500' : 'border-white/10'
              } focus:border-blue-500 rounded-xl px-4 py-3 text-sm font-medium text-white placeholder:text-slate-400 transition-all shadow-inner`}
            />
          </FormField>

          {/* Category Dropdown */}
          <FormField label="Category" htmlFor="category">
            <select
              id="category"
              value={categoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full bg-[#121627] border border-white/10 hover:border-white/20 focus:border-blue-500 rounded-xl px-4 py-3 text-sm font-medium text-white transition-all cursor-pointer shadow-inner"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-[#121627] text-white py-2">
                  {cat.name}
                </option>
              ))}
            </select>
          </FormField>

          {/* Schema-driven Dynamic Form for the selected Category */}
          {activeCategory && (
            <DynamicForm
              fields={activeCategory.fields}
              values={fields}
              onChange={handleFieldChange}
              errors={errors}
              onGeneratePassword={handleGeneratePasswordForField}
            />
          )}

          {/* Password strength indicator if password exists */}
          {fields.password && (
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10">
              <StrengthMeter score={strength.score} label={strength.label} />
            </div>
          )}

          {/* Action Buttons: Primary / Secondary */}
          <div className="pt-6 border-t border-white/10 flex items-center justify-end gap-4">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => guardNavigation(() => navigate(isEditing ? `/vault/${id}` : '/vault'))}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSaving}
              leftIcon={<Save className="w-5 h-5" />}
              className="px-8 font-bold"
            >
              {isEditing ? 'Save Changes' : 'Save Credential'}
            </Button>
          </div>
        </form>
      </div>

      {/* Unsaved Changes Confirmation Modal */}
      <ConfirmModal
        isOpen={showPrompt}
        title="Discard unsaved changes?"
        message="You have entered information on this form. Leaving now will discard all input."
        confirmLabel="Discard Changes"
        cancelLabel="Keep Editing"
        variant="danger"
        onConfirm={confirmDiscard}
        onCancel={cancelDiscard}
      />
    </div>
  );
};
