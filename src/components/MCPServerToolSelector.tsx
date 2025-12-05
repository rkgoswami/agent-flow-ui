import React, { useEffect, useState } from "react";

interface MCPServer {
  id: number;
  name: string;
}

interface Tool {
  name: string;
  description: string;
}

interface Props {
  selectedTools: string[];
  onChange: (tools: string[]) => void;
}

export default function MCPServerToolSelector({ selectedTools, onChange }: Props) {
  const [servers, setServers] = useState<MCPServer[]>([]);
  const [toolsByServer, setToolsByServer] = useState<Record<number, Tool[]>>({});

  useEffect(() => {
    fetch("/mcp_servers")
      .then((res) => res.json())
      .then((data) => {
        setServers(data);
        data.forEach((server: MCPServer) => {
          fetch(`/mcp_servers/${server.id}/tools`)
            .then((res) => res.json())
            .then((tools) => {
              setToolsByServer((prev) => ({ ...prev, [server.id]: tools }));
            });
        });
      });
  }, []);

  const handleToggle = (toolName: string) => {
    if (selectedTools.includes(toolName)) {
      onChange(selectedTools.filter((t) => t !== toolName));
    } else {
      onChange([...selectedTools, toolName]);
    }
  };

  return (
    <div>
      <h3 className="font-semibold mb-2">Add MCP Tools 11</h3>
      {servers.map((server) => (
        <div key={server.id} className="mb-4">
          <div className="font-bold">{server.name}</div>
          <ul className="list-disc pl-6">
            {(toolsByServer[server.id] || []).map((tool) => (
              <li key={tool.name}>
                <label>
                  <input
                    type="checkbox"
                    checked={selectedTools.includes(tool.name)}
                    onChange={() => handleToggle(tool.name)}
                  />
                  <span className="ml-2 font-medium">{tool.name}</span>: {tool.description}
                </label>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
