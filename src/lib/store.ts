import { create } from 'zustand';
import type { SnippetFilters } from '@/types';

interface UIState {
  // Snippet panel state
  activeSnippetId: string | null;
  isDetailPanelOpen: boolean;
  isCreateModalOpen: boolean;
  isEditMode: boolean;
  
  // Share menu state
  isShareMenuOpen: boolean;
  
  // Filter state
  filters: SnippetFilters;
  
  // Actions
  setActiveSnippet: (id: string | null) => void;
  openDetailPanel: (snippetId: string) => void;
  closeDetailPanel: () => void;
  openCreateModal: () => void;
  closeCreateModal: () => void;
  openEditMode: () => void;
  closeEditMode: () => void;
  toggleShareMenu: () => void;
  closeShareMenu: () => void;
  setSearchQuery: (query: string) => void;
  setSelectedTags: (tags: string[]) => void;
  toggleTag: (tag: string) => void;
  clearFilters: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  // Initial state
  activeSnippetId: null,
  isDetailPanelOpen: false,
  isCreateModalOpen: false,
  isEditMode: false,
  isShareMenuOpen: false,
  filters: {
    search: '',
    tags: [],
    language: undefined,
  },
  
  // Actions
  setActiveSnippet: (id) => set({ 
    activeSnippetId: id,
    isDetailPanelOpen: id !== null,
  }),
  
  openDetailPanel: (snippetId) => set({ 
    activeSnippetId: snippetId, 
    isDetailPanelOpen: true,
    isEditMode: false,
  }),
  
  closeDetailPanel: () => set({ 
    activeSnippetId: null, 
    isDetailPanelOpen: false,
    isEditMode: false,
    isShareMenuOpen: false,
  }),
  
  openCreateModal: () => set({ 
    isCreateModalOpen: true,
    isEditMode: false,
  }),
  
  closeCreateModal: () => set({ 
    isCreateModalOpen: false,
  }),
  
  openEditMode: () => set({ 
    isEditMode: true,
  }),
  
  closeEditMode: () => set({ 
    isEditMode: false,
  }),
  
  toggleShareMenu: () => set((state) => ({ 
    isShareMenuOpen: !state.isShareMenuOpen 
  })),
  
  closeShareMenu: () => set({ 
    isShareMenuOpen: false 
  }),
  
  setSearchQuery: (query) => set((state) => ({ 
    filters: { ...state.filters, search: query }
  })),
  
  setSelectedTags: (tags) => set((state) => ({ 
    filters: { ...state.filters, tags }
  })),
  
  toggleTag: (tag) => set((state) => {
    const currentTags = state.filters.tags;
    const newTags = currentTags.includes(tag)
      ? currentTags.filter((t) => t !== tag)
      : [...currentTags, tag];
    return { filters: { ...state.filters, tags: newTags } };
  }),
  
  clearFilters: () => set({ 
    filters: { search: '', tags: [], language: undefined }
  }),
}));

