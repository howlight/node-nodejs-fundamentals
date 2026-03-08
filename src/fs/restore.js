import { readFile, writeFile, mkdir, stat } from 'fs/promises';
import path from 'path';

const restore = async () => {
  const snapshotPath = path.resolve('snapshot.json');
  const restoreDir = path.resolve('workspace_restored');

  try {
    await stat(snapshotPath);
  } catch {
    throw new Error('FS operation failed');
  }

  try {
    await stat(restoreDir);
    throw new Error('FS operation failed');
  } catch (err) {
    if (err.message === 'FS operation failed') throw err;
  }

  const data = await readFile(snapshotPath, 'utf-8');
  const snapshot = JSON.parse(data);

  await mkdir(restoreDir);

  for (const entry of snapshot.entries) {
    const targetPath = path.join(restoreDir, entry.path);

    if (entry.type === 'directory') {
      await mkdir(targetPath, { recursive: true });
    }

    if (entry.type === 'file') {
      const buffer = Buffer.from(entry.content, 'base64');

      await mkdir(path.dirname(targetPath), { recursive: true });

      await writeFile(targetPath, buffer);
    }
  }
};

await restore();
