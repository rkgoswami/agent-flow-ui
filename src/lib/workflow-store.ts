// In-memory store for workflows
import { Node, Edge } from 'reactflow';

export type Workflow = {
  id: string;
  name: string;
  description: string;
  nodes: Node[];
  edges: Edge[];
};

let workflows: Workflow[] = [
    {
        id: '1',
        name: 'Sample Weather Workflow',
        description: 'A sample workflow to get the weather and then search for flights.',
        nodes: [
            { id: '1', type: 'input', data: { label: 'Start' }, position: { x: 250, y: 5 } },
            { id: '2', data: { label: 'getWeather' }, position: { x: 250, y: 105 } },
            { id: '3', data: { label: 'searchFlights' }, position: { x: 250, y: 205 } },
        ],
        edges: [
            { id: 'e1-2', source: '1', target: '2' },
            { id: 'e2-3', source: '2', target: '3' },
        ],
    }
];
let nextId = 2;

export const getWorkflows = () => workflows;

export const getWorkflow = (id: string) => workflows.find(w => w.id === id);

export const createWorkflow = (workflow: Omit<Workflow, 'id'>) => {
  const newWorkflow = { ...workflow, id: String(nextId++) };
  workflows.push(newWorkflow);
  return newWorkflow;
};

export const updateWorkflow = (id: string, updatedWorkflow: Partial<Workflow>) => {
    const index = workflows.findIndex(w => w.id === id);
    if (index !== -1) {
        workflows[index] = { ...workflows[index], ...updatedWorkflow };
        return workflows[index];
    }
    return null;
};

export const deleteWorkflow = (id: string) => {
    const index = workflows.findIndex(w => w.id === id);
    if (index !== -1) {
        workflows.splice(index, 1);
        return true;
    }
    return false;
};
