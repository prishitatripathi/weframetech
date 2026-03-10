import { createClient } from '@/lib/supabase/client';
import type { User, Profile } from '@/types';

export async function signUp(email: string, password: string, displayName: string, username: string): Promise<{ user: User | null; error: string | null }> {
  const supabase = createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        display_name: displayName,
        username,
      },
    },
  });

  if (error) {
    return { user: null, error: error.message };
  }

  if (data.user) {
    // Create profile
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: data.user.id,
        username: username.toLowerCase().replace(/\s+/g, '-'),
        display_name: displayName,
      });

    if (profileError) {
      return { user: null, error: profileError.message };
    }
  }

  return { user: data.user as User, error: null };
}

export async function signIn(email: string, password: string): Promise<{ user: User | null; error: string | null }> {
  const supabase = createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { user: null, error: error.message };
  }

  return { user: data.user as User, error: null };
}

export async function signOut(): Promise<{ error: string | null }> {
  const supabase = createClient();

  const { error } = await supabase.auth.signOut();

  return { error: error?.message || null };
}

export async function getSession() {
  const supabase = createClient();
  const { data: { session }, error } = await supabase.auth.getSession();
  
  if (error) {
    return { session: null, error: error.message };
  }

  return { session, error: null };
}

export async function getUser(): Promise<{ user: User | null; profile: Profile | null }> {
  const supabase = createClient();
  
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return { user: null, profile: null };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return { user: user as User, profile };
}

export async function updateProfile(updates: Partial<Profile>): Promise<{ profile: Profile | null; error: string | null }> {
  const supabase = createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { profile: null, error: 'Not authenticated' };
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', user.id)
    .select()
    .single();

  if (error) {
    return { profile: null, error: error.message };
  }

  return { profile: data, error: null };
}

// Check if username is available
export async function checkUsernameAvailability(username: string): Promise<boolean> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('profiles')
    .select('id')
    .eq('username', username.toLowerCase().replace(/\s+/g, '-'))
    .single();

  return !data && !error;
}

