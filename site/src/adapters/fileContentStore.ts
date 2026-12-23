import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ContentStore } from '../usecases/catalog';

/** Reads the agents' files from disk; the last commit of a draft tells when it was updated. */
export const fileContentStore = (root: string): ContentStore => ({
  list(folder) {
    const directory = join(root, folder);
    if (!existsSync(directory)) return [];
    return readdirSync(directory, { withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
      .map(({ name }) => ({
        name,
        text: readFileSync(join(directory, name), 'utf8'),
        updatedAt: folder === 'drafts' ? lastCommitTime(directory, name) : undefined,
      }));
  },
});

function lastCommitTime(directory: string, name: string): string | undefined {
  try {
    const time = execFileSync('git', ['log', '-1', '--format=%cI', '--', name], {
      cwd: directory, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
    });
    return time.trim() || undefined;
  } catch {
    return undefined;
  }
}
