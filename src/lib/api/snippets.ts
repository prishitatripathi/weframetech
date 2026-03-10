import { createClient } from '@/lib/supabase/client';
import type { Snippet, SnippetWithTags, CreateSnippetInput, UpdateSnippetInput, SnippetShare, Profile } from '@/types';

// Get all snippets for the current user
export async function getUserSnippets(): Promise<SnippetWithTags[]> {
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from('snippets')
    .select(`
      *,
      tags:snippet_tags(
        tag:tags(*)
      ),
      profile:profiles(*)
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data || []).map(snippet => ({
    ...snippet,
    tags: snippet.tags?.map((t: { tag: any }) => t.tag).filter(Boolean) || []
  }));
}

// Get a single snippet by ID
export async function getSnippetById(id: string): Promise<SnippetWithTags | null> {
  const supabase = createClient();
  
  const { data, error } = await supabase
    .from('snippets')
    .select(`
      *,
      tags:snippet_tags(
        tag:tags(*)
      ),
      profile:profiles(*)
    `)
    .eq('id', id)
    .single();

  if (error) return null;

  return {
    ...data,
    tags: data.tags?.map((t: { tag: any }) => t.tag).filter(Boolean) || []
  };
}

// Get public snippet by ID (with RLS)
export async function getPublicSnippetById(id: string): Promise<SnippetWithTags | null> {
  const supabase = createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  
  let query = supabase
    .from('snippets')
    .select(`
      *,
      tags:snippet_tags(
        tag:tags(*)
      ),
      profile:profiles(*)
    `)
    .eq('id', id)
    .eq('is_public', true);

  // If user is logged in, also check for shared snippets
  if (user) {
    const { data: share } = await supabase
      .from('snippet_shares')
      .select('snippet_id')
      .eq('snippet_id', id)
      .eq('shared_with', user.id)
      .single();

    if (share) {
      // User has access through sharing, don't filter by is_public
      const { data: sharedData, error: sharedError } = await supabase
        .from('snippets')
        .select(`
          *,
          tags:snippet_tags(
            tag:tags(*)
          ),
          profile:profiles(*)
        `)
        .eq('id', id)
        .single();

      if (!sharedError && sharedData) {
        return {
          ...sharedData,
          tags: sharedData.tags?.map((t: { tag: any }) => t.tag).filter(Boolean) || []
        };
      }
    }
  }

  const { data, error } = await query.single();

  if (error) return null;

  return {
    ...data,
    tags: data.tags?.map((t: { tag: any }) => t.tag).filter(Boolean) || []
  };
}

// Create a new snippet
export async function createSnippet(input: CreateSnippetInput): Promise<Snippet> {
  const supabase = createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  // Create snippet
  const { data: snippet, error } = await supabase
    .from('snippets')
    .insert({
      user_id: user.id,
      title: input.title,
      language: input.language,
      description: input.description || null,
      code: input.code,
      is_public: input.is_public,
    })
    .select()
    .single();

  if (error) throw error;

  // Add tags
  if (input.tags && input.tags.length > 0) {
    await addTagsToSnippet(snippet.id, input.tags);
  }

  return snippet;
}

// Update a snippet
export async function updateSnippet(input: UpdateSnippetInput): Promise<Snippet> {
  const supabase = createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const updateData: Partial<Snippet> = {};
  if (input.title !== undefined) updateData.title = input.title;
  if (input.language !== undefined) updateData.language = input.language;
  if (input.description !== undefined) updateData.description = input.description || null;
  if (input.code !== undefined) updateData.code = input.code;
  if (input.is_public !== undefined) updateData.is_public = input.is_public;

  const { data: snippet, error } = await supabase
    .from('snippets')
    .update(updateData)
    .eq('id', input.id)
    .eq('user_id', user.id)
    .select()
    .single();

  if (error) throw error;

  // Update tags if provided
  if (input.tags !== undefined) {
    // Remove existing tags
    await supabase
      .from('snippet_tags')
      .delete()
      .eq('snippet_id', input.id);
    
    // Add new tags
    if (input.tags.length > 0) {
      await addTagsToSnippet(input.id, input.tags);
    }
  }

  return snippet;
}

// Delete a snippet
export async function deleteSnippet(id: string): Promise<void> {
  const supabase = createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  const { error } = await supabase
    .from('snippets')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id);

  if (error) throw error;
}

// Helper: Add tags to a snippet
async function addTagsToSnippet(snippetId: string, tagNames: string[]) {
  const supabase = createClient();

  // Get or create tags
  const tags = await Promise.all(
    tagNames.map(async (name) => {
      const normalizedName = name.toLowerCase().trim();
      
      // Try to find existing tag
      const { data: existing } = await supabase
        .from('tags')
        .select('*')
        .eq('name', normalizedName)
        .single();

      if (existing) return existing;

      // Create new tag
      const { data: newTag } = await supabase
        .from('tags')
        .insert({ name: normalizedName })
        .select()
        .single();

      return newTag;
    })
  );

  // Link tags to snippet
  const snippetTags = tags.map(tag => ({
    snippet_id: snippetId,
    tag_id: tag.id,
  }));

  await supabase
    .from('snippet_tags')
    .insert(snippetTags);
}

// Get shares for a snippet
export async function getSnippetShares(snippetId: string): Promise<SnippetShare[]> {
  const supabase = createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  // Verify ownership
  const { data: snippet } = await supabase
    .from('snippets')
    .select('user_id')
    .eq('id', snippetId)
    .single();

  if (!snippet || snippet.user_id !== user.id) {
    throw new Error('Not authorized');
  }

  const { data, error } = await supabase
    .from('snippet_shares')
    .select(`
      *,
      profile:profiles(*)
    `)
    .eq('snippet_id', snippetId);

  if (error) throw error;

  return data || [];
}

// Add share to a snippet
export async function addSnippetShare(snippetId: string, email: string): Promise<SnippetShare> {
  const supabase = createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  // Verify ownership
  const { data: snippet } = await supabase
    .from('snippets')
    .select('user_id')
    .eq('id', snippetId)
    .single();

  if (!snippet || snippet.user_id !== user.id) {
    throw new Error('Not authorized');
  }

  // Find user by email
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, email')
    .eq('email', email)
    .single();

  if (!profile) {
    throw new Error('No account found with that email');
  }

  if (profile.id === user.id) {
    throw new Error('You cannot share a snippet with yourself');
  }

  // Check if already shared
  const { data: existing } = await supabase
    .from('snippet_shares')
    .select('*')
    .eq('snippet_id', snippetId)
    .eq('shared_with', profile.id)
    .single();

  if (existing) {
    throw new Error('This snippet is already shared with this user');
  }

  const { data: share, error } = await supabase
    .from('snippet_shares')
    .insert({
      snippet_id: snippetId,
      shared_with: profile.id,
    })
    .select()
    .single();

  if (error) throw error;

  return share;
}

// Remove share from a snippet
export async function removeSnippetShare(snippetId: string, shareId: string): Promise<void> {
  const supabase = createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');

  // Verify ownership
  const { data: snippet } = await supabase
    .from('snippets')
    .select('user_id')
    .eq('id', snippetId)
    .single();

  if (!snippet || snippet.user_id !== user.id) {
    throw new Error('Not authorized');
  }

  const { error } = await supabase
    .from('snippet_shares')
    .delete()
    .eq('id', shareId)
    .eq('snippet_id', snippetId);

  if (error) throw error;
}

// Get public snippets by username
export async function getPublicSnippetsByUsername(username: string): Promise<SnippetWithTags[]> {
  const supabase = createClient();

  // Get profile by username
  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('username', username)
    .single();

  if (!profile) return [];

  const { data, error } = await supabase
    .from('snippets')
    .select(`
      *,
      tags:snippet_tags(
        tag:tags(*)
      )
    `)
    .eq('user_id', profile.id)
    .eq('is_public', true)
    .order('created_at', { ascending: false });

  if (error) return [];

  return (data || []).map(snippet => ({
    ...snippet,
    tags: snippet.tags?.map((t: { tag: any }) => t.tag).filter(Boolean) || []
  }));
}

// Get profile by username
export async function getProfileByUsername(username: string): Promise<Profile | null> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single();

  if (error) return null;

  return data;
}

// Get current user profile
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error) return null;

  return data;
}

