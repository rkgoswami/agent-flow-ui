"use client";

import {Button} from "@/components/ui/button";
import {Card, CardContent, CardDescription, CardHeader, CardTitle,} from "@/components/ui/card";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {Label} from "@/components/ui/label";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Textarea} from "@/components/ui/textarea";
import {useToast} from "@/hooks/use-toast";
import {Lightbulb, Loader2, MessageCircle, Puzzle, Send, Trash2, Wand2, Workflow,} from "lucide-react";
import React, {useEffect, useState, useTransition} from "react";
import {Alert, AlertDescription, AlertTitle} from "./ui/alert";
import {useAgentRun} from "@/hooks/useAgent";
import {useAgents, useTools, useWorkflows} from "@/contexts/ApiContext";
import type {Agent, Tool, Workflow as WorkflowType} from "@/types/api";

type Improvement = {
  improvedPrompt: string;
  explanation: string;
} | null;

type ChatMessage = {
  id: string;
  content: string;
  role: 'user' | 'agent';
  timestamp: Date;
};

interface AgentPlaygroundProps {
  preselectedAgentId?: number;
}

export default function AgentPlayground({ preselectedAgentId }: AgentPlaygroundProps) {
  const [prompt, setPrompt] = useState(
    "You are a helpful assistant. The user is asking for travel recommendations. Your goal is to provide a detailed itinerary for a 3-day trip to Paris, including places to visit, food to try, and transportation tips."
  );
  const [descriptionForSuggestion, setDescriptionForSuggestion] = useState("");
  const [improvement, setImprovement] = useState<Improvement>(null);
  const [attachedTools, setAttachedTools] = useState<Tool[]>([]);
  const [attachedWorkflows, setAttachedWorkflows] = useState<WorkflowType[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [currentMessage, setCurrentMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  const [isSuggesting, startSuggestingTransition] = useTransition();
  const [isImproving, startImprovingTransition] = useTransition();

  const { toast } = useToast();

  // Use API hooks
  const { agents, loading: agentsLoading, error: agentsError } = useAgents();
  const { tools, loading: toolsLoading, error: toolsError } = useTools();
  const { workflows, loading: workflowsLoading, error: workflowsError } = useWorkflows();
  const { result: runResult, loading: runLoading, error: runError, runAgent, reset: resetRun } = useAgentRun();

  // Auto-select agent if preselectedAgentId is provided
  useEffect(() => {
    if (preselectedAgentId && agents.length > 0 && !selectedAgent) {
      const agent = agents.find(a => a.id === preselectedAgentId);
      if (agent) {
        setSelectedAgent(agent);
      }
    }
  }, [preselectedAgentId, agents, selectedAgent]);

  const handleSuggestPrompt = async () => {
    if (!descriptionForSuggestion) return;
    startSuggestingTransition(async () => {
      try {
        const response = await fetch('/api/prompt-suggestion', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ description: descriptionForSuggestion }),
        });
        if (!response.ok) throw new Error('Failed to suggest prompt');
        const result = await response.json();
        setPrompt(result.promptSuggestion);
        toast({
          title: "Prompt Suggested",
          description: "A new prompt has been generated based on your description.",
        });
      } catch (error) {
        console.error("Failed to suggest prompt:", error);
        toast({
          variant: "destructive",
          title: "Suggestion Failed",
          description: "Could not generate a prompt suggestion. Please try again.",
        });
      }
    });
  };

  const handleImprovePrompt = async () => {
    if (!prompt) return;
    startImprovingTransition(async () => {
      try {
        const response = await fetch('/api/prompt-improvement', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt }),
        });
        if (!response.ok) throw new Error('Failed to improve prompt');
        const result = await response.json();
        setImprovement(result);
      } catch (error) {
        console.error("Failed to improve prompt:", error);
        toast({
          variant: "destructive",
          title: "Improvement Failed",
          description: "Could not improve the prompt. Please try again.",
        });
      }
    });
  };

  const handleAttachTool = (tool: Tool) => {
    if (!attachedTools.find(t => t.id === tool.id)) {
        setAttachedTools([...attachedTools, tool]);
    }
  }

  const handleAttachWorkflow = (workflow: WorkflowType) => {
    if (!attachedWorkflows.find(w => w.id === workflow.id)) {
        setAttachedWorkflows([...attachedWorkflows, workflow]);
    }
  }

  const handleRunAgent = async () => {
    if (!selectedAgent || !currentMessage.trim()) {
      toast({
        variant: "destructive",
        title: "Missing Requirements",
        description: "Please select an agent and provide input text.",
      });
      return;
    }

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
      const result = await runAgent(selectedAgent.id, {
        input: messageToSend
      });

      if (result) {
        // Add agent response to chat history
        const agentMessage: ChatMessage = {
          id: `agent-${Date.now()}`,
          content: result.result,
          role: 'agent',
          timestamp: new Date()
        };

        setChatHistory(prev => [...prev, agentMessage]);

        toast({
          title: "Agent Response Received",
          description: "The agent has responded to your message.",
        });
      }
    } catch (error) {
      console.error("Failed to run agent:", error);
      toast({
        variant: "destructive",
        title: "Agent Run Failed",
        description: "Could not run the agent. Please try again.",
      });
    }
  };

  const clearChatHistory = () => {
    setChatHistory([]);
    toast({
      title: "Chat Cleared",
      description: "Chat history has been cleared.",
    });
  };

  return (
    <div className="mx-auto grid w-full max-w-6xl items-start gap-6 md:grid-cols-[1fr_300px]">
        <div className="grid gap-6">
        {/* Show error alerts */}
        {(agentsError || toolsError || workflowsError || runError) && (
          <Alert>
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              {agentsError || toolsError || workflowsError || runError}
            </AlertDescription>
          </Alert>
        )}

        <Card>
            <CardHeader>
            <CardTitle>Prompt Engineering</CardTitle>
            <CardDescription>
                Define and refine the core prompt for your agent.
            </CardDescription>
            </CardHeader>
            <CardContent>
            <div className="grid gap-4">
                <Label htmlFor="agent-select">Select Agent</Label>
                <Select onValueChange={(agentId) => {
                    const agent = agents.find(a => a.id === parseInt(agentId));
                    setSelectedAgent(agent || null);
                }}>
                    <SelectTrigger>
                        <SelectValue placeholder={agentsLoading ? "Loading agents..." : "Choose an agent"} />
                    </SelectTrigger>
                    <SelectContent>
                        {agents.map(agent => (
                            <SelectItem key={agent.id} value={agent.id.toString()}>
                                {agent.name} ({agent.model_family}/{agent.model_name})
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Label htmlFor="prompt">Agent Prompt</Label>
                <Textarea
                id="prompt"
                placeholder="Enter your agent's prompt here..."
                className="min-h-[200px] font-mono text-sm"
                value={selectedAgent?.prompt || prompt}
                onChange={(e) => {
                    setPrompt(e.target.value);
                    if (improvement) setImprovement(null);
                }}
                disabled={!!selectedAgent}
                />

                <div className="flex items-center justify-between mb-4">
                  <Label htmlFor="execution-input">Chat with Agent</Label>
                  {chatHistory.length > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearChatHistory}
                      className="h-8"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Clear
                    </Button>
                  )}
                </div>
                <Card className="h-96 flex flex-col">
                  <CardContent className="flex-1 p-4 overflow-y-auto">
                    {chatHistory.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-center text-muted-foreground">
                        <div>
                          <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p>Start a conversation with your agent</p>
                          <p className="text-sm">Type a message below to begin</p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {chatHistory.map((message) => (
                          <div
                            key={message.id}
                            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[80%] rounded-lg px-4 py-2 ${
                                message.role === 'user'
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-muted'
                              }`}
                            >
                              <p className="text-sm">{message.content}</p>
                              <p className="text-xs opacity-70 mt-1">
                                {message.timestamp.toLocaleTimeString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <div className="flex gap-2 mt-4">
                  <Textarea
                    id="execution-input"
                    placeholder="Type your message here..."
                    className="flex-1 min-h-[60px] resize-none"
                    value={currentMessage}
                    onChange={(e) => setCurrentMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleRunAgent();
                      }
                    }}
                  />
                  <Button
                    onClick={handleRunAgent}
                    disabled={runLoading || !selectedAgent || !currentMessage.trim()}
                    className="self-end"
                  >
                    {runLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                <div className="flex flex-wrap gap-2">
                <Button variant="outline" onClick={handleImprovePrompt} disabled={isImproving}>
                    {isImproving ? (
                    <Loader2 className="mr-2 animate-spin" />
                    ) : (
                    <Wand2 className="mr-2" />
                    )}
                    Improve Prompt
                </Button>
                <Dialog>
                    <DialogTrigger asChild>
                    <Button variant="outline">
                        <Lightbulb className="mr-2" />
                        Suggest Prompt
                    </Button>
                    </DialogTrigger>
                    <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Suggest a New Prompt</DialogTitle>
                        <DialogDescription>
                        Describe what you want your agent to do, and we'll suggest a starting prompt for you.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <Label htmlFor="description">Agent Description</Label>
                        <Textarea
                        id="description"
                        placeholder="e.g., 'An agent that helps users find the best local restaurants.'"
                        value={descriptionForSuggestion}
                        onChange={(e) => setDescriptionForSuggestion(e.target.value)}
                        />
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                        <Button
                            type="submit"
                            onClick={handleSuggestPrompt}
                            disabled={isSuggesting}
                        >
                            {isSuggesting && (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            )}
                            Generate Suggestion
                        </Button>
                        </DialogClose>
                    </DialogFooter>
                    </DialogContent>
                </Dialog>
                </div>
                {improvement && (
                <Alert variant="default" className="mt-4 border-green-500/50 bg-green-50/50">
                    <Wand2 className="h-4 w-4 text-green-700" />
                    <AlertTitle className="text-green-800">Prompt Improved!</AlertTitle>
                    <AlertDescription className="text-green-700">
                    <p className="font-semibold mb-2">Here is the suggested improvement:</p>
                    <p className="p-2 bg-white rounded-md font-mono text-sm text-foreground mb-2">{improvement.improvedPrompt}</p>
                    <p className="font-semibold mb-1">Explanation:</p>
                    <p>{improvement.explanation}</p>
                    <div className="mt-4 flex gap-2">
                        <Button size="sm" onClick={() => {
                        setPrompt(improvement.improvedPrompt);
                        setImprovement(null);
                        }}>
                        Use this prompt
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setImprovement(null)}>
                        Dismiss
                        </Button>
                    </div>
                    </AlertDescription>
                </Alert>
                )}
            </div>
            </CardContent>
        </Card>
        </div>
        <div className="grid gap-6">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Puzzle size={20}/> Tools</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid gap-4">
                    <Select onValueChange={(toolId) => {
                        const tool = tools.find(t => t.id === parseInt(toolId));
                        if (tool) handleAttachTool(tool);
                    }}>
                        <SelectTrigger>
                            <SelectValue placeholder="Attach a tool" />
                        </SelectTrigger>
                        <SelectContent>
                            {tools.map(tool => (
                                <SelectItem key={tool.id} value={tool.id.toString()}>
                                    {tool.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <ul className="space-y-2 text-sm">
                        {attachedTools.map((tool, index) => (
                        <li key={index} className="flex flex-col p-2 rounded-md bg-muted/50">
                            <span className="font-medium text-foreground">{tool.name}</span>
                            <span className="text-muted-foreground">{tool.description}</span>
                        </li>
                        ))}
                    </ul>
                </div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Workflow size={20}/> Workflows</CardTitle>
            </CardHeader>
            <CardContent>
            <div className="grid gap-4">
                    <Select onValueChange={(workflowId) => {
                        const workflow = workflows.find(w => w.id === parseInt(workflowId));
                        if (workflow) handleAttachWorkflow(workflow);
                    }}>
                        <SelectTrigger>
                            <SelectValue placeholder="Attach a workflow" />
                        </SelectTrigger>
                        <SelectContent>
                            {workflows.map(workflow => (
                                <SelectItem key={workflow.id} value={workflow.id.toString()}>
                                    {workflow.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <ul className="space-y-2 text-sm">
                        {attachedWorkflows.map((workflow, index) => (
                        <li key={index} className="flex flex-col p-2 rounded-md bg-muted/50">
                            <span className="font-medium text-foreground">{workflow.name}</span>
                            <span className="text-muted-foreground">{workflow.description}</span>
                        </li>
                        ))}
                    </ul>
                </div>
            </CardContent>
        </Card>
        </div>
    </div>
  );
}
