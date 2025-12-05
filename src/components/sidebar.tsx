"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, Workflow, Puzzle } from "lucide-react";
import { cn } from "@/lib/utils";

const links = [
  { name: "Agents", href: "/agents", icon: Bot },
  { name: "Workflows", href: "/workflows", icon: Workflow },
  { name: "Tools", href: "/tools", icon: Puzzle },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="hidden border-r bg-muted/40 md:block">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
          <Link href="/agents" className="flex items-center gap-2 font-semibold">
            <Puzzle className="h-6 w-6" />
            <span>AgentFlow</span>
          </Link>
        </div>
        <div className="flex-1">
          <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
            {links.map((link) => {
              const isActive = pathname === link.href || 
                              (link.href !== "/agents" && pathname.startsWith(link.href)) ||
                              (link.href === "/agents" && pathname.startsWith("/agents"));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
                    isActive && "text-primary bg-muted"
                  )}
                >
                  <link.icon className="h-4 w-4" />
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
