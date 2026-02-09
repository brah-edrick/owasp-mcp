# OWASP Cheat Sheets MCP Server

An MCP (Model Context Protocol) server that exposes OWASP Cheat Sheet Series content as resources for secure development practices.

## Features

- **Resource-Based Access**: Each cheat sheet is exposed as an MCP resource with a unique URI
- **Simple Setup**: Clone the repository once, refresh with a simple git pull
- **Cached Content**: Resource listings are cached for performance

## Prerequisites

- Node.js 18+
- Git (for repository cloning)
- pnpm (install via `npm install -g pnpm` or see [pnpm installation guide](https://pnpm.io/installation))

## Installation

1. Clone or download this repository
2. Install dependencies:

```bash
pnpm install
```

3. Initialize the OWASP repository (required before building/running):

```bash
pnpm run init
```

This clones the OWASP CheatSheetSeries repository into the `owasp-cheatsheets` directory.

4. Build the TypeScript code:

```bash
pnpm run build
```

## Usage

### Running the Server

Start the MCP server:

```bash
pnpm start
```

The server communicates via stdio, so it should be configured in your MCP client to run this command.

### Refreshing Cheat Sheets

To update the cheat sheets to their latest versions:

```bash
pnpm run refresh
```

This runs `git pull` in the `owasp-cheatsheets` directory to fetch the latest changes.

### MCP Client Configuration

Add this server to your MCP client configuration. Example for Cursor or Claude Desktop:

```json
{
  "mcpServers": {
    "owasp-cheatsheets": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-owasp/dist/server.js"]
    }
  }
}
```

### Resource URIs

Resources are exposed with the following URI pattern:

```
owasp://cheatsheet/{relative-path-from-repo-root}
```

For example:
- `owasp://cheatsheet/cheatsheets/Input_Validation_Cheat_Sheet.md`
- `owasp://cheatsheet/cheatsheets/Authentication_Cheat_Sheet.md`

## Development

### Building

```bash
pnpm run build
```

### Development Mode

During development, run `dev` in one terminal to automatically rebuild TypeScript when you make changes:

```bash
pnpm run dev
```

Then in another terminal, run the server:

```bash
pnpm start
```

The `dev` script watches for file changes and rebuilds automatically, so you only need to restart the server process to pick up changes.

## How It Works

1. **Initial Setup**: Run `pnpm run init` to clone the OWASP CheatSheetSeries repository
2. **Resource Discovery**: The server scans the repository for all `.md` files and exposes them as MCP resources
3. **Resource Registration**: All cheat sheets are registered with the MCP server using `registerResource`
4. **Cache Management**: Resource listings are cached for performance
5. **Updates**: Run `pnpm run refresh` to pull the latest changes from the repository

## Resource Format

Each resource returns markdown content with the following metadata:
- **URI**: Unique identifier following the `owasp://cheatsheet/` pattern
- **Name**: Human-readable name derived from the filename
- **Description**: Extracted from the first `# ` heading in the markdown file (if available)
- **MIME Type**: `text/markdown`

## Troubleshooting

### Repository Not Found

If resources aren't appearing:
- Ensure you've run `pnpm run init` to clone the repository
- Check that the `owasp-cheatsheets` directory exists and contains markdown files
- Verify the repository was cloned successfully

### Resources Not Updating

If you've pulled new changes but resources aren't updating:
- Restart the MCP server after running `pnpm run refresh`
- The server scans resources on startup, so a restart is required to pick up new files

## License

This MCP server code is licensed under MIT.

**Note**: The OWASP CheatSheetSeries content accessed through this server is separately licensed under CC-BY-SA-4.0 (see Attribution section below).

## Attribution

This server provides access to content from the [OWASP CheatSheetSeries](https://github.com/OWASP/CheatSheetSeries) repository.

**OWASP CheatSheetSeries Content License**: The cheat sheet content accessed through this server is licensed under [Creative Commons Attribution-ShareAlike 4.0 International (CC-BY-SA-4.0)](https://creativecommons.org/licenses/by-sa/4.0/).

### License Requirements

When using or distributing OWASP CheatSheetSeries content:

- **Attribution**: You must give appropriate credit to OWASP and the CheatSheetSeries project
- **ShareAlike**: If you remix, transform, or build upon the material, you must distribute your contributions under the same CC-BY-SA-4.0 license
- **No Additional Restrictions**: You may not apply legal terms or technological measures that restrict others from doing anything the license permits

### Source Attribution

- **Project**: [OWASP CheatSheetSeries](https://github.com/OWASP/CheatSheetSeries)
- **Organization**: [OWASP Foundation](https://owasp.org/)
- **License**: [CC-BY-SA-4.0](https://creativecommons.org/licenses/by-sa/4.0/)
