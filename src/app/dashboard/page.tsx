'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useUIStore } from '@/lib/store';
import { useUserSnippets } from '@/lib/hooks/use-snippets';
import { SnippetCard } from '@/components/snippet-card';
import { SnippetDetailPanel } from '@/components/snippet-detail-panel';
import { SnippetForm } from '@/components/snippet-form';
import { Search, Plus, X } from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{ id: string } | null>(null);
  
  const { 
    filters, 
    setSearchQuery, 
    toggleTag, 
    clearFilters,
    isCreateModalOpen,
    openCreateModal,
    closeCreateModal,
    isEditMode,
  } = useUIStore();
  
  const { data: snippets = [], isLoading } = useUserSnippets();
  
  // Check auth
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);
      setLoading(false);
    };
    
    checkAuth();
  }, [supabase, router]);
  
  // Filter snippets client-side
  const filteredSnippets = useMemo(() => {
    let result = [...snippets];
    
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(
        (snippet) =>
          snippet.title.toLowerCase().includes(searchLower) ||
          snippet.code.toLowerCase().includes(searchLower) ||
          snippet.description?.toLowerCase().includes(searchLower)
      );
    }
    
    // Tag filter
    if (filters.tags.length > 0) {
      result = result.filter((snippet) => {
        const snippetTags = snippet.tags?.map((t) => 
          typeof t === 'string' ? t : t.name
        ) || [];
        return filters.tags.some((tag) => snippetTags.includes(tag));
      });
    }
    
    return result;
  }, [snippets, filters]);
  
  // Get all unique tags
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    snippets.forEach((snippet) => {
      snippet.tags?.forEach((tag) => {
        tagSet.add(typeof tag === 'string' ? tag : tag.name);
      });
    });
    return Array.from(tagSet).sort();
  }, [snippets]);
  
  // Debounced search
  const [searchInput, setSearchInput] = useState(filters.search);
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInput);
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchInput, setSearchQuery]);
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="space-y-4">
            <Skeleton className="h-10 w-48" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-48" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold">My Snippets</h1>
            <p className="text-gray-500">
              Manage and organize your code snippets
            </p>
          </div>
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4 mr-2" />
            New Snippet
          </Button>
        </div>
        
        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search snippets..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-10"
            />
          </div>
          
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {allTags.map((tag) => (
                <Badge
                  key={tag}
                  variant={filters.tags.includes(tag) ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                  {filters.tags.includes(tag) && (
                    <X className="h-3 w-3 ml-1" />
                  )}
                </Badge>
              ))}
              {filters.tags.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="text-gray-500"
                >
                  Clear filters
                </Button>
              )}
            </div>
          )}
        </div>
        
        {/* Snippet Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        ) : filteredSnippets.length === 0 ? (
          <div className="text-center py-12">
            {filters.search || filters.tags.length > 0 ? (
              <>
                <p className="text-gray-500 mb-4">No snippets match your filters</p>
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              </>
            ) : (
              <>
                <p className="text-gray-500 mb-4">You haven&apos;t created any snippets yet</p>
                <Button onClick={openCreateModal}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create your first snippet
                </Button>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSnippets.map((snippet) => (
              <SnippetCard key={snippet.id} snippet={snippet} />
            ))}
          </div>
        )}
      </main>
      
      {/* Detail Panel */}
      <SnippetDetailPanel />
      
      {/* Create/Edit Modal */}
      <Sheet open={isCreateModalOpen} onOpenChange={(open) => !open && closeCreateModal()}>
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader className="mb-4">
            <SheetTitle>Create New Snippet</SheetTitle>
          </SheetHeader>
          <SnippetForm />
        </SheetContent>
      </Sheet>
      
      {/* Edit Modal */}
      <Sheet 
        open={isEditMode} 
        onOpenChange={(open) => {
          if (!open) {
            useUIStore.getState().closeEditMode();
          }
        }}
      >
        <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
          <SheetHeader className="mb-4">
            <SheetTitle>Edit Snippet</SheetTitle>
          </SheetHeader>
          <SnippetForm snippetId={useUIStore.getState().activeSnippetId} />
        </SheetContent>
      </Sheet>
    </div>
  );
}

