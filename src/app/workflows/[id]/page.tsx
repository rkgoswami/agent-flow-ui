"use client";

import AgentWorkflows from "@/components/agent-workflows";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { useParams } from "next/navigation";

export default function EditWorkflowPage() {
    const params = useParams();
    const id = params.id as string;

    return (
        <>
            <Breadcrumb items={[{ label: "Workflows", href: "/workflows" }, { label: "Edit" }]} />
            <AgentWorkflows workflowId={id} />
        </>
    )
}