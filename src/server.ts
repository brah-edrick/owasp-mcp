import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { scanResources, getResourceContent } from './scanner.js';

const server = new McpServer(
    {
        name: 'owasp-cheatsheets',
        version: '1.0.0',
    },
    {
        capabilities: {
            resources: {},
        },
    }
);

// Register all OWASP cheat sheet resources
async function registerAllResources() {
    try {
        const resources = await scanResources();
        console.error(`Found ${resources.length} OWASP cheat sheet resources`);

        for (const resource of resources) {
            console.error(`  - ${resource.name} (${resource.uri})`);
            server.registerResource(
                resource.name,
                resource.uri,
                {
                    description: resource.description,
                    mimeType: resource.mimeType,
                },
                async () => {
                    try {
                        const content = await getResourceContent(resource.uri);
                        return {
                            contents: [
                                {
                                    uri: resource.uri,
                                    mimeType: 'text/markdown',
                                    text: content,
                                },
                            ],
                        };
                    } catch (error) {
                        const errorMessage = error instanceof Error ? error.message : String(error);
                        console.error(`Error reading resource ${resource.uri}:`, errorMessage);
                        throw new Error(`Failed to read resource: ${errorMessage}`);
                    }
                }
            );
        }

        console.error(`Registered ${resources.length} OWASP cheat sheet resources`);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`Error registering resources: ${errorMessage}`);
        throw new Error(`Failed to register resources: ${errorMessage}`);
    }
}

// Start the server
async function main() {

    // Register all resources before starting the server
    await registerAllResources();

    const transport = new StdioServerTransport();
    await server.connect(transport);

    console.error('OWASP Cheat Sheets MCP server running on stdio');
}

main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});
