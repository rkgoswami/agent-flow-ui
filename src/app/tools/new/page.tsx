"use client";

import { useRouter } from "next/navigation";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ToolBuilder } from "@/components/tool-builder";

export default function NewToolPage() {
  const router = useRouter();

  const handleSave = (tool: any) => {
    // Redirect to tools page after successful save
    router.push('/tools');
  };

  const handleCancel = () => {
    router.push('/tools');
  };

  return (
    <>
      <Breadcrumb 
        items={[
          { label: "Tools", href: "/tools" },
          { label: "New Tool" }
        ]} 
      />
      <div className="grid gap-4 md:gap-8">
        <ToolBuilder onSave={handleSave} onCancel={handleCancel} />
      </div>
    </>
  );
}
