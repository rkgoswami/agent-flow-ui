// API Types matching backend Pydantic schemas

export interface Entity {
  id: number;
}

export interface Agent extends Entity {
  name: string;
  prompt: string;
  model_family: string;
  model_name: string;
  status: boolean;
  tools: Tool[];
}

export interface AgentCreate {
  name: string;
  prompt: string;
  model_family: string;
  model_name: string;
  status: boolean;
  tool_ids: number[];
}

export interface ToolParameter {
  name: string;
  type: 'str' | 'int' | 'float' | 'bool';
  description: string;
  required: boolean;
}

export interface ToolParameters {
  parameters: ToolParameter[];
}

export interface Tool {
  id: number;
  name: string;
  description?: string;
  code?: string;
  parameters?: ToolParameters;
  return_type?: string;
  is_custom?: boolean;
}

export interface ToolCreate {
  name: string;
  description?: string;
  code?: string;
  parameters?: ToolParameters;
  return_type?: string;
  is_custom?: boolean;
}

export interface ToolExecuteRequest {
  parameters: Record<string, any>;
}

export interface ToolExecuteResponse {
  success: boolean;
  result?: string;
  error?: string;
  output?: string;
  traceback?: string;
}

export interface ToolValidateRequest {
  code: string;
}

export interface ToolValidateResponse {
  valid: boolean;
  message: string;
}

export interface Workflow {
  id: number;
  name: string;
  description?: string;
}

export interface WorkflowCreate {
  name: string;
  description?: string;
}

export interface ExecutionLog {
  id: number;
  agent_id: number;
  log: string;
  timestamp: string;
}

export interface AgentRunRequest {
  input: string;
}

export interface AgentRunResponse {
  result: string;
}

export interface KnowledgeBase {
  id: number;
  name: string;
  description?: string;
  embedding_model?: string;
  chunk_size?: number;
  chunk_overlap?: number;
  created_at?: string;
  updated_at?: string;
  document_count?: number;
}

export interface KnowledgeBaseCreate {
  name: string;
  description?: string;
  embedding_model?: string;
  chunk_size?: number;
  chunk_overlap?: number;
}

export interface Document {
  id: number;
  knowledge_base_id: number;
  name: string;
  file_type: string;
  file_path: string;
  file_size?: number;
  chunk_count?: number;
  processing_status: 'uploaded' | 'processing' | 'completed' | 'failed';
  created_at?: string;
}

export interface AgentKnowledgeBaseLink {
  agent_id: number;
  knowledge_base_id: number;
  linked: boolean;
}

export interface KnowledgeBaseSearchRequest {
  query: string;
  knowledge_base_name?: string;
  top_k?: number;
}

export interface KnowledgeBaseSearchResponse {
  results: string;
  query: string;
  agent_id: number;
  timestamp: string;
}

export interface ApiError {
  error: string;
}

// Response wrapper types
export type ApiResponse<T> = T | ApiError;

// Model family and name constants
export const MODEL_FAMILIES = {
  openai: 'openai',
  gemini: 'gemini',
  bedrock: 'bedrock'
} as const;

export type ModelFamily = keyof typeof MODEL_FAMILIES;

export const MODEL_NAMES = {
  openai: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo'],
  gemini: ['gemini-2.0-flash', 'gemini-1.5-pro'],
  bedrock: ['claude-3-sonnet', 'claude-3-haiku']
} as const;

export interface MCPServer {
  id: number;
  name: string;
  url: string;
  status: string;
  last_checked: string;
}

export interface MCPServerCreate {
  name: string;
  url: string;
}

export interface MCPTool {
  id?: string;
  name: string;
  description?: string;
  parameters?: {
    parameters: Array<{
      name: string;
      type: string;
      description: string;
      required: boolean;
    }>;
  };
}
