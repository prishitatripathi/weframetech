'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Navbar } from '@/components/navbar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getPublicSnippetById } from '@/lib/api/snippets';
import type { Snippet } from '@/types';
import { toast } from 'sonner';
import { Copy, X, ArrowLeft } from 'lucide-react';

export default function PublicSnippetPage() {
  const params = useParams();
  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [copied, setCopied] = useState(false);
  
  useEffect(() => {
    const fetchSnippet = async () => {
      try {
        const data = await getPublicSnippetById(params.id as string);
        if (data) {
          setSnippet(data);
        } else {
          setError(true);
        }
      } catch (err) {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    
    fetchSnippet();
  }, [params.id]);
  
  const handleCopy = async () => {
    if (!snippet) return;
    
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback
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
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }
  
  if (error || !snippet) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold mb-4">Snippet not found</h1>
            <p className="text-gray-500 mb-4">
              This snippet doesn&apos;t exist or is not publicly available.
            </p>
            <Link href="/">
              <Button>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Go home
              </Button>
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
        <Link href={`/u/${snippet.profile?.username}`} className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4">
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to profile
        </Link>
        
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold mb-2">{snippet.title}</h1>
              <div className="flex items-center gap-3">
                <Badge variant="secondary">{snippet.language}</Badge>
                {snippet.profile && (
                  <Link 
                    href={`/u/${snippet.profile.username}`}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    by {snippet.profile.display_name}
                  </Link>
                )}
              </div>
            </div>
            <Button onClick={handleCopy}>
              {copied ? (
                <>
                  <X className="h-4 w-4 mr-2" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Code
                </>
              )}
            </Button>
          </div>
          
          {snippet.description && (
            <p className="text-gray-600 mb-4">{snippet.description}</p>
          )}
          
          {snippet.tags && snippet.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {snippet.tags.map((tag) => (
                <Badge key={typeof tag === 'string' ? tag : tag.id} variant="outline">
                  {typeof tag === 'string' ? tag : tag.name}
                </Badge>
              ))}
            </div>
          )}
          
          <div className="mt-4">
            <SyntaxHighlighter
              language={snippet.language}
              style={oneDark}
              customStyle={{
                margin: 0,
                borderRadius: '0.5rem',
                fontSize: '0.875rem',
              }}
              showLineNumbers
            >
              {snippet.code}
            </SyntaxHighlighter>
          </div>
          
          <p className="text-xs text-gray-400 mt-4">
            Created {new Date(snippet.created_at).toLocaleDateString()}
          </p>
        </div>
      </main>
    </div>
  );
}

