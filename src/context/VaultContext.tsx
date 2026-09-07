import { createContext, useContext, useReducer, useCallback, useEffect, type ReactNode } from 'react';
import type { Credential, CategorySchema } from '../types';
import * as vaultService from '../services/mockVaultService';

// ─── State ───

interface VaultState {
  credentials: Credential[];
  categories: CategorySchema[];
  isLoading: boolean;
  searchQuery: string;
  searchResults: Credential[];
  activeCategoryFilter: string | null;
}

const initialState: VaultState = {
  credentials: [],
  categories: [],
  isLoading: true,
  searchQuery: '',
  searchResults: [],
  activeCategoryFilter: null,
};

// ─── Actions ───

type VaultAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_CREDENTIALS'; payload: Credential[] }
  | { type: 'SET_CATEGORIES'; payload: CategorySchema[] }
  | { type: 'ADD_CREDENTIAL'; payload: Credential }
  | { type: 'UPDATE_CREDENTIAL'; payload: Credential }
  | { type: 'DELETE_CREDENTIAL'; payload: string }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SET_SEARCH_RESULTS'; payload: Credential[] }
  | { type: 'SET_CATEGORY_FILTER'; payload: string | null }
  | { type: 'ADD_CATEGORY'; payload: CategorySchema }
  | { type: 'UPDATE_CATEGORY'; payload: CategorySchema }
  | { type: 'DELETE_CATEGORY'; payload: string }
  | { type: 'REFRESH_ALL'; payload: { credentials: Credential[]; categories: CategorySchema[] } };

function vaultReducer(state: VaultState, action: VaultAction): VaultState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_CREDENTIALS':
      return { ...state, credentials: action.payload };
    case 'SET_CATEGORIES':
      return { ...state, categories: action.payload };
    case 'ADD_CREDENTIAL':
      return { ...state, credentials: [action.payload, ...state.credentials] };
    case 'UPDATE_CREDENTIAL':
      return {
        ...state,
        credentials: state.credentials.map((c) =>
          c.id === action.payload.id ? action.payload : c
        ),
      };
    case 'DELETE_CREDENTIAL':
      return {
        ...state,
        credentials: state.credentials.filter((c) => c.id !== action.payload),
      };
    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };
    case 'SET_SEARCH_RESULTS':
      return { ...state, searchResults: action.payload };
    case 'SET_CATEGORY_FILTER':
      return { ...state, activeCategoryFilter: action.payload };
    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, action.payload] };
    case 'UPDATE_CATEGORY':
      return {
        ...state,
        categories: state.categories.map((c) =>
          c.id === action.payload.id ? action.payload : c
        ),
      };
    case 'DELETE_CATEGORY':
      return {
        ...state,
        categories: state.categories.filter((c) => c.id !== action.payload),
      };
    case 'REFRESH_ALL':
      return {
        ...state,
        credentials: action.payload.credentials,
        categories: action.payload.categories,
        isLoading: false,
      };
    default:
      return state;
  }
}

// ─── Context ───

interface VaultContextValue extends VaultState {
  loadVault: () => Promise<void>;
  addCredential: (data: Omit<Credential, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Credential>;
  updateCredential: (id: string, data: Partial<Omit<Credential, 'id' | 'createdAt'>>) => Promise<Credential>;
  deleteCredential: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setCategoryFilter: (categoryId: string | null) => void;
  addCategory: (name: string) => Promise<CategorySchema>;
  renameCategory: (id: string, name: string) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  getFilteredCredentials: () => Credential[];
  refreshAll: () => Promise<void>;
}

const VaultContext = createContext<VaultContextValue | null>(null);

// ─── Provider ───

export function VaultProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(vaultReducer, initialState);

  const loadVault = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    const [creds, cats] = await Promise.all([
      vaultService.getCredentials(),
      vaultService.getCategories(),
    ]);
    dispatch({ type: 'REFRESH_ALL', payload: { credentials: creds, categories: cats } });
  }, []);

  const refreshAll = useCallback(async () => {
    const [creds, cats] = await Promise.all([
      vaultService.getCredentials(),
      vaultService.getCategories(),
    ]);
    dispatch({ type: 'REFRESH_ALL', payload: { credentials: creds, categories: cats } });
  }, []);

  const addCredential = useCallback(async (data: Omit<Credential, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newCred = await vaultService.addCredential(data);
    dispatch({ type: 'ADD_CREDENTIAL', payload: newCred });
    return newCred;
  }, []);

  const updateCredential = useCallback(async (id: string, data: Partial<Omit<Credential, 'id' | 'createdAt'>>) => {
    const updated = await vaultService.updateCredential(id, data);
    dispatch({ type: 'UPDATE_CREDENTIAL', payload: updated });
    return updated;
  }, []);

  const deleteCredential = useCallback(async (id: string) => {
    await vaultService.deleteCredential(id);
    dispatch({ type: 'DELETE_CREDENTIAL', payload: id });
  }, []);

  const toggleFavorite = useCallback(async (id: string) => {
    const updated = await vaultService.toggleFavorite(id);
    dispatch({ type: 'UPDATE_CREDENTIAL', payload: updated });
  }, []);

  const setSearchQuery = useCallback((query: string) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: query });
  }, []);

  const setCategoryFilter = useCallback((categoryId: string | null) => {
    dispatch({ type: 'SET_CATEGORY_FILTER', payload: categoryId });
  }, []);

  const addCategory = useCallback(async (name: string) => {
    const newCat = await vaultService.addCategory(name);
    dispatch({ type: 'ADD_CATEGORY', payload: newCat });
    return newCat;
  }, []);

  const renameCategory = useCallback(async (id: string, name: string) => {
    const updated = await vaultService.renameCategory(id, name);
    dispatch({ type: 'UPDATE_CATEGORY', payload: updated });
  }, []);

  const deleteCategory = useCallback(async (id: string) => {
    await vaultService.deleteCategory(id);
    dispatch({ type: 'DELETE_CATEGORY', payload: id });
    await refreshAll();
  }, [refreshAll]);

  // Search effect
  useEffect(() => {
    const doSearch = async () => {
      if (!state.searchQuery.trim()) {
        dispatch({ type: 'SET_SEARCH_RESULTS', payload: [] });
        return;
      }
      const results = await vaultService.searchCredentials(state.searchQuery);
      dispatch({ type: 'SET_SEARCH_RESULTS', payload: results });
    };

    const timeout = setTimeout(doSearch, 150);
    return () => clearTimeout(timeout);
  }, [state.searchQuery]);

  const getFilteredCredentials = useCallback(() => {
    let creds = state.searchQuery.trim() ? state.searchResults : state.credentials;
    if (state.activeCategoryFilter) {
      creds = creds.filter((c) => c.categoryId === state.activeCategoryFilter);
    }
    return creds;
  }, [state.credentials, state.searchResults, state.searchQuery, state.activeCategoryFilter]);

  // Auto-load on mount
  useEffect(() => {
    loadVault();
  }, [loadVault]);

  const value: VaultContextValue = {
    ...state,
    loadVault,
    addCredential,
    updateCredential,
    deleteCredential,
    toggleFavorite,
    setSearchQuery,
    setCategoryFilter,
    addCategory,
    renameCategory,
    deleteCategory,
    getFilteredCredentials,
    refreshAll,
  };

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function useVaultContext(): VaultContextValue {
  const ctx = useContext(VaultContext);
  if (!ctx) throw new Error('useVaultContext must be used within a VaultProvider');
  return ctx;
}
