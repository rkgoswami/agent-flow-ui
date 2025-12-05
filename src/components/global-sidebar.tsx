"use client";

import { Bot, BookOpen, GitBranch, LifeBuoy, MoreVertical, Puzzle, Settings, SquareUser, User, Workflow } from "lucide-react";
import { Server } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import Logo from "@/components/logo";
import ProfileIcon from "@/components/profile-icon";
import { useEffect } from "react";
import { NextJsDevTools } from "@/utils/dev-tools";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function GlobalSidebar() {
    const pathname = usePathname();

    // Move Next.js dev tools toast away from the profile icon on component mount
    useEffect(() => {
        // Reposition the Next.js developer tools toast
        NextJsDevTools.reposition({ bottom: '80px' });
    }, []);

    return (
        <Sidebar>
        <SidebarHeader>
          <div className="flex h-12 items-center gap-2 p-2 px-3">
            <Logo />
            <h1 className="text-xl font-semibold text-sidebar-foreground">AgentFlow</h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <Link href="/agents">
                <SidebarMenuButton isActive={pathname.startsWith('/agents')} tooltip="Agents">
                  <Bot />
                  Agents
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <Link href="/tools">
                <SidebarMenuButton isActive={pathname.startsWith('/tools')} tooltip="Tools">
                  <Puzzle />
                  Tools
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <Link href="/knowledge-bases">
                <SidebarMenuButton isActive={pathname.startsWith('/knowledge-bases')} tooltip="Knowledge Bases">
                  <BookOpen />
                  Knowledge Bases
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <Link href="/workflows">
                <SidebarMenuButton isActive={pathname.startsWith('/workflows')} tooltip="Workflows">
                  <Workflow />
                  Workflows
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <Link href="/mcp-servers">
                <SidebarMenuButton isActive={pathname.startsWith('/mcp-servers')} tooltip="MCP Servers">
                  <Server />
                  MCP Servers
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
            {/* <SidebarMenuItem>
              <SidebarMenuButton tooltip="Versions">
                <GitBranch />
                Versions
              </SidebarMenuButton>
            </SidebarMenuItem> */}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <div className="flex items-center justify-between p-2">
            <div className="flex items-center gap-3" style={{ position: 'relative', zIndex: 30 }}>
              <ProfileIcon 
                className="h-9 w-9" 
                fallbackText="RG" 
                alt="Rishav Goswami"
              />
              <div className="flex flex-col group-data-[collapsible=icon]:hidden">
                <span className="text-sm font-medium text-sidebar-foreground">Rishav Goswami</span>
                <span className="text-xs text-sidebar-foreground/70">rkgoswami@agentflow.ai</span>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 group-data-[collapsible=icon]:hidden">
                  <MoreVertical size={16} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <SquareUser className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <LifeBuoy className="mr-2 h-4 w-4" />
                  <span>Support</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </SidebarFooter>
      </Sidebar>
    )
}
