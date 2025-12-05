'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle } from 'lucide-react';
import { useKnowledgeBases } from '@/contexts/ApiContext';
import { KnowledgeBaseCreate } from '@/types/api';

const formSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name must be less than 100 characters'),
  description: z.string().max(500, 'Description must be less than 500 characters').optional(),
  embedding_model: z.string().min(1, 'Embedding model is required'),
  chunk_size: z.number().min(100, 'Chunk size must be at least 100').max(5000, 'Chunk size must be less than 5000'),
  chunk_overlap: z.number().min(0, 'Chunk overlap must be non-negative').max(500, 'Chunk overlap must be less than 500'),
});

type FormValues = z.infer<typeof formSchema>;

interface KnowledgeBaseFormProps {
  mode?: 'create' | 'edit';
  initialData?: Partial<FormValues>;
  knowledgeBaseId?: string;
}

export function KnowledgeBaseForm({ 
  mode = 'create', 
  initialData = {},
  knowledgeBaseId 
}: KnowledgeBaseFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { createKnowledgeBase, updateKnowledgeBase } = useKnowledgeBases();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: initialData.name || '',
      description: initialData.description || '',
      embedding_model: initialData.embedding_model || 'text-embedding-ada-002',
      chunk_size: initialData.chunk_size || 1000,
      chunk_overlap: initialData.chunk_overlap || 200,
    },
  });

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true);
    setError(null);

    try {
      if (mode === 'create') {
        const newKB = await createKnowledgeBase(values as KnowledgeBaseCreate);
        if (newKB) {
          router.push(`/knowledge-bases/${newKB.id}`);
        }
      } else if (mode === 'edit' && knowledgeBaseId) {
        const updatedKB = await updateKnowledgeBase(parseInt(knowledgeBaseId), values as Partial<KnowledgeBaseCreate>);
        if (updatedKB) {
          router.push(`/knowledge-bases/${knowledgeBaseId}`);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const embeddingModels = [
    { value: 'text-embedding-ada-002', label: 'OpenAI Ada 002' },
    { value: 'all-MiniLM-L6-v2', label: 'Sentence Transformers MiniLM' },
    { value: 'all-mpnet-base-v2', label: 'Sentence Transformers MPNet' },
  ];

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>
          {mode === 'create' ? 'Create New Knowledge Base' : 'Edit Knowledge Base'}
        </CardTitle>
        <CardDescription>
          {mode === 'create' 
            ? 'Set up a new knowledge base for your documents and data'
            : 'Update the configuration of your knowledge base'
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="My Knowledge Base" {...field} />
                  </FormControl>
                  <FormDescription>
                    A unique name for your knowledge base
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Describe what this knowledge base contains..."
                      className="min-h-[80px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    Optional description of the knowledge base content and purpose
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="embedding_model"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Embedding Model *</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an embedding model" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {embeddingModels.map((model) => (
                        <SelectItem key={model.value} value={model.value}>
                          {model.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    The embedding model used to process documents in this knowledge base
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="chunk_size"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Chunk Size *</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        {...field} 
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormDescription>
                      Size of text chunks (100-5000)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="chunk_overlap"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Chunk Overlap *</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        {...field} 
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormDescription>
                      Overlap between chunks (0-500)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex gap-3">
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {mode === 'create' ? 'Create Knowledge Base' : 'Save'}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => router.back()}
                disabled={isLoading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
