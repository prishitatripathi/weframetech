'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  getUserSnippets, 
  getSnippetById, 
  getPublicSnippetById,
  createSnippet, 
  updateSnippet, 
  deleteSnippet,
  getSnippetShares,
  addSnippetShare,
  removeSnippetShare,
  getPublicSnippetsByUsername,
  getProfileByUsername,
  getCurrentProfile,
} from '@/lib/api/snippets';
import type { CreateSnippetInput, UpdateSnippetInput } from '@/types';
import { toast } from 'sonner';

// Query keys
export const queryKeys = {
  snippets: ['snippets'] as const,
  snippet: (id: string) => ['snippet', id] as const,
  publicSnippet: (id: string) => ['publicSnippet', id] as const,
  shares: (snippetId: string) => ['shares', snippetId] as const,
  publicSnippets: (username: string) => ['publicSnippets', username] as const,
  profile: (username: string) => ['profile', username] as const,
  currentProfile: ['currentProfile'] as const,
};

// Hooks for user snippets
export function useUserSnippets() {
  return useQuery({
    queryKey: queryKeys.snippets,
    queryFn: getUserSnippets,
    staleTime: 60 * 1000, // 60 seconds
  });
}

export function useSnippet(id: string | null) {
  return useQuery({
    queryKey: queryKeys.snippet(id || ''),
    queryFn: () => getSnippetById(id!),
    enabled: !!id,
  });
}

export function usePublicSnippet(id: string | null) {
  return useQuery({
    queryKey: queryKeys.publicSnippet(id || ''),
    queryFn: () => getPublicSnippetById(id!),
    enabled: !!id,
  });
}

export function useSnippetShares(snippetId: string | null) {
  return useQuery({
    queryKey: queryKeys.shares(snippetId || ''),
    queryFn: () => getSnippetShares(snippetId!),
    enabled: !!snippetId,
  });
}

export function usePublicSnippets(username: string | null) {
  return useQuery({
    queryKey: queryKeys.publicSnippets(username || ''),
    queryFn: () => getPublicSnippetsByUsername(username!),
    enabled: !!username,
  });
}

export function useProfile(username: string | null) {
  return useQuery({
    queryKey: queryKeys.profile(username || ''),
    queryFn: () => getProfileByUsername(username!),
    enabled: !!username,
  });
}

export function useCurrentProfile() {
  return useQuery({
    queryKey: queryKeys.currentProfile,
    queryFn: getCurrentProfile,
  });
}

// Mutations
export function useCreateSnippet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateSnippetInput) => createSnippet(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.snippets });
      toast.success('Snippet created successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create snippet');
    },
  });
}

export function useUpdateSnippet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateSnippetInput) => updateSnippet(input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.snippets });
      queryClient.invalidateQueries({ queryKey: queryKeys.snippet(variables.id) });
      toast.success('Snippet updated successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update snippet');
    },
  });
}

export function useDeleteSnippet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteSnippet(id),
    onMutate: async (id: string) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.snippets });

      // Snapshot the previous value
      const previousSnippets = queryClient.getQueryData(queryKeys.snippets);

      // Optimistically remove from the cache
      queryClient.setQueryData(queryKeys.snippets, (old: any) => {
        if (!old) return old;
        return old.filter((snippet: any) => snippet.id !== id);
      });

      return { previousSnippets };
    },
    onError: (error: Error, id: string, context: any) => {
      // Rollback to the previous value
      if (context?.previousSnippets) {
        queryClient.setQueryData(queryKeys.snippets, context.previousSnippets);
      }
      toast.error(error.message || 'Failed to delete snippet');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.snippets });
    },
  });
}

export function useAddShare() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ snippetId, email }: { snippetId: string; email: string }) => 
      addSnippetShare(snippetId, email),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.shares(variables.snippetId) });
      toast.success('Snippet shared successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to share snippet');
    },
  });
}

export function useRemoveShare() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ snippetId, shareId }: { snippetId: string; shareId: string }) => 
      removeSnippetShare(snippetId, shareId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.shares(variables.snippetId) });
      toast.success('Share removed successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to remove share');
    },
  });
}

