export type Tool = {
  id: string;
  name: string;
  description: string;
  type: "builtin" | "custom";
  code?: string;
};

let tools: Tool[] = [
    {
        id: '1',
        name: 'getWeather',
        description: 'Returns the weather for a given location.',
        type: 'custom',
        code: '({ location }) => { /* API call to weather service */ }',
    },
    {
        id: '2',
        name: 'File System API',
        description: 'Access and manipulate files.',
        type: 'builtin',
    },
];
let nextId = 3;

export const getTools = () => tools;

export const getTool = (id: string) => tools.find(t => t.id === id);

export const createTool = (tool: Omit<Tool, 'id'>) => {
  const newTool = { ...tool, id: String(nextId++) };
  tools.push(newTool);
  return newTool;
};

export const updateTool = (id: string, updatedTool: Partial<Tool>) => {
    const index = tools.findIndex(t => t.id === id);
    if (index !== -1) {
        tools[index] = { ...tools[index], ...updatedTool };
        return tools[index];
    }
    return null;
};

export const deleteTool = (id: string) => {
    const index = tools.findIndex(t => t.id === id);
    if (index !== -1) {
        tools.splice(index, 1);
        return true;
    }
    return false;
};
