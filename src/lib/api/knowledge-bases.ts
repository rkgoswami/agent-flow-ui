const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api/v1';

export interface KnowledgeBase {
  id: number;
  name: string;
  description: string;
  embedding_model: string;
  chunk_size: number;
  chunk_overlap: number;
  document_count: number;
  created_at: string;
  updated_at: string;
}

export interface Document {
  id: number;
  name: string;
  file_type: string;
  file_size: number;
  chunk_count: number;
  processing_status: 'uploaded' | 'processing' | 'completed' | 'failed';
  created_at: string;
  knowledge_base_id: number;
  file_path: string;
}

export interface SearchResult {
  id: string;
  content: string;
  score: number;
  metadata: {
    source: string;
    chunk_index: number;
    document_id: number;
    knowledge_base_id: number;
  };
}

export interface CreateKBRequest {
  name: string;
  description?: string;
  embedding_model?: string;
  chunk_size?: number;
  chunk_overlap?: number;
}

export interface UpdateKBRequest {
  name?: string;
  description?: string;
  embedding_model?: string;
  chunk_size?: number;
  chunk_overlap?: number;
}

export interface SearchOptions {
  limit?: number;
  filter?: Record<string, any>;
}

class KnowledgeBaseAPIError extends Error {
  constructor(
    message: string,
    public status?: number,
    public response?: any
  ) {
    super(message);
    this.name = 'KnowledgeBaseAPIError';
  }
}

async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultHeaders = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers: defaultHeaders,
    });

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorData.message || errorMessage;
      } catch {
        // If response is not JSON, use the default error message
      }
      throw new KnowledgeBaseAPIError(errorMessage, response.status);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    if (error instanceof KnowledgeBaseAPIError) {
      throw error;
    }
    throw new KnowledgeBaseAPIError(
      `Network error: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

export const knowledgeBaseApi = {
  // Knowledge Base CRUD operations
  async getAll(): Promise<KnowledgeBase[]> {
    return apiCall<KnowledgeBase[]>('/knowledge-bases');
  },

  async getById(id: string): Promise<KnowledgeBase> {
    return apiCall<KnowledgeBase>(`/knowledge-bases/${id}`);
  },

  async create(data: CreateKBRequest): Promise<KnowledgeBase> {
    return apiCall<KnowledgeBase>('/knowledge-bases', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async update(id: string, data: UpdateKBRequest): Promise<KnowledgeBase> {
    return apiCall<KnowledgeBase>(`/knowledge-bases/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async delete(id: string): Promise<void> {
    return apiCall<void>(`/knowledge-bases/${id}`, {
      method: 'DELETE',
    });
  },

  // Document management
  async getDocuments(kbId: string): Promise<Document[]> {
    return apiCall<Document[]>(`/knowledge-bases/${kbId}/documents`);
  },

  async uploadDocument(kbId: string, files: FileList): Promise<Document[]> {
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }

    const url = `${API_BASE_URL}/knowledge-bases/${kbId}/documents`;
    
    const response = await fetch(url, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorData.message || errorMessage;
      } catch {
        // If response is not JSON, use the default error message
      }
      throw new KnowledgeBaseAPIError(errorMessage, response.status);
    }

    return response.json();
  },

  async processKnowledgeBase(kbId: string): Promise<{
    message: string;
    processed_count: number;
    failed_count?: number;
  }> {
    return apiCall<{
      message: string;
      processed_count: number;
      failed_count?: number;
    }>(`/knowledge-bases/${kbId}/process`, {
      method: 'POST',
    });
  },

  async deleteDocument(kbId: string, docId: string): Promise<void> {
    return apiCall<void>(`/knowledge-bases/${kbId}/documents/${docId}`, {
      method: 'DELETE',
    });
  },

  // Search functionality
  async search(
    kbId: string,
    query: string,
    options: SearchOptions = {}
  ): Promise<SearchResult[]> {
    return apiCall<SearchResult[]>(`/knowledge-bases/${kbId}/search`, {
      method: 'POST',
      body: JSON.stringify({
        query,
        limit: options.limit || 10,
        filter: options.filter,
      }),
    });
  },

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return apiCall<{ status: string; timestamp: string }>('/knowledge-bases/health');
  },
};

export { KnowledgeBaseAPIError };
