"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Save } from "lucide-react";
import React, { useState, useCallback, useEffect } from "react";
import ReactFlow, {
  Controls,
  Background,
  addEdge,
  useNodesState,
  useEdgesState,
  Node,
  Edge,
  Connection,
} from "reactflow";
import "reactflow/dist/style.css";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "./ui/textarea";
import {Tool} from "@/types/api";

const initialNodes: Node[] = [
  {
    id: "1",
    type: "input",
    data: { label: "Start" },
    position: { x: 250, y: 5 },
  },
];

let id = 2;
const getId = () => `${id++}`;

export default function AgentWorkflows({ workflowId }: { workflowId?: string }) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [availableTools, setAvailableTools] = useState<Tool[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const fetchTools = async () => {
      const res = await fetch("/api/v1/tools");
      const data = await res.json();
      setAvailableTools(data);
    };
    fetchTools().then();
  }, []);

  useEffect(() => {
    if (workflowId) {
      const fetchWorkflow = async () => {
        const res = await fetch(`/api/workflows/${workflowId}`);
        if (res.ok) {
          const data = await res.json();
          setName(data.name);
          setDescription(data.description);
          setNodes(data.nodes);
          setEdges(data.edges);
        } else {
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to load workflow.",
          });
        }
      };
      fetchWorkflow().then();
    }
  }, [workflowId, setNodes, setEdges, toast]);

  const onConnect = useCallback(
    (params: Edge | Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onAddNode = (tool: Tool) => {
    const newNode: Node = {
      id: getId(),
      data: { label: `${tool.name}` },
      position: {
        x: Math.random() * 400,
        y: Math.random() * 400,
      },
    };
    setNodes((nds) => nds.concat(newNode));
  };

  const onSaveWorkflow = async () => {
    const method = workflowId ? "PUT" : "POST";
    const url = workflowId ? `/api/workflows/${workflowId}` : "/api/workflows";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, nodes, edges }),
    });

    if (res.ok) {
      toast({
        title: "Workflow Saved",
        description: "The workflow has been successfully saved.",
      });
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save workflow.",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Workflow Editor</CardTitle>
        <CardDescription>
          Visually create and manage agent workflows by connecting tools.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 mb-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="name">Workflow Name</Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
                </div>
            </div>
            <div className="flex gap-2">
                <Select onValueChange={(toolName) => {
                    const tool = availableTools.find(t => t.name === toolName);
                    if (tool) onAddNode(tool);
                }}>
                    <SelectTrigger>
                        <SelectValue placeholder="Add Step" />
                    </SelectTrigger>
                    <SelectContent>
                        {availableTools.map(tool => (
                            <SelectItem key={tool.id} value={tool.name}>
                                {tool.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Button onClick={onSaveWorkflow}>
                    <Save className="mr-2 h-4 w-4" />
                    Save Workflow
                </Button>
            </div>
        </div>
        <div className="w-full h-[500px] bg-muted/50 rounded-md">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            fitView
          >
            <Background />
            <Controls />
          </ReactFlow>
        </div>
      </CardContent>
    </Card>
  );
}
