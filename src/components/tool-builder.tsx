"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Loader2, Plus, X, Play, CheckCircle, AlertCircle } from 'lucide-react';
import { apiClient } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import type { ToolParameter, ToolCreate, ToolExecuteRequest, Tool } from '@/types/api';

interface ToolBuilderProps {
  toolId?: string; // For editing existing tools
  onSave?: (tool: any) => void;
  onCancel?: () => void;
}

export function ToolBuilder({ toolId, onSave, onCancel }: ToolBuilderProps) {
  const [toolName, setToolName] = useState('');
  const [description, setDescription] = useState('');
  const [parameters, setParameters] = useState<ToolParameter[]>([]);
  const [code, setCode] = useState('');
  const [returnType, setReturnType] = useState('str');
  const [isLoading, setIsLoading] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [validationResult, setValidationResult] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);
  const [testResult, setTestResult] = useState<any>(null);
  const [testParams, setTestParams] = useState<Record<string, string>>({});
  const { toast } = useToast();

  // Load existing tool data if toolId is provided (edit mode)
  useEffect(() => {
    if (toolId) {
      loadTool();
    }
  }, [toolId]);

  const loadTool = async () => {
    if (!toolId) return;
    
    setIsLoading(true);
    try {
      const tool: Tool = await apiClient.getTool(parseInt(toolId));
      
      setToolName(tool.name);
      setDescription(tool.description || '');
      setReturnType(tool.return_type || 'str');
      
      // Handle parameters if they exist
      if (tool.parameters && typeof tool.parameters === 'object' && 'parameters' in tool.parameters) {
        setParameters(tool.parameters.parameters as ToolParameter[]);
      }
      
      // Handle code if it's a custom tool
      if (tool.is_custom && 'code' in tool) {
        setCode((tool as any).code || '');
      }
    } catch (error) {
      console.error('Failed to load tool:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load tool data.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const addParameter = () => {
    setParameters([...parameters, {
      name: '',
      type: 'str',
      description: '',
      required: true
    }]);
  };

  const removeParameter = (index: number) => {
    setParameters(parameters.filter((_, i) => i !== index));
  };

  const updateParameter = (index: number, field: keyof ToolParameter, value: any) => {
    const newParams = [...parameters];
    newParams[index] = { ...newParams[index], [field]: value };
    setParameters(newParams);
  };

  const validateCode = async () => {
    if (!code.trim()) {
      setValidationResult({ valid: false, message: 'Code is required' });
      return;
    }

    setIsValidating(true);
    try {
      const response = await apiClient.validateTool({ code });
      setValidationResult(response);
    } catch (error) {
      setValidationResult({ 
        valid: false, 
        message: error instanceof Error ? error.message : 'Validation failed' 
      });
    } finally {
      setIsValidating(false);
    }
  };

  const testTool = async () => {
    if (!code.trim()) {
      setTestResult({ success: false, error: 'Code is required' });
      return;
    }

    // First save as draft to test
    setIsTesting(true);
    try {
      // Create temporary tool for testing
      const toolData: ToolCreate = {
        name: toolName || 'test_tool',
        description: description || 'Test tool',
        code,
        parameters: { parameters },
        return_type: returnType,
        is_custom: true
      };

      const tempTool = await apiClient.createTool(toolData);
      
      // Prepare test parameters
      const testParameters: Record<string, any> = {};
      parameters.forEach(param => {
        const value = testParams[param.name] || '';
        switch (param.type) {
          case 'int':
            testParameters[param.name] = parseInt(value) || 0;
            break;
          case 'float':
            testParameters[param.name] = parseFloat(value) || 0.0;
            break;
          case 'bool':
            testParameters[param.name] = value.toLowerCase() === 'true';
            break;
          default:
            testParameters[param.name] = value;
        }
      });

      // Execute the tool
      const executeRequest: ToolExecuteRequest = { parameters: testParameters };
      const result = await apiClient.executeTool(tempTool.id, executeRequest);
      setTestResult(result);

      // Clean up temporary tool
      await apiClient.deleteTool(tempTool.id);
      
    } catch (error) {
      setTestResult({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Test failed' 
      });
    } finally {
      setIsTesting(false);
    }
  };

  const saveTool = async () => {
    if (!toolName.trim()) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Tool name is required.",
      });
      return;
    }

    if (!code.trim()) {
      toast({
        variant: "destructive",
        title: "Validation Error", 
        description: "Code is required.",
      });
      return;
    }

    setIsSaving(true);
    try {
      const toolData: ToolCreate = {
        name: toolName,
        description,
        code,
        parameters: { parameters },
        return_type: returnType,
        is_custom: true
      };

      let savedTool;
      if (toolId) {
        // Update existing tool
        savedTool = await apiClient.updateTool(parseInt(toolId), toolData);
        toast({
          title: "Success",
          description: "Tool updated successfully!",
        });
      } else {
        // Create new tool
        savedTool = await apiClient.createTool(toolData);
        toast({
          title: "Success", 
          description: "Tool created successfully!",
        });
      }
      
      onSave?.(savedTool);
    } catch (error) {
      console.error('Save error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : 'Failed to save tool',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const codeTemplate = `# Tool implementation
# Access parameters using their names directly
# Return the result by setting 'result' variable or using return statement

# Example:
# result = f"Hello {parameters[0]?.name || 'world'}!"

# Your code here:
result = "Tool executed successfully"`;

  return (
    <div className="space-y-6">
      {isLoading ? (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-center space-x-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading tool...</span>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader>
              <CardTitle>{toolId ? 'Edit Tool' : 'Create Custom Tool'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="tool-name">Tool Name *</Label>
                  <Input 
                    id="tool-name"
                    value={toolName}
                    onChange={(e) => setToolName(e.target.value)}
                    placeholder="my_custom_tool"
                  />
                </div>
                <div>
                  <Label htmlFor="return-type">Return Type</Label>
                  <Select value={returnType} onValueChange={setReturnType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="str">String</SelectItem>
                      <SelectItem value="int">Integer</SelectItem>
                      <SelectItem value="float">Float</SelectItem>
                  <SelectItem value="bool">Boolean</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea 
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What does this tool do?"
              rows={2}
            />
          </div>
          
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Parameters</Label>
              <Button variant="outline" size="sm" onClick={addParameter}>
                <Plus className="h-4 w-4 mr-2" />
                Add Parameter
              </Button>
            </div>
            
            {parameters.length === 0 ? (
              <p className="text-sm text-muted-foreground">No parameters defined</p>
            ) : (
              <div className="space-y-2">
                {parameters.map((param, index) => (
                  <div key={index} className="grid grid-cols-12 gap-2 p-2 border rounded">
                    <div className="col-span-3">
                      <Input 
                        placeholder="Parameter name"
                        value={param.name}
                        onChange={(e) => updateParameter(index, 'name', e.target.value)}
                      />
                    </div>
                    <div className="col-span-2">
                      <Select 
                        value={param.type}
                        onValueChange={(value) => updateParameter(index, 'type', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="str">String</SelectItem>
                          <SelectItem value="int">Integer</SelectItem>
                          <SelectItem value="float">Float</SelectItem>
                          <SelectItem value="bool">Boolean</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-5">
                      <Input 
                        placeholder="Description"
                        value={param.description}
                        onChange={(e) => updateParameter(index, 'description', e.target.value)}
                      />
                    </div>
                    <div className="col-span-1 flex items-center">
                      <Switch
                        checked={param.required}
                        onCheckedChange={(checked) => updateParameter(index, 'required', checked)}
                      />
                    </div>
                    <div className="col-span-1">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => removeParameter(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div>
            <Label htmlFor="code">Python Code *</Label>
            <Textarea 
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={codeTemplate}
              rows={12}
              className="font-mono text-sm"
            />
          </div>

          {validationResult && (
            <Alert variant={validationResult.valid ? "default" : "destructive"}>
              <div className="flex items-center gap-2">
                {validationResult.valid ? (
                  <CheckCircle className="h-4 w-4" />
                ) : (
                  <AlertCircle className="h-4 w-4" />
                )}
                <AlertDescription>{validationResult.message}</AlertDescription>
              </div>
            </Alert>
          )}

          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={validateCode}
              disabled={isValidating}
            >
              {isValidating ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle className="h-4 w-4 mr-2" />
              )}
              Validate Code
            </Button>
            
            <Button 
              variant="outline" 
              onClick={testTool}
              disabled={isTesting || !code.trim()}
            >
              {isTesting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Play className="h-4 w-4 mr-2" />
              )}
              Test Tool
            </Button>
            
            <Button onClick={saveTool} disabled={isSaving}>
              {isSaving ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : null}
              Save Tool
            </Button>
            
            {onCancel && (
              <Button variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Test Parameters Panel */}
      {parameters.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Play className="h-5 w-5 text-accent" />
              Test Parameters
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Provide test values for your tool parameters to verify functionality
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {parameters.map((param, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Label className="font-medium">{param.name}</Label>
                    {param.required && (
                      <Badge variant="destructive" className="text-xs px-1.5 py-0.5">
                        Required
                      </Badge>
                    )}
                    <Badge variant="outline" className="text-xs">
                      {param.type}
                    </Badge>
                  </div>
                </div>
                
                {param.description && (
                  <p className="text-xs text-muted-foreground mb-2">
                    {param.description}
                  </p>
                )}
                
                <div className="relative">
                  {param.type === 'bool' ? (
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={testParams[param.name] === 'true'}
                        onCheckedChange={(checked) => setTestParams({
                          ...testParams,
                          [param.name]: checked.toString()
                        })}
                      />
                      <Label className="text-sm">
                        {testParams[param.name] === 'true' ? 'True' : 'False'}
                      </Label>
                    </div>
                  ) : param.type === 'int' || param.type === 'float' ? (
                    <Input
                      type="number"
                      step={param.type === 'float' ? '0.01' : '1'}
                      placeholder={`Enter ${param.type} value for ${param.name}`}
                      value={testParams[param.name] || ''}
                      onChange={(e) => setTestParams({
                        ...testParams,
                        [param.name]: e.target.value
                      })}
                      className="font-mono"
                    />
                  ) : (
                    <Input
                      placeholder={`Enter ${param.type} value for ${param.name}`}
                      value={testParams[param.name] || ''}
                      onChange={(e) => setTestParams({
                        ...testParams,
                        [param.name]: e.target.value
                      })}
                      className={param.type === 'str' ? '' : 'font-mono'}
                    />
                  )}
                  
                  {param.required && !testParams[param.name] && (
                    <div className="absolute -bottom-5 left-0">
                      <p className="text-xs text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        This field is required
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            <div className="pt-4 border-t">
              <div className="flex gap-2 items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  {parameters.filter(p => p.required).length} required, {parameters.length - parameters.filter(p => p.required).length} optional
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setTestParams({})}
                  >
                    Clear All
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      const sampleParams: Record<string, string> = {};
                      parameters.forEach(param => {
                        switch(param.type) {
                          case 'int':
                            sampleParams[param.name] = '42';
                            break;
                          case 'float':
                            sampleParams[param.name] = '3.14';
                            break;
                          case 'bool':
                            sampleParams[param.name] = 'true';
                            break;
                          default:
                            sampleParams[param.name] = `sample_${param.name}`;
                        }
                      });
                      setTestParams(sampleParams);
                    }}
                  >
                    Fill Sample Data
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Test Result Panel */}
      {testResult && (
        <Card>
          <CardHeader>
            <CardTitle>Test Result</CardTitle>
          </CardHeader>
          <CardContent>
            <Alert variant={testResult.success ? "default" : "destructive"}>
              <AlertDescription>
                {testResult.success ? (
                  <div>
                    <strong>Success:</strong> {testResult.result}
                  </div>
                ) : (
                  <div>
                    <strong>Error:</strong> {testResult.error}
                    {testResult.traceback && (
                      <pre className="mt-2 text-xs">{testResult.traceback}</pre>
                    )}
                  </div>
                )}
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      )}
        </>
      )}
    </div>
  );
}
