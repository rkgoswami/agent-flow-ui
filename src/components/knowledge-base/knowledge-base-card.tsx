"use client";

import { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { BookOpen, FileText, MoreVertical, Settings, Trash2, Eye, Calendar } from 'lucide-react';
import { KnowledgeBase } from '@/types/api';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';

interface KnowledgeBaseCardProps {
  knowledgeBase: KnowledgeBase;
  onEdit?: (kb: KnowledgeBase) => void;
  onDelete?: (kb: KnowledgeBase) => void;
}

export default function KnowledgeBaseCard({ knowledgeBase, onEdit, onDelete }: KnowledgeBaseCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const router = useRouter();

  const handleView = () => {
    router.push(`/knowledge-bases/${knowledgeBase.id}`);
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit(knowledgeBase);
    }
  };

  const handleDelete = () => {
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (onDelete) {
      onDelete(knowledgeBase);
    }
    setShowDeleteDialog(false);
  };

  const formatDate = (dateString: string) => {
    try {
      // Create Date object - if no timezone info, add 'Z' to treat as UTC
      // This ensures consistent parsing regardless of the server's timezone
      const date = dateString.includes('Z') || dateString.includes('+') || dateString.includes('-', 10)
        ? new Date(dateString)
        : new Date(dateString + 'Z');
      
      // formatDistanceToNow automatically converts to user's local timezone
      return formatDistanceToNow(date, { addSuffix: true });
    } catch {
      return 'Unknown';
    }
  };

  const getEmbeddingModelDisplay = (model: string) => {
    const modelMap: Record<string, string> = {
      'text-embedding-ada-002': 'OpenAI Ada v2',
      'all-MiniLM-L6-v2': 'MiniLM L6 v2',
      'all-mpnet-base-v2': 'MPNet Base v2',
    };
    return modelMap[model] || model;
  };

  return (
    <>
      <Card className="h-full flex flex-col hover:shadow-md transition-shadow cursor-pointer group">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <div className="p-2 bg-primary/10 rounded-lg flex-shrink-0">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <CardTitle className="text-lg truncate" title={knowledgeBase.name}>
                  {knowledgeBase.name}
                </CardTitle>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleView}>
                  <Eye className="h-4 w-4 mr-2" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleEdit}>
                  <Settings className="h-4 w-4 mr-2" />
                  Edit Settings
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>

        <CardContent className="flex-1 pb-3" onClick={handleView}>
          <div className="space-y-4">
            {/* Primary Stats - Prominent Display */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 text-sm font-medium">
                  <FileText className="h-4 w-4 text-primary" />
                  <span>{knowledgeBase.document_count ?? 0}</span>
                  <span className="text-muted-foreground font-normal">
                    document{(knowledgeBase.document_count ?? 0) !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
              
              {/* Embedding Model Badge */}
              {knowledgeBase.embedding_model && (
                <Badge variant="secondary" className="text-xs max-w-32 truncate" title={getEmbeddingModelDisplay(knowledgeBase.embedding_model)}>
                  {getEmbeddingModelDisplay(knowledgeBase.embedding_model)}
                </Badge>
              )}
            </div>

            {/* Configuration Grid */}
            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border/50">
              <div className="space-y-1">
                <div className="text-xs font-medium text-muted-foreground">Chunk Size</div>
                <div className="text-sm font-mono text-foreground">{knowledgeBase.chunk_size ? knowledgeBase.chunk_size.toLocaleString() : 'N/A'}</div>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-medium text-muted-foreground">Overlap</div>
                <div className="text-sm font-mono text-foreground">{knowledgeBase.chunk_overlap ?? 'N/A'}</div>
              </div>
            </div>
          </div>
        </CardContent>

        <CardFooter className="pt-3 border-t">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              <span>Updated {knowledgeBase.updated_at ? formatDate(knowledgeBase.updated_at) : 'N/A'}</span>
            </div>
            <Button variant="outline" size="sm" onClick={handleView}>
              View
            </Button>
          </div>
        </CardFooter>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Knowledge Base</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{knowledgeBase.name}"? This action cannot be undone and will permanently remove all documents and data associated with this knowledge base.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
