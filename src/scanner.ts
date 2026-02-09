import { readdir, readFile } from 'fs/promises';
import { join, relative, dirname } from 'path';
import { fileURLToPath } from 'url';

// Get the directory of the current module (works in both ESM and CommonJS contexts)
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Use path relative to the dist folder (where the compiled code runs)
// Go up from dist/ to project root, then to owasp-cheatsheets
const REPO_PATH = join(__dirname, '..', 'owasp-cheatsheets');

const getRepositoryPath = () => REPO_PATH;

export interface ResourceInfo {
    uri: string;
    name: string;
    description?: string;
    mimeType: string;
}

function isCheatSheet(fileName: string): boolean {
    // Only include files ending with "_Cheat_Sheet.md" or "Cheat_Sheet.md" (case-insensitive)
    const lowerFileName = fileName.toLowerCase();
    return lowerFileName.endsWith('_cheat_sheet.md') || lowerFileName.endsWith('cheat_sheet.md');
}

function generateResourceUri(filePath: string, repoPath: string): string {
    const relativePath = relative(repoPath, filePath);
    return `owasp://cheatsheet/${relativePath}`;
}

async function scanDirectory(dirPath: string, repoPath: string): Promise<ResourceInfo[]> {
    const resources: ResourceInfo[] = [];

    try {
        const entries = await readdir(dirPath, { withFileTypes: true });

        for (const entry of entries) {
            const fullPath = join(dirPath, entry.name);

            // Skip hidden files and directories
            if (entry.name.startsWith('.')) {
                continue;
            }

            if (entry.isDirectory()) {
                // Recursively scan subdirectories
                const subResources = await scanDirectory(fullPath, repoPath);
                resources.push(...subResources);
            } else if (entry.isFile() && entry.name.endsWith('.md')) {
                // Only include files ending with "Cheat Sheet.md"
                if (!isCheatSheet(entry.name)) {
                    continue;
                }
                const uri = generateResourceUri(fullPath, repoPath);
                const name = entry.name.replace('.md', '').replace(/_/g, ' ');

                // Try to extract description from file header
                let description: string | undefined;
                try {
                    const content = await readFile(fullPath, 'utf-8');
                    const lines = content.split('\n');
                    // Look for title in first few lines or frontmatter
                    for (let i = 0; i < Math.min(10, lines.length); i++) {
                        const line = lines[i].trim();
                        if (line.startsWith('# ')) {
                            description = line.substring(2).trim();
                            break;
                        }
                    }
                } catch {
                    // If we can't read the file, just skip description
                }

                resources.push({
                    uri,
                    name,
                    description,
                    mimeType: 'text/markdown',
                });
            }
        }
    } catch (error) {
        console.error(`Error scanning directory ${dirPath}:`, error);
    }

    return resources;
}

export async function scanResources(): Promise<ResourceInfo[]> {
    const repoPath = getRepositoryPath();

    try {
        const resources = await scanDirectory(repoPath, repoPath);
        return resources;
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(`Failed to scan resources from ${repoPath}: ${errorMessage}`);
        throw new Error(`Resource scanning failed: ${errorMessage}`);
    }
}

export async function getResourceContent(uri: string): Promise<string> {
    const repoPath = getRepositoryPath();

    // Extract file path from URI (owasp://cheatsheet/path/to/file.md)
    const match = uri.match(/^owasp:\/\/cheatsheet\/(.+)$/);
    if (!match) {
        throw new Error(`Invalid resource URI format: ${uri}. Expected format: owasp://cheatsheet/path/to/file.md`);
    }

    const relativePath = match[1];

    // Security: Prevent directory traversal
    if (relativePath.includes('..')) {
        throw new Error(`Invalid resource path: ${relativePath}. Directory traversal not allowed.`);
    }

    const filePath = join(repoPath, relativePath);

    try {
        const content = await readFile(filePath, 'utf-8');
        return content;
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            throw new Error(`Resource not found: ${uri}. The file may have been removed or the path is incorrect.`);
        }
        throw new Error(`Failed to read resource ${uri}: ${errorMessage}`);
    }
}
