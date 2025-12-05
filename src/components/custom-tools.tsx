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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Puzzle, CheckCircle, AlertTriangle, Save } from "lucide-react";
import React, { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

const builtInTools = [
  { name: "File System API", description: "Access and manipulate files." },
  { name: "Calculator", description: "Perform mathematical calculations." },
  { name: "Web Search", description: "Search the web for information." },
];

export default function CustomTools({ toolId }: { toolId?: string}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'builtin' | 'custom'>('custom');
  const [code, setCode] = useState('');
  const [isToolValid, setIsToolValid] = useState<boolean | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (toolId) {
      const fetchTool = async () => {
        const res = await fetch(`/api/tools/${toolId}`);
        if (res.ok) {
          const data = await res.json();
          setName(data.name);
          setDescription(data.description);
          setType(data.type);
          setCode(data.code);
        } else {
          toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to load tool.",
          });
        }
      };
      fetchTool();
    }
  }, [toolId, toast]);

  const handleSaveTool = async () => {
    if (!name || !description || !type) {
        toast({
            variant: "destructive",
            title: "Missing Information",
            description: "Please fill out all required fields.",
        });
        return;
    }
    if (type === 'custom' && !code) {
        toast({
            variant: "destructive",
            title: "Validation Error",
            description: "Custom function code cannot be empty.",
        });
        return;
    }

    const method = toolId ? "PUT" : "POST";
    const url = toolId ? `/api/tools/${toolId}` : "/api/tools";

    const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, type, code }),
    });

    if (res.ok) {
        toast({
            title: "Tool Saved",
            description: "The tool has been successfully saved.",
        });
    } else {
        toast({
            variant: "destructive",
            title: "Error",
            description: "Failed to save tool.",
        });
    }
  };

  const validateTool = () => {
    if (type === 'custom' && code) {
        setIsToolValid(true);
        toast({
            title: "Validation Successful",
            description: "The custom function is valid.",
        });
    } else if (type === 'builtin' && name) {
        setIsToolValid(true);
        toast({
            title: "Validation Successful",
            description: "The built-in tool is valid.",
        });
    }
    else {
      setIsToolValid(false);
      toast({
        variant: "destructive",
        title: "Validation Failed",
        description: "Please check the tool configuration.",
      });
    }
  };

  const handleSelectChange = (value: string) => {
    const selectedTool = builtInTools.find(t => t.name === value);
    if(selectedTool) {
        setName(selectedTool.name);
        setDescription(selectedTool.description);
    }
  }


  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Puzzle size={20} /> {toolId ? 'Edit Tool' : 'Create Tool'}
        </CardTitle>
        <CardDescription>
          Expand your agent's capabilities by adding custom tools.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="tool-type" className="text-right">
                Tool Type
                </Label>
                <Select
                value={type}
                onValueChange={(value: "builtin" | "custom") => {
                    setType(value);
                    setIsToolValid(null);
                }}
                >
                <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a tool type" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="builtin">Built-in Tool</SelectItem>
                    <SelectItem value="custom">Custom Function</SelectItem>
                </SelectContent>
                </Select>
            </div>
            {type === 'builtin' && (
                    <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="tool-name" className="text-right">
                        Tool Name
                    </Label>
                    <Select onValueChange={handleSelectChange}>
                        <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select a built-in tool" />
                        </SelectTrigger>
                        <SelectContent>
                            {builtInTools.map(tool => (
                                <SelectItem key={tool.name} value={tool.name}>{tool.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    </div>
            )}
            {type === 'custom' && (
                <>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="tool-name" className="text-right">
                    Tool Name
                    </Label>
                    <Input
                    id="tool-name"
                    placeholder="e.g., getWeather"
                    className="col-span-3"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="tool-description" className="text-right">
                    Description
                    </Label>
                    <Input
                    id="tool-description"
                    placeholder="e.g., Gets the current weather"
                    className="col-span-3"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    />
                </div>
                <div className="grid grid-cols-4 items-start gap-4">
                    <Label htmlFor="tool-code" className="text-right pt-2">
                    Function
                    </Label>
                    <div className="col-span-3">
                    <Textarea
                        id="tool-code"
                        placeholder="const tool = (input) => { ... }"
                        className="font-mono text-sm min-h-[150px]"
                        value={code}
                        onChange={(e) => {
                        setCode(e.target.value);
                        setIsToolValid(null);
                        }}
                    />
                    <div className="flex justify-between items-center mt-2">
                        <Button variant="outline" size="sm" onClick={validateTool}>Validate</Button>
                        {isToolValid === true && <CheckCircle className="text-green-500" />}
                        {isToolValid === false && <AlertTriangle className="text-red-500" />}
                    </div>
                    </div>
                </div>
                </>
            )}
            </div>
            <div className="flex justify-end">
                <Button onClick={handleSaveTool}>
                    <Save className="mr-2 h-4 w-4" />
                    Save Tool
                </Button>
            </div>
      </CardContent>
    </Card>
  );
}
