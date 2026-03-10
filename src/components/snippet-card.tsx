'use client';

import { Badge } from '@/components/ui/badge';
import { useUIStore } from '@/lib/store';
import type { Snippet } from '@/types';
import { Lock, Globe } from 'lucide-react';

interface SnippetCardProps {
  snippet: Snippet;
}

export function SnippetCard({ snippet }: SnippetCardProps) {
  const openDetailPanel = useUIStore((state) => state.openDetailPanel);
  
  const codePreview = snippet.code.split('\n').slice(0, 3).join('\n');
  
  const getTagNames = () => {
    if (!snippet.tags) return [];
    return snippet.tags.map((tag) => 
      typeof tag === 'string' ? tag : tag.name
    );
  };
  
  const tagNames = getTagNames();
  
  return (
    <div 
      onClick={() => openDetailPanel(snippet.id)}
      className="border rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow bg-white"
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-semibold truncate flex-1">{snippet.title}</h3>
        <div className="flex items-center gap-2">
          {snippet.is_public ? (
            <Globe className="h-4 w-4 text-green-500" />
          ) : (
            <Lock className="h-4 w-4 text-gray-400" />
          )}
        </div>
      </div>
      
      <Badge variant="secondary" className="mb-3">
        {snippet.language}
      </Badge>
      
      <pre className="text-xs bg-gray-50 rounded p-2 overflow-hidden mb-3 max-h-20 font-mono">
        <code>{codePreview}</code>
      </pre>
      
      {tagNames.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {tagNames.map((tag, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

