"use client";

import {useEffect, useState} from "react";
import {useParams, useRouter} from "next/navigation";
import {Button} from "@/components/ui/button";
import {Badge} from "@/components/ui/badge";
import {Card, CardContent, CardHeader, CardTitle,} from "@/components/ui/card";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Textarea} from "@/components/ui/textarea";
import {Switch} from "@/components/ui/switch";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue,} from "@/components/ui/select";
import {Breadcrumb} from "@/components/ui/breadcrumb";
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import {AgentKnowledgeBaseManager} from "@/components/agent-knowledge-base-manager";
import {useAgents, useTools, useWorkflows} from "@/contexts/ApiContext";
import {Alert, AlertDescription, AlertTitle} from "@/components/ui/alert";
import {ChevronDown, Info, Loader2, Puzzle, Save, Search, Workflow, X} from "lucide-react";
import Link from "next/link";
import type {Agent, Tool, Workflow as WorkflowType} from "@/types/api";
import {MODEL_FAMILIES, MODEL_NAMES} from "@/types/api";

export default function EditAgent() {
  const params = useParams();
  const router = useRouter();
  const agentId = parseInt(params.id as string);
  const { agents, loading, error, updateAgent, refetch } = useAgents();
  const { tools, loading: toolsLoading, error: toolsError } = useTools();
  const { workflows, loading: workflowsLoading, error: workflowsError } = useWorkflows();

  const [agent, setAgent] = useState<Agent | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    prompt: '',
    model_family: '',
    model_name: '',
    status: true,
    tool_ids: [] as number[],
  });
  const [selectedToolIds, setSelectedToolIds] = useState<number[]>([]);
  const [attachedWorkflows, setAttachedWorkflows] = useState<WorkflowType[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [toolSearchQuery, setToolSearchQuery] = useState('');
  const [isToolDropdownOpen, setIsToolDropdownOpen] = useState(false);
  const [workflowSearchQuery, setWorkflowSearchQuery] = useState('');
  const [isWorkflowDropdownOpen, setIsWorkflowDropdownOpen] = useState(false);

  // Refetch agents when component loads to ensure we have latest data
  useEffect(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (agents && agentId) {
      const foundAgent = agents.find(a => a.id === agentId);
      if (foundAgent) {
        setAgent(foundAgent);
        setFormData({
          name: foundAgent.name,
          prompt: foundAgent.prompt,
          model_family: foundAgent.model_family,
          model_name: foundAgent.model_name,
          status: foundAgent.status,
          tool_ids: foundAgent.tools.map(t => t.id),
        });
        setSelectedToolIds(foundAgent.tools.map(t => t.id));
      }
    }
  }, [agents, agentId]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('[data-tool-dropdown]')) {
        setIsToolDropdownOpen(false);
      }
      if (!target.closest('[data-workflow-dropdown]')) {
        setIsWorkflowDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleTool = (tool: Tool) => {
    const isSelected = selectedToolIds.includes(tool.id);
    if (isSelected) {
      setSelectedToolIds(selectedToolIds.filter(id => id !== tool.id));
    } else {
      setSelectedToolIds([...selectedToolIds, tool.id]);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);

    try {
      const updateData = {
        ...formData,
        tool_ids: selectedToolIds,
      };
      const updatedAgent = await updateAgent(agentId, updateData);
      if (updatedAgent) {
        router.push("/agents");
      } else {
        setSaveError("Failed to update agent");
      }
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Failed to update agent");
    } finally {
      setSaving(false);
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

  if (loading || toolsLoading || workflowsLoading || !agent) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <TooltipProvider>
      <Breadcrumb
        items={[
          { label: "Agents", href: "/agents" },
          { label: agent.name }
        ]}
      />

      <div className="grid gap-6">
        <div>
          <h1 className="text-2xl font-bold">Edit Agent</h1>
          <p className="text-muted-foreground">
            Update the configuration for {agent.name}
          </p>
        </div>

        {/* Show error alerts */}
        {(error || toolsError || workflowsError) && (
          <Alert>
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              {error || toolsError || workflowsError}
            </AlertDescription>
          </Alert>
        )}

        <div className="mx-auto grid w-full max-w-6xl items-start gap-6 md:grid-cols-[1fr_300px]">
          <div className="grid gap-6">
            {saveError && (
              <Alert variant="destructive">
                <AlertTitle>Save Error</AlertTitle>
                <AlertDescription>{saveError}</AlertDescription>
              </Alert>
            )}

            <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Agent Configuration
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-4 w-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  <p>Configure the AI model and behavior settings for this agent</p>
                </TooltipContent>
              </Tooltip>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center space-x-2">
              <Switch
                id="status"
                checked={formData.status}
                onCheckedChange={(checked) => setFormData({ ...formData, status: checked })}
              />
              <Label htmlFor="status">
                Enable Agent
              </Label>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="name">Agent Name</Label>
              <Input
                id="name"
                placeholder="Enter agent name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="model_family">Model Family</Label>
              <Select
                value={formData.model_family}
                onValueChange={(value) => {
                  setFormData({
                    ...formData,
                    model_family: value as keyof typeof MODEL_FAMILIES,
                    model_name: MODEL_NAMES[value as keyof typeof MODEL_FAMILIES][0],
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select model family" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(MODEL_FAMILIES).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="model_name">Model</Label>
              <Select
                value={formData.model_name}
                onValueChange={(value) =>
                  setFormData({ ...formData, model_name: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  {MODEL_NAMES[formData.model_family as keyof typeof MODEL_NAMES]?.map((model) => (
                    <SelectItem key={model} value={model}>
                      {model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="prompt">System Prompt</Label>
              <Textarea
                id="prompt"
                placeholder="Enter the system prompt for this agent..."
                value={formData.prompt}
                onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
                rows={6}
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={handleSave} disabled={saving}>
                {saving ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Save Changes
              </Button>
              <Button variant="outline" asChild>
                <Link href={`/agents/${agentId}/playground`}>
                  Test Agent
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
          </div>

          {/* Right sidebar with Knowledge Bases, Tools and Workflows */}
          <div className="grid gap-6">
            {/* Knowledge Base Management */}
            {agent && (
              <AgentKnowledgeBaseManager
                agent={agent}
                onUpdate={refetch}
              />
            )}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Puzzle size={20} /> Tools
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {/* Connected Tools (Read-only) */}
                  <div className="space-y-2">
                    <Label className="text-sm font-medium flex items-center gap-2">
                      Connected Tools
                      <Tooltip>
                        <TooltipTrigger>
                          <Info className="h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>These tools are available to this agent for enhanced functionality and capabilities</p>
                        </TooltipContent>
                      </Tooltip>
                    </Label>
                    {agent && agent.tools && agent.tools.length > 0 ? (
                      <>
                        <div className="flex flex-wrap gap-2">
                          {agent.tools.map(tool => (
                            <Badge
                              key={tool.id}
                              variant="outline"
                              className="flex items-center gap-1"
                            >
                              {tool.name}
                            </Badge>
                          ))}
                        </div>
                      </>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        No tools currently connected to this agent
                      </p>
                    )}
                  </div>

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
                  {tools.filter(tool => !selectedToolIds.includes(tool.id)).length > 0 && (
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Add Tool</Label>
                      <div className="relative" data-tool-dropdown>
                        <div className="flex items-center border rounded-md bg-background hover:bg-accent/50 transition-colors">
                          <Search className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
                          <Input
                            placeholder="Search and select tool to add..."
                            value={toolSearchQuery}
                            onChange={(e) => {
                              setToolSearchQuery(e.target.value);
                              setIsToolDropdownOpen(true);
                            }}
                            onFocus={() => setIsToolDropdownOpen(true)}
                            className="pl-10 pr-10 border-0 bg-transparent focus:ring-0 focus:border-0"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            className="absolute right-1 h-8 w-8 p-0"
                            onClick={() => {
                              setIsToolDropdownOpen(!isToolDropdownOpen);
                              if (!isToolDropdownOpen && !toolSearchQuery) {
                                setToolSearchQuery('');
                              }
                            }}
                          >
                            <ChevronDown className={`h-4 w-4 transition-transform ${isToolDropdownOpen ? 'rotate-180' : ''}`} />
                          </Button>
                        </div>

                        {/* Dropdown Results */}
                        {isToolDropdownOpen && (
                          <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-60 overflow-y-auto bg-popover border rounded-md shadow-lg">
                            {(() => {
                              const availableTools = tools.filter(tool => !selectedToolIds.includes(tool.id));
                              const filteredTools = availableTools.filter(tool =>
                                tool.name.toLowerCase().includes(toolSearchQuery.toLowerCase()) ||
                                (tool.description && tool.description.toLowerCase().includes(toolSearchQuery.toLowerCase()))
                              );

                              return filteredTools.length > 0 ? (
                                <div className="p-1">
                                  {filteredTools.map(tool => (
                                    <div
                                      key={tool.id}
                                      className="flex items-center justify-between p-2 rounded-sm hover:bg-accent cursor-pointer transition-colors"
                                      onClick={() => {
                                        handleToggleTool(tool);
                                        setToolSearchQuery('');
                                        setIsToolDropdownOpen(false);
                                      }}
                                    >
                                      <div className="flex items-center gap-2 min-w-0 flex-1">
                                        <Puzzle className="h-3 w-3 text-blue-500 flex-shrink-0" />
                                        <div className="min-w-0 flex-1">
                                          <p className="font-medium text-sm truncate">{tool.name}</p>
                                          {tool.description && (
                                            <p className="text-xs text-muted-foreground truncate">
                                              {tool.description}
                                            </p>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="p-4 text-center text-muted-foreground text-sm">
                                  {toolSearchQuery ? 'No tools found' : 'No available tools'}
                                </div>
                              );
                            })()}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Workflow size={20} /> Workflows
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="h-4 w-4 text-muted-foreground" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Automated workflows that can be triggered by this agent (coming soon)</p>
                    </TooltipContent>
                  </Tooltip>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {/* Workflow Selection Dropdown */}
                  {workflows.filter(w => !attachedWorkflows.find(aw => aw.id === w.id)).length > 0 && (
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Add Workflow</Label>
                      <div className="relative" data-workflow-dropdown>
                        <div className="flex items-center border rounded-md bg-background hover:bg-accent/50 transition-colors">
                          <Search className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
                          <Input
                            placeholder="Search and select workflow to attach..."
                            value={workflowSearchQuery}
                            onChange={(e) => {
                              setWorkflowSearchQuery(e.target.value);
                              setIsWorkflowDropdownOpen(true);
                            }}
                            onFocus={() => setIsWorkflowDropdownOpen(true)}
                            className="pl-10 pr-10 border-0 bg-transparent focus:ring-0 focus:border-0"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            className="absolute right-1 h-8 w-8 p-0"
                            onClick={() => {
                              setIsWorkflowDropdownOpen(!isWorkflowDropdownOpen);
                              if (!isWorkflowDropdownOpen && !workflowSearchQuery) {
                                setWorkflowSearchQuery('');
                              }
                            }}
                          >
                            <ChevronDown className={`h-4 w-4 transition-transform ${isWorkflowDropdownOpen ? 'rotate-180' : ''}`} />
                          </Button>
                        </div>

                        {/* Dropdown Results */}
                        {isWorkflowDropdownOpen && (
                          <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-60 overflow-y-auto bg-popover border rounded-md shadow-lg">
                            {(() => {
                              const availableWorkflows = workflows.filter(w => !attachedWorkflows.find(aw => aw.id === w.id));
                              const filteredWorkflows = availableWorkflows.filter(workflow =>
                                workflow.name.toLowerCase().includes(workflowSearchQuery.toLowerCase()) ||
                                (workflow.description && workflow.description.toLowerCase().includes(workflowSearchQuery.toLowerCase()))
                              );

                              return filteredWorkflows.length > 0 ? (
                                <div className="p-1">
                                  {filteredWorkflows.map(workflow => (
                                    <div
                                      key={workflow.id}
                                      className="flex items-center justify-between p-2 rounded-sm hover:bg-accent cursor-pointer transition-colors"
                                      onClick={() => {
                                        handleAttachWorkflow(workflow);
                                        setWorkflowSearchQuery('');
                                        setIsWorkflowDropdownOpen(false);
                                      }}
                                    >
                                      <div className="flex items-center gap-2 min-w-0 flex-1">
                                        <Workflow className="h-3 w-3 text-blue-500 flex-shrink-0" />
                                        <div className="min-w-0 flex-1">
                                          <p className="font-medium text-sm truncate">{workflow.name}</p>
                                          {workflow.description && (
                                            <p className="text-xs text-muted-foreground truncate">
                                              {workflow.description}
                                            </p>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <div className="p-4 text-center text-muted-foreground text-sm">
                                  {workflowSearchQuery ? 'No workflows found' : 'No available workflows'}
                                </div>
                              );
                            })()}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Attached Workflows */}
                  {attachedWorkflows.length > 0 && (
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">
                        Attached Workflows ({attachedWorkflows.length})
                      </Label>
                      <ul className="space-y-2 text-sm mt-2">
                        {attachedWorkflows.map((workflow, index) => (
                          <li key={index} className="flex items-center justify-between p-2 rounded-md bg-muted/50 group">
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                              <Workflow className="h-3 w-3 text-blue-500 flex-shrink-0" />
                              <div className="min-w-0 flex-1">
                                <span className="font-medium text-foreground block truncate">{workflow.name}</span>
                                {workflow.description && (
                                  <span className="text-muted-foreground text-xs block truncate">{workflow.description}</span>
                                )}
                              </div>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDetachWorkflow(workflow.id)}
                              className="h-4 w-4 p-0 opacity-0 group-hover:opacity-100 transition-opacity ml-1"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
