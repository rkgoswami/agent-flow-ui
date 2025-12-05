'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Loader2, AlertCircle, ArrowLeft, Trash2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { KnowledgeBaseForm } from '@/components/knowledge-base/knowledge-base-form';
import { knowledgeBaseApi, KnowledgeBase, KnowledgeBaseAPIError } from '@/lib/api/knowledge-bases';

export default function KnowledgeBaseSettingsPage() {
  const params = useParams();
  const router = useRouter();
  const kbId = params.id as string;

  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeBase | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadKnowledgeBase();
  }, [kbId]);

  const loadKnowledgeBase = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const kb = await knowledgeBaseApi.getById(kbId);
      setKnowledgeBase(kb);
    } catch (err) {
      if (err instanceof KnowledgeBaseAPIError) {
        setError(err.message);
      } else {
        setError('Failed to load knowledge base');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await knowledgeBaseApi.delete(kbId);
      router.push('/knowledge-bases');
    } catch (err) {
      console.error('Failed to delete knowledge base:', err);
      if (err instanceof KnowledgeBaseAPIError) {
        setError(err.message);
      } else {
        setError('Failed to delete knowledge base');
      }
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      </div>
    );
  }

  if (error || !knowledgeBase) {
    return (
      <div className="container mx-auto py-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error || 'Knowledge base not found'}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const formData = {
    name: knowledgeBase.name,
    description: knowledgeBase.description,
    embedding_model: knowledgeBase.embedding_model,
    chunk_size: knowledgeBase.chunk_size,
    chunk_overlap: knowledgeBase.chunk_overlap,
  };

  return (
    <div className="container mx-auto py-6">
      {/* Breadcrumb */}
      <div className="mb-6">
        <Breadcrumb
          items={[
            { label: 'Knowledge Bases', href: '/knowledge-bases' },
            { label: knowledgeBase.name, href: `/knowledge-bases/${kbId}` },
            { label: 'Settings' }
          ]}
        />
      </div>

      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => router.push(`/knowledge-bases/${kbId}`)}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Knowledge Base
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Knowledge Base Settings</h1>
        <p className="text-muted-foreground">
          Configure and manage your knowledge base
        </p>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Form and Settings */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main Form - Takes up 2 columns */}
        <div className="xl:col-span-2">
          <KnowledgeBaseForm 
            mode="edit" 
            initialData={formData}
            knowledgeBaseId={kbId}
          />
        </div>

        {/* Danger Zone - Takes up 1 column */}
        <div className="xl:col-span-1">
          <div className="sticky top-6">
            <div className="border border-destructive/20 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-destructive mb-2">Danger Zone</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Once you delete a knowledge base, there is no going back. This will permanently delete 
                the knowledge base and all its documents.
              </p>
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" disabled={isDeleting} className="w-full">
                    {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Knowledge Base
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete the knowledge base
                      &quot;{knowledgeBase.name}&quot; and all its documents.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDelete}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Delete Knowledge Base
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
