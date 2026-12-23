import { resolve } from 'node:path';
import { fileContentStore } from './adapters/fileContentStore';
import { buildCatalog, type Catalog } from './usecases/catalog';

let built: Catalog | undefined;

/** Composition root: the catalog of the repository's `content/` folder. */
export function siteCatalog(): Catalog {
  if (built && import.meta.env.PROD) return built;
  built = buildCatalog(fileContentStore(resolve(process.cwd(), '../content')));
  for (const path of built.skipped) console.warn(`[content] Skipped, file name breaks the rules in AGENTS.md: ${path}`);
  return built;
}
