"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Plus, Server, Edit, Eye, Trash2, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useMCPServers } from "@/contexts/ApiContext";
import { Skeleton } from "@/components/ui/skeleton";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { MCPServer } from "@/types/api";

function StatusBadge({ status }: { status: string }) {
  const variant = status === "active" ? "default" : "secondary";
  return <Badge variant={variant}>{status}</Badge>;
}

export default function MCPServersPage() {
  const { servers, loading, error, refetch, deleteMCPServer } = useMCPServers();
  const [serverToDelete, setServerToDelete] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const handleDeleteServer = async () => {
    if (serverToDelete === null) return;

    setIsDeleting(true);
    setDeleteError(null);

    try {
      // Use the context method instead of direct fetch
      await deleteMCPServer(serverToDelete);
      
      // Refresh the server list
      setRefreshing(true);
      await refetch();
      setServerToDelete(null); // Close the dialog
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "An unknown error occurred");
    } finally {
      setIsDeleting(false);
      setRefreshing(false);
    }
  };  return (
    <div className="grid gap-4 md:gap-8">
      <div className="flex items-center justify-between">
        <Breadcrumb 
          items={[
            { label: "MCP Servers" }
          ]} 
        />
        {refreshing && (
          <div className="flex items-center text-muted-foreground text-sm">
            <Loader2 className="mr-1 h-3 w-3 animate-spin" />
            <span>Refreshing...</span>
          </div>
        )}
      </div>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            {/* <Server className="h-7 w-7 text-primary" /> */}
            <div className="grid gap-1">
              <CardTitle className="text-2xl">MCP Servers</CardTitle>
              <CardDescription>
                Manage your external MCP servers and their available tools.
              </CardDescription>
            </div>
          </div>
          <Button asChild size="sm" className="gap-1">
            <Link href="/mcp-servers/new">
              <Plus className="h-4 w-4" />
              Add MCP Server
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="w-full space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center space-x-4">
                  <Skeleton className="h-12 w-64" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-8 w-24" />
                </div>
              ))}
            </div>
          ) : error ? (
            <Alert variant="destructive" className="mb-6">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : servers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Server className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg text-muted-foreground mb-2">No MCP servers found</p>
              <Button asChild size="lg" variant="default" className="gap-2">
                <Link href="/mcp-servers/new">
                  <Plus className="h-5 w-5" />
                  Add MCP Server
                </Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>URL</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Checked</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {servers.map((server) => (
                  <TableRow key={server.id}>
                    <TableCell className="font-medium">{server.name}</TableCell>
                    <TableCell className="text-muted-foreground">{server.url}</TableCell>
                    <TableCell><StatusBadge status={server.status} /></TableCell>
                    <TableCell className="text-xs text-gray-400">{server.last_checked}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/mcp-servers/${server.id}`}>
                          <Eye className="h-4 w-4" />
                          <span className="sr-only">View</span>
                        </Link>
                      </Button>
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/mcp-servers/${server.id}/edit`}>
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">Edit</span>
                        </Link>
                      </Button>
                      <Dialog open={serverToDelete === server.id} onOpenChange={(open) => !open && setServerToDelete(null)}>
                        <DialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className={`
                              hover:bg-destructive/10 hover:border-destructive/50
                              ${isDeleting && serverToDelete === server.id ? 'opacity-50 cursor-not-allowed' : ''}
                            `}
                            onClick={(e) => {
                              e.preventDefault();
                              setServerToDelete(server.id);
                            }}
                            disabled={isDeleting && serverToDelete === server.id}
                          >
                            {isDeleting && serverToDelete === server.id ? (
                              <Loader2 className="h-4 w-4 text-destructive animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4 text-destructive" />
                            )}
                            <span className="sr-only">Delete</span>
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Delete MCP Server</DialogTitle>
                            <DialogDescription className="py-3">
                              Are you sure you want to delete the MCP Server "<span className="font-semibold">{server.name}</span>"?
                              <p className="mt-2 text-destructive font-medium">This action cannot be undone.</p>
                            </DialogDescription>
                          </DialogHeader>
                          {deleteError && (
                            <Alert variant="destructive">
                              <AlertTitle>Error</AlertTitle>
                              <AlertDescription>{deleteError}</AlertDescription>
                            </Alert>
                          )}
                          <DialogFooter className="gap-2 sm:gap-0 mt-2">
                            <Button 
                              variant="outline" 
                              onClick={() => setServerToDelete(null)}
                              disabled={isDeleting}
                            >
                              Cancel
                            </Button>
                            <Button 
                              variant="destructive" 
                              onClick={handleDeleteServer}
                              disabled={isDeleting}
                            >
                              {isDeleting ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Deleting...
                                </>
                              ) : (
                                <>
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </>
                              )}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
