"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useAgents, useTools, useWorkflows } from "@/contexts/ApiContext";
import { MODEL_FAMILIES, MODEL_NAMES, type ModelFamily } from "@/types/api";
import type { Tool, Workflow as WorkflowType } from "@/types/api";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Plus, X, Puzzle, Workflow, Database, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function CreateAgent() {
  const [name, setName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [modelFamily, setModelFamily] = useState<ModelFamily | "">("");
  const [modelName, setModelName] = useState("");
  const [status, setStatus] = useState(true);
  const [selectedToolIds, setSelectedToolIds] = useState<number[]>([]);
  const [attachedWorkflows, setAttachedWorkflows] = useState<WorkflowType[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const router = useRouter();
  const { toast } = useToast();
  const { createAgent } = useAgents();
  const { tools, loading: toolsLoading, error: toolsError } = useTools();
  const { workflows, loading: workflowsLoading, error: workflowsError } = useWorkflows();

  const handleToggleTool = (tool: Tool) => {
    const isSelected = selectedToolIds.includes(tool.id);
    if (isSelected) {
      setSelectedToolIds(selectedToolIds.filter(id => id !== tool.id));
    } else {
      setSelectedToolIds([...selectedToolIds, tool.id]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !prompt.trim() || !modelFamily || !modelName) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please fill in all required fields.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const agent = await createAgent({
        name: name.trim(),
        prompt: prompt.trim(),
        model_family: modelFamily,
        model_name: modelName,
        status: status,
        tool_ids: selectedToolIds,
      });

      if (agent) {
        toast({
          title: "Agent Created",
          description: `Agent "${agent.name}" has been created successfully.`,
        });
        router.push("/");
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Creation Failed",
        description: "Could not create the agent. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAttachWorkflow = (workflow: WorkflowType) => {
    if (!attachedWorkflows.find(w => w.id === workflow.id)) {
      setAttachedWorkflows([...attachedWorkflows, workflow]);
    }
  };

  const handleDetachWorkflow = (workflowId: number) => {
    setAttachedWorkflows(attachedWorkflows.filter(w => w.id !== workflowId));
  };

  const availableModels = modelFamily ? MODEL_NAMES[modelFamily] : [];

  return (
    <div className="mx-auto grid w-full max-w-6xl items-start gap-6 md:grid-cols-[1fr_300px]">
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Create New Agent</CardTitle>
            <CardDescription>
              Configure a new AI agent with specific model and prompt settings.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="flex items-center space-x-2">
              <Switch
                id="status"
                checked={status}
                onCheckedChange={setStatus}
              />
              <Label htmlFor="status">
                Enable Agent
              </Label>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="name">Agent Name</Label>
              <Input
                id="name"
                placeholder="Enter agent name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="model-family">Model Family</Label>
              <Select 
                value={modelFamily} 
                onValueChange={(value) => {
                  setModelFamily(value as ModelFamily);
                  setModelName(""); // Reset model name when family changes
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select model family" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(MODEL_FAMILIES).map((family) => (
                    <SelectItem key={family} value={family}>
                      {family.charAt(0).toUpperCase() + family.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="model-name">Model Name</Label>
              <Select 
                value={modelName} 
                onValueChange={setModelName}
                disabled={!modelFamily}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select model name" />
                </SelectTrigger>
                <SelectContent>
                  {availableModels.map((model) => (
                    <SelectItem key={model} value={model}>
                      {model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="prompt">Agent Prompt</Label>
              <Textarea
                id="prompt"
                placeholder="Enter the system prompt for your agent..."
                className="min-h-[150px]"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                required
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="flex-1"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Agent"
                )}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => router.back()}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      </div>
      
      {/* Right sidebar with Knowledge Bases, Tools and Workflows */}
      <div className="grid gap-6">
        {/* Knowledge Base Info Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database size={20} /> Knowledge Bases
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Alert>
              <Info className="h-4 w-4" />
              <AlertTitle>Available After Creation</AlertTitle>
              <AlertDescription>
                Knowledge bases can be linked to your agent after it's created. Go to the agent's edit page to connect knowledge bases for enhanced context and retrieval capabilities.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Puzzle size={20} /> Tools ({selectedToolIds.length} selected)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {/* Selected Tools as Tags */}
              {selectedToolIds.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Selected Tools</Label>
                  <div className="flex flex-wrap gap-2">
                    {selectedToolIds.map(toolId => {
                      const tool = tools.find(t => t.id === toolId);
                      if (!tool) return null;
                      return (
                        <Badge 
                          key={toolId} 
                          variant="secondary" 
                          className="flex items-center gap-1 pr-1"
                        >
                          {tool.name}
                          <button
                            type="button"
                            onClick={() => handleToggleTool(tool)}
                            className="ml-1 hover:bg-destructive/20 rounded-full p-0.5"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tool Selection Dropdown */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">Available Tools</Label>
                <Select onValueChange={(toolId) => {
                  const tool = tools.find(t => t.id === parseInt(toolId));
                  if (tool && !selectedToolIds.includes(tool.id)) {
                    handleToggleTool(tool);
                  }
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select tools to add" />
                  </SelectTrigger>
                  <SelectContent>
                    {toolsLoading ? (
                      <div className="p-2 text-sm text-muted-foreground">Loading tools...</div>
                    ) : toolsError ? (
                      <div className="p-2 text-sm text-destructive">Error loading tools</div>
                    ) : tools.filter(tool => !selectedToolIds.includes(tool.id)).length === 0 ? (
                      <div className="p-2 text-sm text-muted-foreground">
                        {tools.length === 0 ? "No tools available" : "No items to select"}
                      </div>
                    ) : (
                      tools.filter(tool => !selectedToolIds.includes(tool.id)).map(tool => (
                        <SelectItem key={tool.id} value={tool.id.toString()}>
                          <div className="flex flex-col">
                            <span className="font-medium">{tool.name}</span>
                            <span className="text-xs text-muted-foreground">{tool.description}</span>
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Workflow size={20} /> Workflows
            </CardTitle>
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
                  {workflows.length === 0 ? (
                    <div className="p-2 text-sm text-muted-foreground">No items to select</div>
                  ) : (
                    workflows.map(workflow => (
                      <SelectItem key={workflow.id} value={workflow.id.toString()}>
                        {workflow.name}
                      </SelectItem>
                    ))
                  )}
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
