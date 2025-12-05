import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter, SidebarInset } from '@/components/ui/sidebar';
import Logo from '@/components/logo';
import { Bot, GitBranch, LifeBuoy, MoreVertical, Puzzle, Settings, SquareUser, Workflow } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import GlobalSidebar from '@/components/global-sidebar';
import { ApiProvider } from '@/contexts/ApiContext';
import DevToolsManager from '@/components/dev-tools-manager';

export const metadata: Metadata = {
  title: 'AgentFlow',
  description: 'A playground to create, test, and manage powerful AI agents.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn("font-body antialiased", "min-h-screen bg-background font-sans")}>
        {/* DevToolsManager will disable or reposition Next.js dev tools */}
        <DevToolsManager />
        <ApiProvider>
          <SidebarProvider>
              <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
                  <GlobalSidebar />
                  {/* Add MCP Servers link to sidebar if not present in GlobalSidebar */}
                  <div className="flex flex-col">
                      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-8">
                          {children}
                      </main>
                  </div>
              </div>
          </SidebarProvider>
        </ApiProvider>
        <Toaster />
      </body>
    </html>
  );
}
