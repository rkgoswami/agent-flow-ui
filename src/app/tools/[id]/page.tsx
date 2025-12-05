"use client";

import { ToolBuilder } from "@/components/tool-builder";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { useParams } from "next/navigation";

export default function EditToolPage() {
    const params = useParams();
    const id = params.id as string;

    return (
        <>
            <Breadcrumb items={[{ label: "Tools", href: "/tools" }, { label: "Edit Tool" }]} />
            <ToolBuilder toolId={id} />
        </>
    )
}
