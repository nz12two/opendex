#!/usr/bin/env node
/**
 * Wrapper legado — delega para o collector canônico.
 * Use: node scripts/update-ecosystem-data.mjs (pipeline completo)
 * ou:  node scripts/collectors/mcp.mjs
 */
await import('./collectors/mcp.mjs');
