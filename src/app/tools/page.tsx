"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { useTools } from "@/contexts/ApiContext";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Plus, Edit, Code, Wrench } from "lucide-react";

export default function Tools() {
  const { tools, loading, error } = useTools();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <>
        <Breadcrumb items={[{ label: "Tools" }]} />
        <div className="grid gap-4 md:gap-8">
        {error && (
          <Alert>
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <Card>
            <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
                <CardTitle>Tools</CardTitle>
                <CardDescription>
                Manage and create new tools for your agents.
                </CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
                <Link href="/tools/new">
                <Plus className="h-4 w-4" />
                Create Tool
                </Link>
            </Button>
            </CardHeader>
            <CardContent>
            {tools.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <p className="text-muted-foreground mb-4">No tools found</p>
                <Button asChild>
                  <Link href="/tools/new">
                    <Plus className="h-4 w-4 mr-2" />
                    Create your first tool
                  </Link>
                </Button>
              </div>
            ) : (
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {tools.map((tool) => (
                    <TableRow key={tool.id}>
                    <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {tool.is_custom ? (
                            <Code className="h-4 w-4 text-blue-500" />
                          ) : (
                            <Wrench className="h-4 w-4 text-gray-500" />
                          )}
                          {tool.name}
                        </div>
                    </TableCell>
                    <TableCell>{tool.description || "No description"}</TableCell>
                    <TableCell>
                        <Badge variant={tool.is_custom ? "default" : "secondary"}>
                          {tool.is_custom ? "Custom" : "Built-in"}
                        </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                        <Button asChild variant="outline" size="sm">
                            <Link href={`/tools/${tool.id}`}>
                                <Edit className="h-4 w-4" />
                            </Link>
                        </Button>
                    </TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
            )}
            </CardContent>
        </Card>
        </div>
    </>
  );
}
