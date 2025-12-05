/**
 * Agent Knowledge Base Manager Component
 * 
 * Provides interface for linking and managing knowledge bases with agents,
 * enabling agents to search through uploaded documents.
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { apiClient } from '@/lib/api-client';
import type { Agent, KnowledgeBase } from '@/types/api';
import { Search, X, Database, FileText, Calendar, Plus, ChevronDown, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface AgentKnowledgeBaseManagerProps {
  agent: Agent;
  onUpdate?: () => void;
}

export function AgentKnowledgeBaseManager({ agent, onUpdate }: AgentKnowledgeBaseManagerProps) {
  const [availableKBs, setAvailableKBs] = useState<KnowledgeBase[]>([]);
  const [linkedKBs, setLinkedKBs] = useState<KnowledgeBase[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadKnowledgeBases();
  }, [agent.id]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('[data-kb-dropdown]')) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadKnowledgeBases = async () => {
    try {
      setLoading(true);
      
      // Get all knowledge bases and linked knowledge bases in parallel
      const [allKBs, linkedKBsData] = await Promise.all([
        apiClient.getKnowledgeBases(),
        apiClient.getAgentKnowledgeBases(agent.id)
      ]);
      
      setLinkedKBs(linkedKBsData);
      
      // Filter available KBs (those not already linked)
      const linkedKBIds = new Set(linkedKBsData.map(kb => kb.id));
      const available = allKBs.filter(kb => !linkedKBIds.has(kb.id));
      setAvailableKBs(available);
      
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load knowledge bases"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLinkKB = async (kbId: number) => {
    try {
      setActionLoading(kbId);
      await apiClient.linkKnowledgeBaseToAgent(agent.id, kbId);
      
      toast({
        title: "Success",
        description: "Knowledge base linked to agent"
      });
      
      await loadKnowledgeBases();
      setSearchQuery('');
      setIsDropdownOpen(false);
      onUpdate?.();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to link knowledge base"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const handleUnlinkKB = async (kbId: number) => {
    try {
      setActionLoading(kbId);
      await apiClient.unlinkKnowledgeBaseFromAgent(agent.id, kbId);
      
      toast({
        title: "Success",
        description: "Knowledge base unlinked from agent"
      });
      
      await loadKnowledgeBases();
      onUpdate?.();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to unlink knowledge base"
      });
    } finally {
      setActionLoading(null);
    }
  };

  // Filter available KBs based on search
  const filteredAvailableKBs = availableKBs.filter(kb =>
    kb.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (kb.description && kb.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Knowledge Bases
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-muted-foreground text-sm">
            Loading knowledge bases...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <TooltipProvider>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Knowledge Bases
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-4 w-4 text-muted-foreground" />
              </TooltipTrigger>
              <TooltipContent>
                <p>Link knowledge bases for document search and retrieval</p>
              </TooltipContent>
            </Tooltip>
          </CardTitle>
        </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Search Dropdown for Linking */}
        {availableKBs.length > 0 && (
          <div className="space-y-2">
            <Label className="text-sm font-medium">Add Knowledge Base</Label>
            <div className="relative" data-kb-dropdown>
              <div className="flex items-center border rounded-md bg-background hover:bg-accent/50 transition-colors">
                <Search className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  placeholder="Search and select knowledge base to link..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsDropdownOpen(true);
                  }}
                  onFocus={() => setIsDropdownOpen(true)}
                  className="pl-10 pr-10 border-0 bg-transparent focus:ring-0 focus:border-0"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-1 h-8 w-8 p-0"
                  onClick={() => {
                    setIsDropdownOpen(!isDropdownOpen);
                    if (!isDropdownOpen && !searchQuery) {
                      setSearchQuery('');
                    }
                  }}
                >
                  <ChevronDown className={`h-4 w-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </Button>
              </div>
              
              {/* Dropdown Results */}
              {isDropdownOpen && (
                <div className="absolute top-full left-0 right-0 z-50 mt-1 max-h-60 overflow-y-auto bg-popover border rounded-md shadow-lg">
                  {filteredAvailableKBs.length > 0 ? (
                    <div className="p-1">
                      {filteredAvailableKBs.map(kb => (
                        <div
                          key={kb.id}
                          className="flex items-center justify-between p-2 rounded-sm hover:bg-accent cursor-pointer transition-colors"
                          onClick={() => handleLinkKB(kb.id)}
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <Database className="h-3 w-3 text-blue-500 flex-shrink-0" />
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-sm truncate">{kb.name}</p>
                              {kb.description && (
                                <p className="text-xs text-muted-foreground truncate">
                                  {kb.description}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground flex-shrink-0 ml-2">
                            {kb.document_count !== undefined && (
                              <Badge variant="default" className="text-xs h-4 px-1 bg-blue-500 text-white">
                                {kb.document_count}
                              </Badge>
                            )}
                            {actionLoading === kb.id ? (
                              <span className="text-xs">...</span>
                            ) : (
                              <Plus className="h-3 w-3" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-muted-foreground text-sm">
                      {searchQuery ? 'No knowledge bases found' : 'No available knowledge bases'}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Linked Knowledge Bases - Compact View */}
        {linkedKBs.length > 0 ? (
          <div>
            <Label className="text-sm font-medium text-muted-foreground">
              Linked Knowledge Bases ({linkedKBs.length})
            </Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {linkedKBs.map(kb => (
                <div
                  key={kb.id}
                  className="flex items-center gap-1 bg-secondary/50 hover:bg-secondary/70 rounded-md px-2 py-1 group transition-colors"
                >
                  <Database className="h-3 w-3 text-blue-500 flex-shrink-0" />
                  <span className="text-sm font-medium truncate max-w-[200px]" title={kb.name}>
                    {kb.name}
                  </span>
                  {kb.document_count !== undefined && (
                    <Badge variant="default" className="text-xs h-4 px-1 bg-blue-500 text-white">
                      {kb.document_count}
                    </Badge>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleUnlinkKB(kb.id)}
                    disabled={actionLoading === kb.id}
                    className="h-4 w-4 p-0 opacity-0 group-hover:opacity-100 transition-opacity ml-1"
                  >
                    {actionLoading === kb.id ? (
                      <span className="text-xs">...</span>
                    ) : (
                      <X className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-4 text-muted-foreground">
            <Database className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No knowledge bases linked</p>
            <p className="text-xs">Use the search above to find and link knowledge bases</p>
          </div>
        )}
      </CardContent>
    </Card>
    </TooltipProvider>
  );
}
