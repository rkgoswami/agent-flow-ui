'use client';

import { KnowledgeBaseForm } from '@/components/knowledge-base/knowledge-base-form';
import { Breadcrumb } from '@/components/ui/breadcrumb';

export default function NewKnowledgeBasePage() {
  return (
    <div className="container mx-auto py-6">
      {/* Breadcrumb */}
      <div className="mb-6">
        <Breadcrumb
          items={[
            { label: 'Knowledge Bases', href: '/knowledge-bases' },
            { label: 'Create New' }
          ]}
        />
      </div>

      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Create Knowledge Base</h1>
        <p className="text-muted-foreground">
          Create a new knowledge base to store and organize your documents
        </p>
      </div>
      <KnowledgeBaseForm mode="create" />
    </div>
  );
}
