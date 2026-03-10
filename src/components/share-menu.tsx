'use client';

import { useState, useRef } from 'react';
import { toPng } from 'html-to-image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { useUIStore } from '@/lib/store';
import { useSnippetShares, useAddShare, useRemoveShare } from '@/lib/hooks/use-snippets';
import { toast } from 'sonner';
import { Share2, Link, Mail, Image, X, Copy, Loader2 } from 'lucide-react';
import type { Snippet } from '@/types';

interface ShareMenuProps {
  snippet: Snippet;
}

export function ShareMenu({ snippet }: ShareMenuProps) {
  const { isShareMenuOpen, closeShareMenu } = useUIStore();
  const [email, setEmail] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const codeRef = useRef<HTMLDivElement>(null);
  
  const { data: shares = [] } = useSnippetShares(snippet.id);
  const addShareMutation = useAddShare();
  const removeShareMutation = useRemoveShare();
  
  const publicUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/s/${snippet.id}`;
  
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success('Link copied to clipboard');
    } catch (err) {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = publicUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success('Link copied to clipboard');
    }
  };
  
  const handleShareWithEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast.error('Please enter an email address');
      return;
    }
    
    try {
      await addShareMutation.mutateAsync({ snippetId: snippet.id, email });
      setEmail('');
      toast.success('Snippet shared successfully');
    } catch (error: any) {
      if (error.message?.includes('No account found')) {
        toast.error('No account found with that email');
      } else {
        toast.error(error.message || 'Failed to share snippet');
      }
    }
  };
  
  const handleRemoveShare = async (shareId: string) => {
    try {
      await removeShareMutation.mutateAsync({ snippetId: snippet.id, shareId });
      toast.success('Share removed successfully');
    } catch (error) {
      toast.error('Failed to remove share');
    }
  };
  
  const handleExportImage = async () => {
    if (!codeRef.current) return;
    
    setIsExporting(true);
    
    try {
      // Create a container for export
      const exportContainer = document.createElement('div');
      exportContainer.style.background = '#1e1e1e';
      exportContainer.style.padding = '24px';
      exportContainer.style.borderRadius = '8px';
      exportContainer.style.fontFamily = 'monospace';
      
      const titleEl = document.createElement('div');
      titleEl.style.color = '#fff';
      titleEl.style.fontSize = '18px';
      titleEl.style.fontWeight = 'bold';
      titleEl.style.marginBottom = '8px';
      titleEl.textContent = snippet.title;
      
      const langBadge = document.createElement('div');
      langBadge.style.display = 'inline-block';
      langBadge.style.background = '#3b82f6';
      langBadge.style.color = '#fff';
      langBadge.style.padding = '2px 8px';
      langBadge.style.borderRadius = '4px';
      langBadge.style.fontSize = '12px';
      langBadge.style.marginBottom = '16px';
      langBadge.textContent = snippet.language;
      
      const codeEl = document.createElement('pre');
      codeEl.style.color = '#d4d4d4';
      codeEl.style.fontSize = '14px';
      codeEl.style.lineHeight = '1.5';
      codeEl.style.overflow = 'hidden';
      
      // Cap at 50 lines
      const lines = snippet.code.split('\n');
      const codeText = lines.length > 50 
        ? lines.slice(0, 50).join('\n') + '\n// ...truncated'
        : snippet.code;
      codeEl.textContent = codeText;
      
      const watermark = document.createElement('div');
      watermark.style.color = '#666';
      watermark.style.fontSize = '12px';
      watermark.style.marginTop = '16px';
      watermark.style.textAlign = 'right';
      watermark.textContent = 'Created with SnippetVault';
      
      exportContainer.appendChild(titleEl);
      exportContainer.appendChild(langBadge);
      exportContainer.appendChild(codeEl);
      exportContainer.appendChild(watermark);
      
      document.body.appendChild(exportContainer);
      
      const dataUrl = await toPng(exportContainer, {
        quality: 1,
        pixelRatio: 2,
      });
      
      // Download
      const link = document.createElement('a');
      link.download = `${snippet.title.replace(/[^a-z0-9]/gi, '_')}.png`;
      link.href = dataUrl;
      link.click();
      
      document.body.removeChild(exportContainer);
      toast.success('Image exported successfully');
    } catch (error: any) {
      console.error('Export error:', error);
      toast.error(error.message || 'Failed to export image');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Popover open={isShareMenuOpen} onOpenChange={(open) => !open && closeShareMenu()}>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <Share2 className="h-4 w-4 mr-2" />
          Share
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-4">
          {/* Public URL Section */}
          <div>
            <h4 className="font-medium text-sm mb-2">Public URL</h4>
            {snippet.is_public ? (
              <div className="space-y-2">
                <p className="text-xs text-gray-500">
                  Anyone with this link can view your snippet
                </p>
                <div className="flex gap-2">
                  <Input 
                    value={publicUrl} 
                    readOnly 
                    className="text-xs"
                  />
                  <Button size="sm" onClick={handleCopyLink}>
                    {copied ? <Copy className="h-4 w-4" /> : <Link className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-500">
                Make this snippet public to share via URL
              </p>
            )}
          </div>
          
          <Separator />
          
          {/* Share with specific users */}
          <div>
            <h4 className="font-medium text-sm mb-2">Share with specific users</h4>
            <form onSubmit={handleShareWithEmail} className="flex gap-2">
              <Input
                type="email"
                placeholder="Enter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="text-sm"
              />
              <Button type="submit" size="sm" disabled={addShareMutation.isPending}>
                <Mail className="h-4 w-4" />
              </Button>
            </form>
            
            {shares.length > 0 && (
              <div className="mt-3 space-y-2">
                <p className="text-xs text-gray-500">Shared with:</p>
                {shares.map((share) => (
                  <div 
                    key={share.id}
                    className="flex items-center justify-between text-sm bg-gray-50 rounded px-2 py-1"
                  >
                    <span>{share.profile?.display_name || share.profile?.username || 'Unknown'}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveShare(share.id)}
                      disabled={removeShareMutation.isPending}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <Separator />
          
          {/* Export as Image */}
          <div>
            <h4 className="font-medium text-sm mb-2">Export as Image</h4>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={handleExportImage}
              disabled={isExporting}
            >
              {isExporting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Image className="h-4 w-4 mr-2" />
              )}
              Download PNG
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

