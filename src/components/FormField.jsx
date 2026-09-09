import React from 'react';
export const FormField = ({ label, required = false, error, hint, children, className = '', htmlFor, }) => {
    return (<div className={`space-y-2 ${className}`}>
      <div className="flex justify-between items-center">
        <label htmlFor={htmlFor} className="text-xs font-bold text-slate-300 tracking-wider uppercase flex items-center gap-1.5">
          <span>{label}</span>
          {required && (<span className="text-red-400 font-black text-sm" title="Required field">
              *
            </span>)}
        </label>
        {hint && !error && (<span className="text-xs text-slate-400">{hint}</span>)}
      </div>
      {children}
      {error && <p className="text-xs text-red-400 font-semibold">{error}</p>}
    </div>);
};
