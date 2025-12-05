# AgentFlow UI

This is the frontend application for AgentFlow - a platform for creating, managing, and running AI agents with custom tools and workflows.

## Project Structure

```
ui/
├── src/
│   ├── ai/             # AI-related utilities and components
│   ├── app/            # Next.js app router pages and API routes
│   │   ├── agents/     # Agent management pages
│   │   ├── api/        # Frontend API routes for backend communication
│   │   ├── knowledge-bases/ # Knowledge base management pages
│   │   ├── mcp-servers/     # MCP server configuration pages
│   │   ├── tools/      # Tool management pages
│   │   └── workflows/  # Workflow creation and management pages
│   ├── components/     # Reusable UI components
│   ├── contexts/       # React context providers
│   ├── hooks/          # Custom React hooks
│   ├── lib/            # Utility functions and API client
│   │   ├── api/        # API endpoint implementations
│   │   ├── api-client.ts # Main API client for backend communication
│   │   └── utils.ts    # General utility functions
│   ├── types/          # TypeScript type definitions
│   └── utils/          # Helper utilities
```

## Tech Stack

- **Framework**: Next.js 15.x with App Router
- **UI Components**: Custom components built with Radix UI primitives
- **Styling**: Tailwind CSS
- **State Management**: React Context API and local component state
- **Form Handling**: React Hook Form with Zod validation
- **API Communication**: Fetch API with custom client wrapper

## Architecture Overview

### UI-Backend Separation

The AgentFlow UI is designed as a separate Next.js application that communicates with the Python Flask backend via RESTful API calls. This separation provides several benefits:

1. **Technology Specialization**: Frontend uses modern React patterns while backend leverages Python's ML ecosystem
2. **Independent Scaling**: Each layer can be scaled separately based on demand
3. **Clear Responsibility Boundaries**: UI handles presentation and user interaction, backend handles business logic and data persistence
4. **Development Flexibility**: Frontend and backend teams can work independently

### API Communication

Communication between the UI and backend happens through a structured API client:

1. **API Client Layer** (`/src/lib/api-client.ts`): Centralizes all communication with the backend
    - Handles authentication and error handling
    - Provides typed methods for all API endpoints
    - Manages request/response serialization

2. **Type Safety**: TypeScript interfaces ensure consistent data structures between frontend and backend
    - All API types are defined in `/src/types/api.ts`

3. **Error Handling**: Robust error handling with appropriate user feedback

### Feature Modules

The UI is organized by feature modules that correspond to backend routes:

1. **Agents**: Create, configure, and manage AI agents
2. **Knowledge Bases**: Upload, manage documents, and search vector stores
3. **Tools**: Define, test, and integrate custom tools for agents
4. **Workflows**: Design multi-step agent workflows
5. **MCP Servers**: Configure Model Context Protocol servers

## Development

### Prerequisites

- Node.js 18+ and npm/yarn

### Setup

1. Clone the repository
2. Install dependencies:
   ```
   cd ui
   npm install
   ```

3. Set up environment variables:
    - Copy `.env.example` to `.env.local`
    - Configure `NEXT_PUBLIC_API_URL` to point to your backend server

4. Start development server:
   ```
   npm run dev
   ```
   The app will be available at http://localhost:9002

### Building for Production

```
npm run build
npm run start
```

## Backend Communication

The UI communicates with the backend through the following endpoints:

### Agents
- `GET /agents` - List all agents
- `POST /agents` - Create a new agent
- `GET /agents/{id}` - Get agent details
- `PUT /agents/{id}` - Update an agent
- `DELETE /agents/{id}` - Delete an agent
- `POST /agents/{id}/run` - Execute an agent

### Knowledge Bases
- `GET /knowledge_bases` - List all knowledge bases
- `POST /knowledge_bases` - Create a new knowledge base
- `GET /knowledge_bases/{id}` - Get knowledge base details
- `PUT /knowledge_bases/{id}` - Update a knowledge base
- `DELETE /knowledge_bases/{id}` - Delete a knowledge base
- `POST /knowledge_bases/{id}/documents` - Upload documents
- `GET /knowledge_bases/{id}/documents` - List documents
- `GET /knowledge_bases/{id}/documents/{doc_id}` - Get document details
- `DELETE /knowledge_bases/{id}/documents/{doc_id}` - Delete a document
- `POST /knowledge_bases/{id}/search` - Search knowledge base

### Tools
- `GET /tools` - List all tools
- `POST /tools` - Create a new tool
- `GET /tools/{id}` - Get tool details
- `PUT /tools/{id}` - Update a tool
- `DELETE /tools/{id}` - Delete a tool
- `POST /tools/{id}/execute` - Execute a tool
- `POST /tools/{id}/validate` - Validate a tool

### Workflows
- `GET /workflows` - List all workflows
- `POST /workflows` - Create a new workflow
- `GET /workflows/{id}` - Get workflow details
- `PUT /workflows/{id}` - Update a workflow
- `DELETE /workflows/{id}` - Delete a workflow

## Docker Deployment

The UI can be containerized using the included Dockerfile:

```
docker build -t agentflow-ui .
docker run -p 9002:9002 agentflow-ui
```

For production deployment with the backend, use the docker-compose.yml file in the root directory.

## Future Improvements

1. **State Management**: Consider implementing Redux or Zustand for more complex state management
2. **Real-time Updates**: Add WebSocket support for live updates on agent runs and workflow execution
3. **Offline Support**: Implement Progressive Web App capabilities
4. **Authentication**: Add user authentication and role-based access control
5. **Monitoring**: Integrate with monitoring tools for frontend performance tracking
