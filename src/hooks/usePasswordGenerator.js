import { useState, useCallback } from 'react';
import { generatePassword, calculateEntropy } from '../services/webCryptoService';
export function usePasswordGenerator() {
    const [options, setOptions] = useState({
        mode: 'password',
        length: 24,
        uppercase: true,
        lowercase: true,
        digits: true,
        symbols: true,
        wordCount: 4,
        separator: '-',
        capitalize: false,
        includeNumber: true,
        seedWords: 12,
    });
    const [password, setPassword] = useState(() => generatePassword({ length: 24, symbols: true, digits: true }));
    const generate = useCallback(() => {
        const newPwd = generatePassword({
            length: options.length,
            uppercase: options.uppercase,
            lowercase: options.lowercase,
            digits: options.digits,
            symbols: options.symbols,
        });
        setPassword(newPwd);
        return newPwd;
    }, [options]);
    const strength = calculateEntropy(password);
    return {
        password,
        options,
        setOptions,
        generate,
        strength,
    };
}
