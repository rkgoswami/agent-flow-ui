"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Terminal } from "lucide-react";

export default function ExecutionLogs({ logs }: { logs: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Terminal /> Execution Logs
        </CardTitle>
        <CardDescription>
          View the real-time output and logs from your agent's execution.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="bg-muted/50 p-4 rounded-md font-mono text-sm min-h-[200px]">
          {logs ? logs : "No logs to display."}
        </div>
      </CardContent>
    </Card>
  );
}
