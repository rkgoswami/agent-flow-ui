"use client";

import React, { createContext, useContext } from 'react';
// Rename imported hooks to avoid conflicts with exported hooks
import { useAgents as useAgentsHook, useAgentRun as useAgentRunHook } from '@/hooks/useAgent';
import { useTools as useToolsHook } from '@/hooks/useTool';
import { useWorkflows as useWorkflowsHook } from '@/hooks/useWorkflow';
import {
  useKnowledgeBase as useKbHook,
  useKnowledgeBases as useKnowledgeBasesHook,
  useKnowledgeBaseDocuments as useKbDocumentsHook
} from '@/hooks/useKnowledgeBase';
import { useMCPServers as useMCPServersHook } from '@/hooks/useMCPServer';
import type {
  Agent,
  Tool,
  Workflow as WorkflowType,
  AgentCreate,
  ToolCreate,
  WorkflowCreate,
  KnowledgeBase,
  KnowledgeBaseCreate,
  MCPServer
} from '@/types/api';

interface ApiContextType {
  // Agents
  agents: Agent[];
  agentsLoading: boolean;
  agentsError: string | null;
  createAgent: (agent: AgentCreate) => Promise<Agent | null>;
  updateAgent: (id: number, agent: AgentCreate) => Promise<Agent | null>;
  deleteAgent: (id: number) => Promise<boolean>;
  refetchAgents: () => void;

  // Tools
  tools: Tool[];
  toolsLoading: boolean;
  toolsError: string | null;
  createTool: (tool: ToolCreate) => Promise<Tool | null>;
  updateTool: (id: number, tool: ToolCreate) => Promise<Tool | null>;
  deleteTool: (id: number) => Promise<boolean>;
  refetchTools: () => void;

  // Workflows
  workflows: WorkflowType[];
  workflowsLoading: boolean;
  workflowsError: string | null;
  createWorkflow: (workflow: WorkflowCreate) => Promise<WorkflowType | null>;
  updateWorkflow: (id: number, workflow: WorkflowCreate) => Promise<WorkflowType | null>;
  deleteWorkflow: (id: number) => Promise<boolean>;
  refetchWorkflows: () => void;

  // Knowledge Bases
  knowledgeBases: KnowledgeBase[];
  knowledgeBasesLoading: boolean;
  knowledgeBasesError: string | null;
  createKnowledgeBase: (kb: KnowledgeBaseCreate) => Promise<KnowledgeBase | null>;
  updateKnowledgeBase: (id: number, kb: Partial<KnowledgeBaseCreate>) => Promise<KnowledgeBase | null>;
  deleteKnowledgeBase: (id: number) => Promise<boolean>;
  refetchKnowledgeBases: () => void;

  // MCP Servers
  mcpServers: MCPServer[];
  mcpServersLoading: boolean;
  mcpServersError: string | null;
  createMCPServer: (server: { name: string; url: string }) => Promise<MCPServer | null>;
  deleteMCPServer: (id: number) => Promise<boolean>;
  refetchMCPServers: () => void;
}

const ApiContext = createContext<ApiContextType | undefined>(undefined);

export function ApiProvider({ children }: { children: React.ReactNode }) {
  // Use the specialized hooks with corrected names
  const agentsApi = useAgentsHook();
  const toolsApi = useToolsHook();
  const workflowsApi = useWorkflowsHook();
  const knowledgeBasesApi = useKnowledgeBasesHook();
  const mcpServersApi = useMCPServersHook();

  // Combine all API data into a single context value
  const value: ApiContextType = {
    // Agents
    agents: agentsApi.agents,
    agentsLoading: agentsApi.loading,
    agentsError: agentsApi.error,
    createAgent: agentsApi.createAgent,
    updateAgent: agentsApi.updateAgent,
    deleteAgent: agentsApi.deleteAgent,
    refetchAgents: agentsApi.refetch,

    // Tools
    tools: toolsApi.tools,
    toolsLoading: toolsApi.loading,
    toolsError: toolsApi.error,
    createTool: toolsApi.createTool,
    updateTool: toolsApi.updateTool,
    deleteTool: toolsApi.deleteTool,
    refetchTools: toolsApi.refetch,

    // Workflows
    workflows: workflowsApi.workflows,
    workflowsLoading: workflowsApi.loading,
    workflowsError: workflowsApi.error,
    createWorkflow: workflowsApi.createWorkflow,
    updateWorkflow: workflowsApi.updateWorkflow,
    deleteWorkflow: workflowsApi.deleteWorkflow,
    refetchWorkflows: workflowsApi.refetch,

    // Knowledge Bases
    knowledgeBases: knowledgeBasesApi.knowledgeBases,
    knowledgeBasesLoading: knowledgeBasesApi.loading,
    knowledgeBasesError: knowledgeBasesApi.error,
    createKnowledgeBase: knowledgeBasesApi.createKnowledgeBase,
    updateKnowledgeBase: knowledgeBasesApi.updateKnowledgeBase,
    deleteKnowledgeBase: knowledgeBasesApi.deleteKnowledgeBase,
    refetchKnowledgeBases: knowledgeBasesApi.refetch,

    // MCP Servers
    mcpServers: mcpServersApi.servers,
    mcpServersLoading: mcpServersApi.loading,
    mcpServersError: mcpServersApi.error,
    createMCPServer: mcpServersApi.createMCPServer,
    deleteMCPServer: mcpServersApi.deleteMCPServer,
    refetchMCPServers: mcpServersApi.refetch,
  };

  return (
      <ApiContext.Provider value={value}>
        {children}
      </ApiContext.Provider>
  );
}

export function useApiContext() {
  const context = useContext(ApiContext);
  if (!context) {
    throw new Error('useApiContext must be used within an ApiProvider');
  }
  return context;
}

// Convenience hooks for backward compatibility
export function useAgents() {
  const { agents, agentsLoading, agentsError, createAgent, updateAgent, deleteAgent, refetchAgents } = useApiContext();
  return {
    agents,
    loading: agentsLoading,
    error: agentsError,
    createAgent,
    updateAgent,
    deleteAgent,
    refetch: refetchAgents,
  };
}

export function useTools() {
  const { tools, toolsLoading, toolsError, createTool, updateTool, deleteTool, refetchTools } = useApiContext();
  return {
    tools,
    loading: toolsLoading,
    error: toolsError,
    createTool,
    updateTool,
    deleteTool,
    refetch: refetchTools,
  };
}

export function useWorkflows() {
  const { workflows, workflowsLoading, workflowsError, createWorkflow, updateWorkflow, deleteWorkflow, refetchWorkflows } = useApiContext();
  return {
    workflows,
    loading: workflowsLoading,
    error: workflowsError,
    createWorkflow,
    updateWorkflow,
    deleteWorkflow,
    refetch: refetchWorkflows,
  };
}

export function useKnowledgeBases() {
  const {
    knowledgeBases,
    knowledgeBasesLoading,
    knowledgeBasesError,
    createKnowledgeBase,
    updateKnowledgeBase,
    deleteKnowledgeBase,
    refetchKnowledgeBases
  } = useApiContext();

  return {
    knowledgeBases,
    loading: knowledgeBasesLoading,
    error: knowledgeBasesError,
    createKnowledgeBase,
    updateKnowledgeBase,
    deleteKnowledgeBase,
    refetch: refetchKnowledgeBases,
  };
}

export function useKnowledgeBase(id: number | string) {
  return useKbHook(id);
}

export function useKnowledgeBaseDocuments(id: number | string) {
  return useKbDocumentsHook(id);
}

export function useMCPServers() {
  const {
    mcpServers,
    mcpServersLoading,
    mcpServersError,
    createMCPServer,
    deleteMCPServer,
    refetchMCPServers
  } = useApiContext();

  return {
    servers: mcpServers,
    loading: mcpServersLoading,
    error: mcpServersError,
    createMCPServer,
    deleteMCPServer,
    refetch: refetchMCPServers,
  };
}

export function useAgentRun() {
  return useAgentRunHook();
}