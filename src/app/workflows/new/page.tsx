"use client";

import AgentWorkflows from "@/components/agent-workflows";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export default function NewWorkflowPage() {
    return (
        <>
            <Breadcrumb items={[{ label: "Workflows", href: "/workflows" }, { label: "New" }]} />
            <AgentWorkflows />
        </>
    )
}
