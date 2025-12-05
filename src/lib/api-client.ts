import type { 
  Agent, 
  AgentCreate, 
  Tool, 
  ToolCreate, 
  ToolExecuteRequest,
  ToolExecuteResponse,
  ToolValidateRequest,
  ToolValidateResponse,
  Workflow, 
  WorkflowCreate,
  ExecutionLog,
  AgentRunRequest,
  AgentRunResponse,
  KnowledgeBase,
  KnowledgeBaseCreate,
  KnowledgeBaseSearchRequest,
  KnowledgeBaseSearchResponse,
  Document
} from '@/types/api';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api/v1';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Network error' }));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Unknown error occurred');
    }
  }

  // Agent API methods
  async getAgents(): Promise<Agent[]> {
    return this.request<Agent[]>('/agents');
  }

  async createAgent(agent: AgentCreate): Promise<Agent> {
    return this.request<Agent>('/agents', {
      method: 'POST',
      body: JSON.stringify(agent),
    });
  }

  async updateAgent(id: number, agent: AgentCreate): Promise<Agent> {
    return this.request<Agent>(`/agents/${id}`, {
      method: 'PUT',
      body: JSON.stringify(agent),
    });
  }

  async deleteAgent(id: number): Promise<{ result: string }> {
    return this.request<{ result: string }>(`/agents/${id}`, {
      method: 'DELETE',
    });
  }

  async runAgent(id: number, input: AgentRunRequest): Promise<AgentRunResponse> {
    return this.request<AgentRunResponse>(`/agents/${id}/run`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  // Session-based chat methods
  async chatWithAgent(id: number, input: { input: string; user_session_id?: string }): Promise<{
    result: string;
    session_id: string;
    execution_time_ms: number;
    message_type: string;
    tool_calls?: any[];
    response_metadata?: any;
  }> {
    return this.request(`/agents/${id}/chat`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async getChatHistory(id: number, userSessionId: string): Promise<{
    history: Array<{
      id: string;
      content: string;
      role: string;
      timestamp: string;
      message_type: string;
      tool_calls?: any[];
      response_metadata?: any;
    }>;
    session_id: string;
  }> {
    return this.request(`/agents/${id}/chat/history?user_session_id=${encodeURIComponent(userSessionId)}`);
  }

  async clearChatHistory(id: number, userSessionId: string): Promise<{
    result: string;
    session_id: string;
  }> {
    return this.request(`/agents/${id}/chat/clear?user_session_id=${encodeURIComponent(userSessionId)}`, {
      method: 'DELETE',
    });
  }

  // Tool API methods
  async getTools(): Promise<Tool[]> {
    return this.request<Tool[]>('/tools');
  }

  async getTool(id: number): Promise<Tool> {
    return this.request<Tool>(`/tools/${id}`);
  }

  async createTool(tool: ToolCreate): Promise<Tool> {
    return this.request<Tool>('/tools', {
      method: 'POST',
      body: JSON.stringify(tool),
    });
  }

  async updateTool(id: number, tool: ToolCreate): Promise<Tool> {
    return this.request<Tool>(`/tools/${id}`, {
      method: 'PUT',
      body: JSON.stringify(tool),
    });
  }

  async deleteTool(id: number): Promise<{ result: string }> {
    return this.request<{ result: string }>(`/tools/${id}`, {
      method: 'DELETE',
    });
  }

  async validateTool(request: ToolValidateRequest): Promise<ToolValidateResponse> {
    return this.request<ToolValidateResponse>('/tools/validate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async executeTool(id: number, request: ToolExecuteRequest): Promise<ToolExecuteResponse> {
    return this.request<ToolExecuteResponse>(`/tools/${id}/execute`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Workflow API methods
  async getWorkflows(): Promise<Workflow[]> {
    return this.request<Workflow[]>('/workflows');
  }

  async createWorkflow(workflow: WorkflowCreate): Promise<Workflow> {
    return this.request<Workflow>('/workflows', {
      method: 'POST',
      body: JSON.stringify(workflow),
    });
  }

  async updateWorkflow(id: number, workflow: WorkflowCreate): Promise<Workflow> {
    return this.request<Workflow>(`/workflows/${id}`, {
      method: 'PUT',
      body: JSON.stringify(workflow),
    });
  }

  async deleteWorkflow(id: number): Promise<{ result: string }> {
    return this.request<{ result: string }>(`/workflows/${id}`, {
      method: 'DELETE',
    });
  }

  // Logs API methods
  async getLogs(): Promise<ExecutionLog[]> {
    return this.request<ExecutionLog[]>('/logs');
  }

  // Agent-Knowledge Base Integration API methods
  async getAgentKnowledgeBases(agentId: number): Promise<KnowledgeBase[]> {
    return this.request<KnowledgeBase[]>(`/agents/${agentId}/knowledge-bases`);
  }

  async linkKnowledgeBaseToAgent(agentId: number, kbId: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/agents/${agentId}/knowledge-bases/${kbId}`, {
      method: 'POST',
    });
  }

  async unlinkKnowledgeBaseFromAgent(agentId: number, kbId: number): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/agents/${agentId}/knowledge-bases/${kbId}`, {
      method: 'DELETE',
    });
  }

  // Knowledge Base API methods
  async getKnowledgeBases(): Promise<KnowledgeBase[]> {
    return this.request<KnowledgeBase[]>('/knowledge-bases');
  }
  
  async getKnowledgeBase(id: number): Promise<KnowledgeBase> {
    return this.request<KnowledgeBase>(`/knowledge-bases/${id}`);
  }

  async createKnowledgeBase(kb: KnowledgeBaseCreate): Promise<KnowledgeBase> {
    return this.request<KnowledgeBase>('/knowledge-bases', {
      method: 'POST',
      body: JSON.stringify(kb),
    });
  }

  async updateKnowledgeBase(id: number, kb: Partial<KnowledgeBaseCreate>): Promise<KnowledgeBase> {
    return this.request<KnowledgeBase>(`/knowledge-bases/${id}`, {
      method: 'PUT',
      body: JSON.stringify(kb),
    });
  }

  async deleteKnowledgeBase(id: number): Promise<{ result: string }> {
    return this.request<{ result: string }>(`/knowledge-bases/${id}`, {
      method: 'DELETE',
    });
  }

  async getKnowledgeBaseDocuments(id: number): Promise<Document[]> {
    return this.request<Document[]>(`/knowledge-bases/${id}/documents`);
  }
  
  async deleteKnowledgeBaseDocument(kbId: number, docId: number): Promise<void> {
    return this.request<void>(`/knowledge-bases/${kbId}/documents/${docId}`, {
      method: 'DELETE',
    });
  }

  async uploadKnowledgeBaseDocuments(id: number, files: FileList): Promise<Document[]> {
    const formData = new FormData();
    Array.from(files).forEach(file => {
      formData.append('files', file);
    });

    const response = await fetch(`${this.baseUrl}/knowledge-bases/${id}/documents`, {
      method: 'POST',
      body: formData,
      // Don't set Content-Type header for FormData - browser will set it with boundary
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async processKnowledgeBase(id: number): Promise<{ message: string, processed_count: number, failed_count?: number }> {
    return this.request<{ message: string, processed_count: number, failed_count?: number }>(`/knowledge-bases/${id}/process`, {
      method: 'POST',
    });
  }

  // MCP Server API methods
  async getMCPServers(): Promise<any[]> {
    return this.request<any[]>('/mcp_servers');
  }

  async getMCPServer(id: number): Promise<any> {
    return this.request<any>(`/mcp_servers/${id}`);
  }

  async createMCPServer(server: { name: string, url: string }): Promise<any> {
    return this.request<any>('/mcp_servers', {
      method: 'POST',
      body: JSON.stringify(server),
    });
  }

  async deleteMCPServer(id: number): Promise<{ detail: string }> {
    return this.request<{ detail: string }>(`/mcp_servers/${id}`, {
      method: 'DELETE',
    });
  }

  async getMCPServerTools(id: number): Promise<any[]> {
    return this.request<any[]>(`/mcp_servers/${id}/tools`);
  }

  async executeMCPServerTool(serverId: number, toolName: string, parameters: Record<string, any>): Promise<any> {
    return this.request<any>(`/mcp_servers/${serverId}/tools/${toolName}/execute`, {
      method: 'POST',
      body: JSON.stringify({ parameters }),
    });
  }
}

// Export singleton instance
export const apiClient = new ApiClient();

// Export class for testing
export { ApiClient };
