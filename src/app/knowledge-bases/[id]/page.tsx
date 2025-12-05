'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
import { Separator } from '@/components/ui/separator';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { 
  Loader2, 
  AlertCircle, 
  Settings, 
  Upload, 
  FileText, 
  Calendar,
  Database,
  Cpu,
  Hash,
  MoreHorizontal,
  Download,
  Trash2,
  CheckCircle
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { KnowledgeBase, Document } from '@/types/api';
import { useKnowledgeBase, useKnowledgeBaseDocuments } from '@/contexts/ApiContext';
import { apiClient } from '@/lib/api-client';
import { formatDistanceToNow } from 'date-fns';

export default function KnowledgeBaseDetailPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const kbId = params.id as string;
  const justUploaded = searchParams.get('uploaded') === 'true';

  // Use our centralized API hooks
  const { knowledgeBase, loading: kbLoading, error: kbError, refetch: refetchKnowledgeBase } = useKnowledgeBase(kbId);
  const { 
    documents, 
    loading: docsLoading, 
    error: docsError, 
    fetchDocuments, 
    deleteDocument,
    uploadDocuments
  } = useKnowledgeBaseDocuments(kbId);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showBuildConfirm, setShowBuildConfirm] = useState(false);
  
  // Combine errors from both hooks
  useEffect(() => {
    if (kbError) setError(kbError);
    else if (docsError) setError(docsError);
    else setError(null);
  }, [kbError, docsError]);

  const handleDeleteDocument = async (docId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;
    
    try {
      await deleteDocument(docId);
      // Both documents and KB info will be refreshed automatically
      await Promise.all([
        refetchKnowledgeBase(),
        fetchDocuments()
      ]);
    } catch (err) {
      console.error('Failed to delete document:', err);
      setError('Failed to delete document. Please try again.');
    }
  };

  const handleProcessDocuments = async () => {
    try {
      setIsProcessing(true);
      setShowBuildConfirm(false);
      
      // Need to import apiClient for this operation
      await apiClient.processKnowledgeBase(Number(kbId));
      
      // Reload documents and KB info to show updated status
      await Promise.all([
        refetchKnowledgeBase(),
        fetchDocuments()
      ]);
    } catch (err) {
      console.error('Failed to process documents:', err);
      setError('Failed to process documents. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      'uploaded': 'outline',
      'processing': 'secondary', 
      'completed': 'default',
      'failed': 'destructive'
    };
    
    const colors: Record<string, string> = {
      'uploaded': 'text-blue-600 border-blue-600',
      'processing': '',
      'completed': '',
      'failed': ''
    };
    
    return (
      <Badge variant={variants[status] || 'secondary'} className={colors[status] || ''}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (kbLoading || docsLoading) {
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

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: 'Knowledge Bases', href: '/knowledge-bases' },
          { label: knowledgeBase.name }
        ]}
      />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0 mr-4 max-w-xl">
          <h1 className="text-3xl font-bold tracking-tight truncate" title={knowledgeBase.name}>{knowledgeBase.name}</h1>
          {knowledgeBase.description && (
            <p className="text-muted-foreground mt-2">{knowledgeBase.description}</p>
          )}
        </div>
        <div className="flex gap-2">
          {/* Show Process button if there are uploaded documents */}
          {documents.some((doc: any) => doc.processing_status === 'uploaded') && (
            <AlertDialog open={showBuildConfirm} onOpenChange={setShowBuildConfirm}>
              <AlertDialogTrigger asChild>
                <Button
                  disabled={isProcessing}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {isProcessing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Cpu className="h-4 w-4 mr-2" />
                  )}
                  {isProcessing ? 'Building...' : 'Build'}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Build Knowledge Base</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will process all uploaded documents and generate embeddings. 
                    This operation may take some time depending on the number and size of documents.
                    <br /><br />
                    Are you sure you want to continue?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleProcessDocuments} className="bg-blue-600 hover:bg-blue-700">
                    Build
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
          <Button
            variant="outline"
            onClick={() => router.push(`/knowledge-bases/${kbId}/upload`)}
          >
            <Upload className="h-4 w-4 mr-2" />
            Upload
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push(`/knowledge-bases/${kbId}/settings`)}
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Overview Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Configuration - Left Side */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Card className="p-4">
                <div className="flex items-start space-x-3">
                  <Cpu className="h-8 w-8 text-muted-foreground mt-1" />
                  <div className="flex-1 min-w-0 text-right">
                    <span className="text-xs font-medium text-muted-foreground">Embedding Model</span>
                    <div className="text-sm font-bold truncate mt-1" title={knowledgeBase.embedding_model}>
                      {knowledgeBase.embedding_model}
                    </div>
                  </div>
                </div>
              </Card>
              
              <Card className="p-4">
                <div className="flex items-start space-x-3">
                  <Hash className="h-8 w-8 text-muted-foreground mt-1" />
                  <div className="flex-1 text-right">
                    <span className="text-xs font-medium text-muted-foreground">Chunk Size</span>
                    <div className="text-lg font-bold mt-1">{knowledgeBase.chunk_size}</div>
                  </div>
                </div>
              </Card>
              
              <Card className="p-4">
                <div className="flex items-start space-x-3">
                  <Database className="h-8 w-8 text-muted-foreground mt-1" />
                  <div className="flex-1 text-right">
                    <span className="text-xs font-medium text-muted-foreground">Chunk Overlap</span>
                    <div className="text-lg font-bold mt-1">{knowledgeBase.chunk_overlap}</div>
                  </div>
                </div>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Document Stats - Right Side */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Document Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Card className="p-4">
                <div className="flex items-start space-x-3">
                  <FileText className="h-8 w-8 text-muted-foreground mt-1" />
                  <div className="flex-1 text-right">
                    <span className="text-xs font-medium text-muted-foreground">Documents</span>
                    <div className="text-2xl font-bold mt-1">{knowledgeBase.document_count}</div>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-start space-x-3">
                  <Upload className="h-8 w-8 text-blue-600 mt-1" />
                  <div className="flex-1 text-right">
                    <span className="text-xs font-medium text-muted-foreground">Uploaded</span>
                    <div className="text-2xl font-bold text-blue-600 mt-1">
                      {documents.filter((doc: any) => doc.processing_status === 'uploaded').length}
                    </div>
                  </div>
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-start space-x-3">
                  <Database className="h-8 w-8 text-green-600 mt-1" />
                  <div className="flex-1 text-right">
                    <span className="text-xs font-medium text-muted-foreground">Completed</span>
                    <div className="text-2xl font-bold text-green-600 mt-1">
                      {documents.filter((doc: any) => doc.processing_status === 'completed').length}
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Alert */}
      {justUploaded && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            Documents uploaded successfully! Click "Build" below to generate embeddings and enable search.
          </AlertDescription>
        </Alert>
      )}
      
      {documents.some((doc: any) => doc.processing_status === 'uploaded') && !justUploaded && (
        <Alert className="border-blue-200 bg-blue-50">
          <Upload className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            You have {documents.filter((doc: any) => doc.processing_status === 'uploaded').length} document(s) ready for processing. 
            Click "Build" to generate embeddings and enable search functionality.
          </AlertDescription>
        </Alert>
      )}

      {/* Documents Section */}
      <Card>
        <CardHeader>
          <CardTitle>Documents</CardTitle>
          <CardDescription>
            Manage documents in this knowledge base
          </CardDescription>
        </CardHeader>
        <CardContent>
          {documents.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No documents yet</h3>
              <p className="text-muted-foreground mb-4">
                Upload your first document to get started
              </p>
              <Button onClick={() => router.push(`/knowledge-bases/${kbId}/upload`)}>
                <Upload className="h-4 w-4 mr-2" />
                Upload Document
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Chunks</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Uploaded</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documents.map((doc: any) => (
                  <TableRow key={doc.id}>
                    <TableCell className="font-medium">{doc.name}</TableCell>
                    <TableCell>{doc.file_type}</TableCell>
                    <TableCell>{formatFileSize(doc.file_size)}</TableCell>
                    <TableCell>{doc.chunk_count}</TableCell>
                    <TableCell>{getStatusBadge(doc.processing_status)}</TableCell>
                    <TableCell>
                      {formatDistanceToNow(new Date(doc.created_at), { addSuffix: true })}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleDeleteDocument(doc.id.toString())}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Metadata */}
      <Card>
        <CardHeader>
          <CardTitle>Metadata</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Created:</span>
            <span>{formatDistanceToNow(new Date(knowledgeBase.created_at), { addSuffix: true })}</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">Last updated:</span>
            <span>{formatDistanceToNow(new Date(knowledgeBase.updated_at), { addSuffix: true })}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
