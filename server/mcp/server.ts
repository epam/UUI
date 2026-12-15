import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { addComponentApiTools } from './componentApiTool';

// Create a fresh MCP server instance per request to prevent cross-client state leakage (CVE-2026-25536)
export function createMcpServer() {
    const server = new McpServer({
        name: 'UUI Docs',
        version: '1.0.1',
    });

    // Register UUI component tools
    addComponentApiTools(server);

    return server;
}
