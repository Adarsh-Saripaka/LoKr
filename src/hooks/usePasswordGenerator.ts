import { useState, useCallback, useMemo } from 'react';
import type { PasswordGeneratorConfig, PasswordStrength } from '../types';
import { generatePassword } from '../utils';
import { calculatePasswordStrength } from '../services/mockCryptoService';

const DEFAULT_CONFIG: PasswordGeneratorConfig = {
  length: 16,
  uppercase: true,
  lowercase: true,
  digits: true,
  symbols: true,
};

/**
 * usePasswordGenerator — password generation with configurable options and live strength.
 */
export function usePasswordGenerator() {
  const [config, setConfig] = useState<PasswordGeneratorConfig>(DEFAULT_CONFIG);
  const [password, setPassword] = useState(() => generatePassword(DEFAULT_CONFIG));

  const generate = useCallback(() => {
    const newPassword = generatePassword(config);
    setPassword(newPassword);
    return newPassword;
  }, [config]);

  const strength = useMemo((): { score: number; label: PasswordStrength } => {
    const result = calculatePasswordStrength(password);
    return result as { score: number; label: PasswordStrength };
  }, [password]);

  const updateConfig = useCallback(
    (partial: Partial<PasswordGeneratorConfig>) => {
      setConfig((prev) => {
        const next = { ...prev, ...partial };
        // Regenerate immediately with new config
        const newPassword = generatePassword(next);
        setPassword(newPassword);
        return next;
      });
    },
    []
  );

  return { password, strength, config, generate, updateConfig, setPassword };
}
