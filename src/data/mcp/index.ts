import rawPackages from './packages.json';

export interface McpPackage {
  name: string;
  version: string;
  description: string;
  keywords: string[];
  publisher: string | null;
  downloads: number;
  date: string | null;
  repository: string | null;
  npm: string | null;
}

/** Pacotes MCP reais do npm registry (keyword mcp). Fonte: scripts/update-mcp-data.mjs */
export const packages = rawPackages as McpPackage[];

export function getPackageById(name: string): McpPackage | undefined {
  return packages.find(p => p.name === name);
}

export function getTopDownloads(limit = 10): McpPackage[] {
  return [...packages]
    .sort((a, b) => (b.downloads || 0) - (a.downloads || 0))
    .slice(0, limit);
}
