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
import { useWorkflows } from "@/contexts/ApiContext";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";

export default function Workflows() {
  const { workflows, loading, error } = useWorkflows();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <>
        <Breadcrumb items={[{ label: "Workflows" }]} />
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
                <CardTitle>Workflows</CardTitle>
                <CardDescription>
                Manage and create new workflows for your agents.
                </CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
                <Link href="/workflows/new">
                Create Workflow
                </Link>
            </Button>
            </CardHeader>
            <CardContent>
            <Table>
                <TableHeader>
                <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead></TableHead>
                </TableRow>
                </TableHeader>
                <TableBody>
                {workflows.map((workflow) => (
                    <TableRow key={workflow.id}>
                    <TableCell className="font-medium">
                        {workflow.name}
                    </TableCell>
                    <TableCell>{workflow.description || "No description"}</TableCell>
                    <TableCell>
                        <Badge variant="secondary">Active</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                        <Button asChild variant="outline" size="sm">
                            <Link href={`/workflows/${workflow.id}`}>
                                Edit
                            </Link>
                        </Button>
                    </TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
            </CardContent>
        </Card>
        </div>
    </>
  );
}
