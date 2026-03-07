import { readdir, stat, readFile, writeFile } from 'fs/promises';
import path from 'path';

const snapshot = async () => {
  const workspacePath = path.resolve('workspace');

  try {
    await stat(workspacePath);
  } catch {
    throw new Error('FS operation failed');
  }

  const entries = [];

  const scan = async (currentPath) => {
    const items = await readdir(currentPath);

    for (const item of items) {
      const fullPath = path.join(currentPath, item);
      const stats = await stat(fullPath);

      const relativePath = path.relative(workspacePath, fullPath);

      if (stats.isDirectory()) {
        entries.push({
          path: relativePath,
          type: 'directory',
        });

        await scan(fullPath);
      } else {
        const fileBuffer = await readFile(fullPath);

        entries.push({
          path: relativePath,
          type: 'file',
          size: stats.size,
          content: fileBuffer.toString('base64'),
        });
      }
    }
  };

  await scan(workspacePath);

  const snapshotData = {
    rootPath: workspacePath,
    entries,
  };

  const snapshotPath = path.join(workspacePath, 'snapshot.json');

  await writeFile(snapshotPath, JSON.stringify(snapshotData, null, 2));
};

await snapshot();
