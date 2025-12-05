"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Plus, Search, BookOpen, AlertCircle, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useKnowledgeBases } from '@/contexts/ApiContext';
import { KnowledgeBase } from '@/types/api';
import KnowledgeBaseCard from '@/components/knowledge-base/knowledge-base-card';

export default function KnowledgeBasesPage() {
  const { knowledgeBases, loading: isLoading, error, deleteKnowledgeBase, refetch } = useKnowledgeBases();
  const [filteredKBs, setFilteredKBs] = useState<KnowledgeBase[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDeleting, setIsDeleting] = useState<number | null>(null);
  
  const router = useRouter();
  const { toast } = useToast();

  // Update filtered knowledge bases when the original list changes
  useEffect(() => {
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      setFilteredKBs(
        knowledgeBases.filter(kb => 
          kb.name.toLowerCase().includes(lowerQuery) || 
          (kb.description && kb.description.toLowerCase().includes(lowerQuery))
        )
      );
    } else {
      setFilteredKBs(knowledgeBases);
    }
  }, [knowledgeBases, searchQuery]);

  // Filter knowledge bases based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredKBs(knowledgeBases);
    } else {
      const filtered = knowledgeBases.filter(kb =>
        kb.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        kb.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredKBs(filtered);
    }
  }, [searchQuery, knowledgeBases]);

  const handleCreateNew = () => {
    router.push('/knowledge-bases/new');
  };

  const handleEdit = (kb: KnowledgeBase) => {
    router.push(`/knowledge-bases/${kb.id}/settings`);
  };

  const handleDelete = async (kb: KnowledgeBase) => {
    try {
      setIsDeleting(kb.id);
      await deleteKnowledgeBase(kb.id);
      
      toast({
        title: "Knowledge base deleted",
        description: `"${kb.name}" has been successfully deleted.`,
      });
    } catch (error) {
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Failed to delete knowledge base';
      
      toast({
        title: "Delete failed",
        description: errorMessage,
        variant: "destructive",
      });
      console.error('Error deleting knowledge base:', error);
    } finally {
      setIsDeleting(null);
    }
  };

  const handleRefresh = () => {
    refetch();
  };

  // Loading skeleton
  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="h-64">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-lg" />
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-6 w-24" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  // Empty state
  const EmptyState = () => (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="p-4 bg-muted/50 rounded-full mb-4">
        <BookOpen className="h-12 w-12 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">No Knowledge Bases Found</h3>
      <p className="text-muted-foreground mb-6 max-w-md">
        {searchQuery 
          ? `No knowledge bases match your search for "${searchQuery}"`
          : "Get started by creating your first knowledge base to store and search your documents."
        }
      </p>
      {!searchQuery && (
        <Button onClick={handleCreateNew}>
          <Plus className="h-4 w-4 mr-2" />
          Create Knowledge Base
        </Button>
      )}
    </div>
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Knowledge Bases</h1>
          <p className="text-muted-foreground">
            Manage your document collections for RAG-powered AI interactions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleRefresh} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={handleCreateNew}>
            <Plus className="h-4 w-4 mr-2" />
            Create Knowledge Base
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search knowledge bases..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        {knowledgeBases.length > 0 && (
          <div className="text-sm text-muted-foreground">
            {filteredKBs.length} of {knowledgeBases.length} knowledge base{knowledgeBases.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Error State */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error}
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleRefresh}
              className="ml-2"
            >
              Try Again
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Content */}
      {isLoading ? (
        <LoadingSkeleton />
      ) : filteredKBs.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredKBs.map((kb) => (
            <div key={kb.id} className={isDeleting === kb.id ? 'opacity-50 pointer-events-none' : ''}>
              <KnowledgeBaseCard
                knowledgeBase={kb}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
