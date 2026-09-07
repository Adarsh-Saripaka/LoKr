import React from 'react';
import type { FieldDefinition } from '../types';
import { FormField } from './FormField';
import { PasswordField } from './PasswordField';

interface DynamicFormProps {
  fields: FieldDefinition[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  errors?: Record<string, string>;
  onGeneratePassword?: (key: string) => void;
}

export const DynamicForm: React.FC<DynamicFormProps> = ({
  fields,
  values,
  onChange,
  errors = {},
  onGeneratePassword,
}) => {
  const primaryFields = fields.filter((f) => f.type !== 'textarea');
  const secondaryFields = fields.filter((f) => f.type === 'textarea');

  const renderFieldInput = (field: FieldDefinition) => {
    const val = values[field.key] || '';
    const err = errors[field.key];

    if (field.type === 'password') {
      return (
        <PasswordField
          value={val}
          onChange={(newVal) => onChange(field.key, newVal)}
          placeholder={field.placeholder || 'Enter secure password'}
          error={err}
          showCopy={false}
          showGenerate={true}
          onGenerate={() => onGeneratePassword?.(field.key)}
        />
      );
    }

    if (field.type === 'textarea') {
      return (
        <textarea
          id={field.key}
          value={val}
          onChange={(e) => onChange(field.key, e.target.value)}
          placeholder={field.placeholder || 'Add additional notes, recovery keys, or PINs...'}
          rows={4}
          className={`w-full bg-white/[0.04] hover:bg-white/[0.06] border ${
            err ? 'border-red-500' : 'border-white/10'
          } focus:border-blue-500 rounded-xl p-4 text-sm font-medium text-white placeholder:text-slate-400 transition-all resize-y min-h-[110px] shadow-inner leading-relaxed`}
        />
      );
    }

    return (
      <input
        id={field.key}
        type={field.type}
        value={val}
        onChange={(e) => onChange(field.key, e.target.value)}
        placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
        className={`w-full bg-white/[0.04] hover:bg-white/[0.06] border ${
          err ? 'border-red-500' : 'border-white/10'
        } focus:border-blue-500 rounded-xl px-4 py-3 text-sm font-medium text-white placeholder:text-slate-400 transition-all shadow-inner`}
      />
    );
  };

  return (
    <div className="space-y-5">
      {/* Primary Fields Grid */}
      <div className="space-y-5">
        {primaryFields.map((field) => (
          <FormField
            key={field.key}
            label={field.label}
            required={field.required}
            error={errors[field.key]}
            htmlFor={field.key}
          >
            {renderFieldInput(field)}
          </FormField>
        ))}
      </div>

      {/* Secondary Section with Divider for Progressive Disclosure */}
      {secondaryFields.length > 0 && (
        <div className="pt-4 border-t border-white/10">
          <div className="mb-4">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Additional Information
            </span>
          </div>
          <div className="space-y-5">
            {secondaryFields.map((field) => (
              <FormField
                key={field.key}
                label={field.label}
                required={field.required}
                error={errors[field.key]}
                htmlFor={field.key}
              >
                {renderFieldInput(field)}
              </FormField>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
