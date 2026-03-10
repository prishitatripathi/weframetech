'use client';

import { useState, useEffect, useRef } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useUIStore } from '@/lib/store';
import { useSnippet, useDeleteSnippet } from '@/lib/hooks/use-snippets';
import { toast } from 'sonner';
import { Copy, Edit, Trash2, Share2, Lock, Globe, X } from 'lucide-react';
import { ShareMenu } from './share-menu';
import { DeleteConfirmDialog } from './delete-confirm-dialog';

export function SnippetDetailPanel() {
  const { activeSnippetId, isDetailPanelOpen, closeDetailPanel, isEditMode, openEditMode, closeEditMode } = useUIStore();
  const { data: snippet, isLoading } = useSnippet(activeSnippetId);
  const deleteMutation = useDeleteSnippet();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const handleCopy = async () => {
    if (!snippet) return;
    
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = snippet.code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDelete = async () => {
    if (!activeSnippetId) return;
    
    try {
      await deleteMutation.mutateAsync(activeSnippetId);
      toast.success('Snippet deleted successfully');
      closeDetailPanel();
    } catch (error) {
      toast.error('Failed to delete snippet');
    }
  };

  if (!activeSnippetId) return null;

  return (
    <>
      <Sheet open={isDetailPanelOpen} onOpenChange={(open) => !open && closeDetailPanel()}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          {isLoading ? (
            <div className="p-6 space-y-4">
              <div className="h-8 bg-gray-200 animate-pulse rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 animate-pulse rounded w-1/2"></div>
              <div className="h-64 bg-gray-200 animate-pulse rounded"></div>
            </div>
          ) : snippet ? (
            <>
              <SheetHeader className="mb-4">
                <div className="flex items-start justify-between">
                  <SheetTitle className="text-xl">{snippet.title}</SheetTitle>
                  <div className="flex items-center gap-2">
                    {snippet.is_public ? (
                      <Badge variant="success">
                        <Globe className="h-3 w-3 mr-1" />
                        Public
                      </Badge>
                    ) : (
                      <Badge variant="secondary">
                        <Lock className="h-3 w-3 mr-1" />
                        Private
                      </Badge>
                    )}
                  </div>
                </div>
              </SheetHeader>
              
              <div className="flex items-center gap-2 mb-4">
                <Badge variant="outline">{snippet.language}</Badge>
                {snippet.description && (
                  <span className="text-sm text-gray-500">{snippet.description}</span>
                )}
              </div>
              
              <div className="relative mb-4">
                <SyntaxHighlighter
                  language={snippet.language}
                  style={oneDark}
                  customStyle={{
                    margin: 0,
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    maxHeight: '400px',
                  }}
                  showLineNumbers
                >
                  {snippet.code}
                </SyntaxHighlighter>
                <Button
                  size="sm"
                  variant="secondary"
                  className="absolute top-2 right-2"
                  onClick={handleCopy}
                >
                  {copied ? (
                    <>
                      <X className="h-4 w-4 mr-1" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 mr-1" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
              
              {snippet.tags && snippet.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {snippet.tags.map((tag) => (
                    <Badge key={typeof tag === 'string' ? tag : tag.id} variant="outline">
                      {typeof tag === 'string' ? tag : tag.name}
                    </Badge>
                  ))}
                </div>
              )}
              
              <Separator className="my-4" />
              
              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <span>Created: {new Date(snippet.created_at).toLocaleDateString()}</span>
                <span>Updated: {new Date(snippet.updated_at).toLocaleDateString()}</span>
              </div>
              
              <div className="flex gap-2">
                <Button variant="outline" onClick={openEditMode}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
                <Button variant="outline" onClick={() => setShowDeleteDialog(true)}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
                <ShareMenu snippet={snippet} />
              </div>
            </>
          ) : (
            <div className="p-6 text-center text-gray-500">
              Snippet not found
            </div>
          )}
        </SheetContent>
      </Sheet>
      
      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDelete}
        loading={deleteMutation.isPending}
      />
    </>
  );
}

