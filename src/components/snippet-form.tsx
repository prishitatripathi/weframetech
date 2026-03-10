'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useUIStore } from '@/lib/store';
import { useCreateSnippet, useUpdateSnippet, useSnippet } from '@/lib/hooks/use-snippets';
import { LANGUAGES, type CreateSnippetInput, type Snippet } from '@/types';
import { toast } from 'sonner';
import { X, Plus } from 'lucide-react';

interface SnippetFormProps {
  snippetId?: string | null;
}

export function SnippetForm({ snippetId }: SnippetFormProps) {
  const router = useRouter();
  const { closeDetailPanel, closeEditMode, closeCreateModal } = useUIStore();
  const createMutation = useCreateSnippet();
  const updateMutation = useUpdateSnippet();
  const { data: existingSnippet } = useSnippet(snippetId || null);
  
  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState('');
  const [description, setDescription] = useState('');
  const [code, setCode] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  
  const [errors, setErrors] = useState<{
    title?: string;
    language?: string;
    code?: string;
  }>({});
  
  const isEditing = !!snippetId;
  
  // Pre-fill form when editing
  useEffect(() => {
    if (isEditing && existingSnippet) {
      setTitle(existingSnippet.title);
      setLanguage(existingSnippet.language);
      setDescription(existingSnippet.description || '');
      setCode(existingSnippet.code);
      setIsPublic(existingSnippet.is_public);
      const tagNames = existingSnippet.tags?.map((t) => 
        typeof t === 'string' ? t : t.name
      ) || [];
      setTags(tagNames);
    }
  }, [isEditing, existingSnippet]);
  
  const validateForm = () => {
    const newErrors: typeof errors = {};
    
    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!language) {
      newErrors.language = 'Language is required';
    }
    
    if (!code.trim()) {
      newErrors.code = 'Code is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleAddTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setTagInput('');
    }
  };
  
  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    const input: CreateSnippetInput = {
      title: title.trim(),
      language,
      description: description.trim() || undefined,
      code: code.trim(),
      is_public: isPublic,
      tags,
    };
    
    try {
      if (isEditing && snippetId) {
        await updateMutation.mutateAsync({ id: snippetId, ...input });
        closeEditMode();
      } else {
        await createMutation.mutateAsync(input);
        closeCreateModal();
      }
      
      // Close the detail panel if we were editing
      if (isEditing) {
        // Don't close the panel, just the edit mode
      } else {
        closeDetailPanel();
      }
      
      toast.success(isEditing ? 'Snippet updated successfully' : 'Snippet created successfully');
    } catch (error: any) {
      toast.error(error.message || 'Failed to save snippet');
    }
  };
  
  const handleCancel = () => {
    if (isEditing) {
      closeEditMode();
    } else {
      closeCreateModal();
    }
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="My awesome snippet"
          disabled={createMutation.isPending || updateMutation.isPending}
        />
        {errors.title && (
          <p className="text-sm text-red-500">{errors.title}</p>
        )}
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="language">Language *</Label>
        <Select value={language} onValueChange={setLanguage}>
          <SelectTrigger>
            <SelectValue placeholder="Select a language" />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((lang) => (
              <SelectItem key={lang} value={lang}>
                {lang}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.language && (
          <p className="text-sm text-red-500">{errors.language}</p>
        )}
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description of what this snippet does"
          disabled={createMutation.isPending || updateMutation.isPending}
        />
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="code">Code *</Label>
        <Textarea
          id="code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Paste your code here..."
          className="font-mono min-h-[200px]"
          disabled={createMutation.isPending || updateMutation.isPending}
        />
        {errors.code && (
          <p className="text-sm text-red-500">{errors.code}</p>
        )}
      </div>
      
      <div className="space-y-2">
        <Label>Tags</Label>
        <div className="flex gap-2">
          <Input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Add a tag and press Enter"
            disabled={createMutation.isPending || updateMutation.isPending}
          />
          <Button 
            type="button" 
            variant="secondary"
            onClick={handleAddTag}
            disabled={!tagInput.trim()}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="ml-1 hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>
      
      <Separator />
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Switch
            id="public"
            checked={isPublic}
            onCheckedChange={setIsPublic}
            disabled={createMutation.isPending || updateMutation.isPending}
          />
          <Label htmlFor="public">
            {isPublic ? 'Public' : 'Private'}
          </Label>
        </div>
      </div>
      
      <div className="flex gap-2 justify-end">
        <Button 
          type="button" 
          variant="outline"
          onClick={handleCancel}
          disabled={createMutation.isPending || updateMutation.isPending}
        >
          Cancel
        </Button>
        <Button 
          type="submit"
          disabled={createMutation.isPending || updateMutation.isPending}
        >
          {createMutation.isPending || updateMutation.isPending 
            ? 'Saving...' 
            : isEditing ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
}

