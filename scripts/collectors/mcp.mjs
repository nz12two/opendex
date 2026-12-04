/**
 * Coletor de pacotes MCP via npm registry.
 *
 * Fonte:
 *   - npm registry search: text=keywords:mcp, size=250
 *   - Filtra apenas pacotes que se declaram MCP (keyword inclui "mcp")
 *
 * Salva em src/data/mcp/packages.json
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const OUTPUT_DIR = path.resolve(ROOT, 'src', 'data', 'mcp');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'packages.json');

function readExistingJson(file) {
  try {
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, 'utf-8'));
    }
  } catch { /* ignore */ }
  return null;
}

function saveJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8');
  console.log(`     saved ${file} (${data.length} items)`);
}

export async function collect() {
  console.log('\n[MCP] buscando pacotes com keyword mcp...\n');

  const url = 'https://registry.npmjs.org/-/v1/search?text=keywords:mcp&size=250';

  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'OpenDex-UpdateBot/1.0',
      },
    });

    if (!response.ok) {
      throw new Error(`npm registry: HTTP ${response.status} ${response.statusText}`);
    }

    const json = await response.json();
    const objects = json.objects || [];

    if (!Array.isArray(objects) || objects.length === 0) {
      console.log('     [warn] Nenhum pacote encontrado no npm.');
      return readExistingJson(OUTPUT_FILE) || [];
    }

    const relevant = objects.filter(({ package: pkg }) => {
      if (!pkg) return false;
      const keywords = pkg.keywords || [];
      return keywords.includes('mcp');
    });

    if (relevant.length === 0) {
      console.log('     [warn] Nenhum pacote com keyword mcp encontrado.');
      return readExistingJson(OUTPUT_FILE) || [];
    }

    const packages = relevant.map(({ package: pkg, downloads }) => ({
      name: pkg.name || '',
      version: pkg.version || '',
      description: pkg.description || '',
      keywords: pkg.keywords || [],
      publisher: pkg.publisher ? pkg.publisher.username : null,
      downloads: downloads ? downloads.monthly : 0,
      date: pkg.date || null,
      repository: pkg.links ? (pkg.links.repository || pkg.links.npm || null) : null,
      npm: pkg.links ? (pkg.links.npm || null) : null,
    }));

    const totalDownloads = packages.reduce((s, p) => s + (p.downloads || 0), 0);
    console.log(`     [ok] ${packages.length} pacotes MCP encontrados`);
    console.log(`     [stats] Downloads totais/mes: ${totalDownloads.toLocaleString()}`);

    saveJson(OUTPUT_FILE, packages);
    return packages;
  } catch (err) {
    console.warn(`     [error] ${err.message}`);
    const existing = readExistingJson(OUTPUT_FILE);
    if (existing) {
      console.log('     [fallback] usando dados existentes.');
      return existing;
    }
    return [];
  }
}

const __filename = fileURLToPath(import.meta.url);
const isEntryPoint = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isEntryPoint) {
  collect()
    .then(packages => console.log(`\nTotal: ${packages.length} pacotes MCP`))
    .catch(err => {
      console.error('Erro fatal no coletor MCP:', err.message);
      process.exit(1);
    });
}
