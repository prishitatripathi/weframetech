'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Navbar } from '@/components/navbar';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { getPublicSnippetsByUsername, getProfileByUsername } from '@/lib/api/snippets';
import type { Snippet, Profile } from '@/types';
import { Globe, Code } from 'lucide-react';

export default function PublicProfilePage() {
  const params = useParams();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileData, snippetsData] = await Promise.all([
          getProfileByUsername(params.username as string),
          getPublicSnippetsByUsername(params.username as string),
        ]);
        
        if (profileData) {
          setProfile(profileData);
          setSnippets(snippetsData || []);
        } else {
          setError(true);
        }
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [params.username]);
  
  const getInitials = (name?: string) => {
    if (name) {
      return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    return 'U';
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="flex items-center gap-4">
              <Skeleton className="h-16 w-16 rounded-full" />
              <div>
                <Skeleton className="h-8 w-48 mb-2" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-48" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  if (error || !profile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold mb-4">User not found</h1>
            <p className="text-gray-500 mb-4">
              This user doesn&apos;t exist or hasn&apos;t made any public snippets.
            </p>
            <Link href="/" className="text-primary hover:underline">
              Go home
            </Link>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-xl">
                {getInitials(profile.display_name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold">{profile.display_name}</h1>
              <p className="text-gray-500">@{profile.username}</p>
            </div>
          </div>
          
          <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <Globe className="h-4 w-4" />
              <span>{snippets.length} public snippet{snippets.length !== 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>
        
        {/* Snippets Grid */}
        {snippets.length === 0 ? (
          <div className="text-center py-12">
            <Code className="h-12 w-12 mx-auto text-gray-300 mb-4" />
            <h2 className="text-xl font-semibold mb-2">No public snippets yet</h2>
            <p className="text-gray-500">
              This user hasn&apos;t made any snippets public.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {snippets.map((snippet) => (
              <Link key={snippet.id} href={`/s/${snippet.id}`}>
                <div className="border rounded-lg p-4 hover:shadow-md transition-shadow bg-white cursor-pointer h-full">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold truncate flex-1">{snippet.title}</h3>
                    <Globe className="h-4 w-4 text-green-500 flex-shrink-0" />
                  </div>
                  
                  <Badge variant="secondary" className="mb-3">
                    {snippet.language}
                  </Badge>
                  
                  <pre className="text-xs bg-gray-50 rounded p-2 overflow-hidden mb-3 max-h-20 font-mono">
                    <code>{snippet.code.split('\n').slice(0, 3).join('\n')}</code>
                  </pre>
                  
                  {snippet.tags && snippet.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {snippet.tags.slice(0, 3).map((tag) => (
                        <Badge key={typeof tag === 'string' ? tag : tag.id} variant="outline" className="text-xs">
                          {typeof tag === 'string' ? tag : tag.name}
                        </Badge>
                      ))}
                      {snippet.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{snippet.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

