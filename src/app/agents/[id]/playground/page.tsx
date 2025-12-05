"use client";

import React, {useEffect, useState} from "react";
import {useParams} from "next/navigation";
import {Button} from "@/components/ui/button";
import {Card, CardContent, CardHeader, CardTitle,} from "@/components/ui/card";
import {Label} from "@/components/ui/label";
import {Textarea} from "@/components/ui/textarea";
import {Badge} from "@/components/ui/badge";
import {TooltipProvider} from "@/components/ui/tooltip";
import {useAgentChat} from "@/hooks/useAgentChat";
import {useAgents, useTools, useWorkflows} from "@/contexts/ApiContext";
import {Alert, AlertDescription, AlertTitle} from "@/components/ui/alert";
import SessionSelector from "@/components/session-selector";
import {Database, Edit, Loader2, Plus, Puzzle, Send, Workflow} from "lucide-react";
import Link from "next/link";
import type {Agent, KnowledgeBase} from "@/types/api";

type ChatMessage = {
  id: string;
  content: string;
  role: 'user' | 'agent';
  timestamp: Date;
};

export default function AgentPlayground() {
  const params = useParams();
  const agentId = parseInt(params.id as string);
  const { agents, loading: agentsLoading, error: agentsError, refetch } = useAgents();
  const {
    result,
    loading: chatLoading,
    error: chatError,
    currentSessionId,
    isSessionLoaded,
    chatWithAgent,
    getChatHistory,
    clearChatHistory: clearServerHistory,
    createSession,
    switchSession,
    removeSession,
    renameCurrentSession,
    sessions
  } = useAgentChat(agentId);
  const { tools, loading: toolsLoading, error: toolsError } = useTools();
  const { workflows, loading: workflowsLoading, error: workflowsError } = useWorkflows();

  const [agent, setAgent] = useState<Agent | null>(null);
  const [agentKnowledgeBases, setAgentKnowledgeBases] = useState<KnowledgeBase[]>([]);
  const [kbLoading, setKbLoading] = useState(false);
  const [currentMessage, setCurrentMessage] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  useEffect(() => {
    if (agents.length > 0) {
      const foundAgent = agents.find(a => a.id === agentId);
      if (foundAgent) {
        setAgent(foundAgent);
        // Load agent's knowledge bases
        loadAgentKnowledgeBases();
      }
    }
  }, [agents, agentId]);

  const loadAgentKnowledgeBases = async () => {
    try {
      setKbLoading(true);
      const response = await fetch(`/api/v1/agents/${agentId}/knowledge-bases`);
      if (response.ok) {
        const kbs = await response.json();
        setAgentKnowledgeBases(kbs);
      }
    } catch (error) {
      console.error('Error loading agent knowledge bases:', error);
    } finally {
      setKbLoading(false);
    }
  };

  // Load chat history when session is ready or changes
  useEffect(() => {
    if (agent && isSessionLoaded && currentSessionId) {
      loadChatHistory();
    }
  }, [agent, isSessionLoaded, currentSessionId]);

  const loadChatHistory = async () => {
    if (!agentId || !isSessionLoaded || !currentSessionId) return;

    try {
      const history = await getChatHistory();
      if (history) {
        const formattedHistory: ChatMessage[] = history.map((msg: any) => ({
          id: msg.id,
          content: msg.content,
          role: msg.role as 'user' | 'agent',
          timestamp: new Date(msg.timestamp)
        }));
        setChatHistory(formattedHistory);
      }
    } catch (error) {
      console.error("Failed to load chat history:", error);
    }
  };

  const handleRunAgent = async () => {
    if (!agent || !currentMessage.trim()) return;

    // Add user message to chat history
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      content: currentMessage,
      role: 'user',
      timestamp: new Date()
    };

    setChatHistory(prev => [...prev, userMessage]);
    const messageToSend = currentMessage;
    setCurrentMessage(""); // Clear input immediately

    try {
      const result = await chatWithAgent(messageToSend);

      if (result) {
        // Add agent response to chat history
        const agentMessage: ChatMessage = {
          id: `agent-${Date.now()}`,
          content: result.result,
          role: 'agent',
          timestamp: new Date()
        };

        setChatHistory(prev => [...prev, agentMessage]);
      }
    } catch (error) {
      console.error("Failed to chat with agent:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agent || !inputValue.trim()) return;

    setIsSubmitting(true);

    // Add user message to chat history
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      content: inputValue,
      role: 'user',
      timestamp: new Date()
    };

    setChatHistory(prev => [...prev, userMessage]);
    const messageToSend = inputValue;
    setInputValue(""); // Clear input immediately

    try {
      const result = await chatWithAgent(messageToSend);

      if (result) {
        // Add agent response to chat history
        const agentMessage: ChatMessage = {
          id: `agent-${Date.now()}`,
          content: result.result,
          role: 'agent',
          timestamp: new Date()
        };

        setChatHistory(prev => [...prev, agentMessage]);
      }
    } catch (error) {
      console.error("Failed to chat with agent:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearChatHistory = async () => {
    if (!agent) return;

    try {
      // Clear on server
      await clearServerHistory();
      // Clear local state
      setChatHistory([]);
    } catch (error) {
      console.error("Failed to clear chat history:", error);
      // Still clear local state even if server fails
      setChatHistory([]);
    }
  };

  if (agentsLoading || !isSessionLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">
            {agentsLoading ? 'Loading agent...' : 'Initializing session...'}
          </p>
        </div>
      </div>
    );
  }

  if (!agent) return <div>Agent not found</div>;

  return (
    <TooltipProvider>
      <div className="mb-1">
        <nav className="flex" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-3">
            <li className="inline-flex items-center">
              <a href="/agents" className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-blue-600">
                Agents
              </a>
            </li>
            <li>
              <div className="flex items-center">
                <svg className="rtl:rotate-180 w-3 h-3 text-gray-400 mx-1" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4"/>
                </svg>
                <span className="ms-1 text-sm font-medium text-gray-500 md:ms-2">{agent?.name}</span>
              </div>
            </li>
            <li>
              <div className="flex items-center">
                <svg className="rtl:rotate-180 w-3 h-3 text-gray-400 mx-1" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4"/>
                </svg>
                <span className="ms-1 text-sm font-medium text-gray-500 md:ms-2">Playground</span>
              </div>
            </li>
          </ol>
        </nav>
      </div>

      {/* Header Section */}
      <div className="flex items-center gap-2 mb-1">
        <div className="flex-1">
          <h1 className="text-2xl font-bold">Agent Playground</h1>
          <p className="text-muted-foreground text-sm">Test and interact with {agent?.name}</p>
        </div>
        <Button variant="outline" asChild>
          <Link href={`/agents/${agent?.id}`}>
            <Edit className="h-4 w-4 mr-2" />
            Edit Agent
          </Link>
        </Button>
      </div>

      <div className="flex gap-2 h-[calc(100vh-240px)]">
        {/* Left side - Chat Interface */}
        <Card className="flex-1 flex flex-col h-[inherit]">
            <CardContent className="flex-1 flex flex-col p-4 h-[inherit]">
              {/* Chat header with Session Selector and Clear button */}
              <div className="flex justify-between items-center mb-4 gap-2">
                <div className="flex-1">
                  <SessionSelector
                    currentSessionId={currentSessionId}
                    sessions={sessions}
                    onSwitchSession={(sessionId) => {
                      switchSession(sessionId);
                      setChatHistory([]); // Clear local history when switching
                    }}
                    onCreateSession={(sessionName) => {
                      createSession(sessionName);
                      setChatHistory([]); // Clear local history for new session
                    }}
                    onDeleteSession={(sessionId) => {
                      removeSession(sessionId);
                      if (sessionId === currentSessionId) {
                        setChatHistory([]); // Clear local history if current session deleted
                      }
                    }}
                    onRenameSession={renameCurrentSession}
                  />
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    createSession();
                    setChatHistory([]); // Clear local history for new session
                  }}
                  title="Create new session"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {/* Error display */}
              {chatError && (
                <Alert className="mb-4" variant="destructive">
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{chatError}</AlertDescription>
                </Alert>
              )}

              {/* Session info */}
              <div className="text-xs text-gray-500 mb-2">
                Session: {currentSessionId ? currentSessionId.slice(-8) : 'Loading...'}
              </div>

              {/* Chat Messages */}
              <div className="flex-1 border rounded-lg bg-gray-50 flex flex-col min-h-0 mb-4 max-h-[calc(100%-130px)]">
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {chatHistory.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-gray-500">
                      Start a conversation with {agent?.name}
                    </div>
                  ) : (
                    chatHistory.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg p-3 ${
                            message.role === 'user'
                              ? 'bg-blue-500 text-white'
                              : 'bg-white border shadow-sm'
                          }`}
                        >
                          <div className="text-sm">{message.content}</div>
                          <div className={`mt-1 ${
                            message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                          }`} style={{ fontSize: '10px' }}>
                            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Input Form */}
              <form onSubmit={handleSubmit} className="flex gap-2 items-center">
                <Textarea
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={`Send a message to ${agent?.name}...`}
                  className="flex-1 min-h-[60px]"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                />
                <Button
                  type="submit"
                  disabled={!inputValue.trim() || isSubmitting || chatLoading}
                  className="h-10 w-10 rounded-full p-0 flex items-center justify-center"
                >
                  {isSubmitting || chatLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

        {/* Right side - Agent Details */}
        <div className="w-72 space-y-4">
          {/* Agent Info */}
          <Card>
            <CardHeader>
              <CardTitle>Agent Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-xs font-medium">Name</label>
                <p className="text-sm text-gray-600">{agent?.name}</p>
              </div>
              <div>
                <Label className="text-xs font-medium">Model</Label>
                <div className="flex gap-2 mt-1">
                  <Badge variant="outline">{agent.model_family}</Badge>
                  <Badge variant="secondary">{agent.model_name}</Badge>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium">System Prompt</label>
                <div className="mt-1 p-2 bg-muted rounded text-xs">
                  {agent.prompt || "No system prompt configured"}
                </div>              </div>
            </CardContent>
          </Card>

          {/* Connected Knowledge Bases */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database size={20} />
                Knowledge Bases
              </CardTitle>
            </CardHeader>
            <CardContent>
              {kbLoading ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Loading knowledge bases...
                </div>
              ) : agentKnowledgeBases && agentKnowledgeBases.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {agentKnowledgeBases.map((kb: KnowledgeBase) => (
                    <div
                      key={kb.id}
                      className="flex items-center gap-1 bg-secondary/50 hover:bg-secondary/70 rounded-md px-2 py-1 group transition-colors"
                    >
                      <Database className="h-3 w-3 text-blue-500 flex-shrink-0" />
                      <span className="text-sm font-medium truncate max-w-[200px]" title={kb.name}>
                        {kb.name}
                      </span>
                      <div className="inline-flex items-center rounded-full border py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent hover:bg-primary/80 text-xs h-4 px-1 bg-blue-500 text-white">
                        {kb.document_count || 0}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No knowledge bases connected</p>
              )}
            </CardContent>
          </Card>

          {/* Connected Tools */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Puzzle size={20} />
                Connected Tools
              </CardTitle>
            </CardHeader>
            <CardContent>
              {agent?.tools && agent.tools.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {agent.tools.map((tool: any) => (
                    <Badge key={tool.id} variant="secondary" className="text-xs">
                      {tool.name}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No tools connected</p>
              )}
            </CardContent>
          </Card>

          {/* Available Workflows */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Workflow size={20} />
                Connected Workflows
              </CardTitle>
            </CardHeader>
            <CardContent>
              {workflows && workflows.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {workflows.map((workflow: any) => (
                    <Badge key={workflow.id} variant="secondary" className="text-xs">
                      {workflow.name}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No workflows available</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </TooltipProvider>
  );
}
