import { readdir, stat } from 'fs/promises';
import path from 'path';

const findByExt = async () => {
  const workspacePath = path.resolve('workspace');

  try {
    await stat(workspacePath);
  } catch {
    throw new Error('FS operation failed');
  }

  const args = process.argv;
  const extIndex = args.indexOf('--ext');

  let extension = '.txt';

  if (extIndex !== -1 && args[extIndex + 1]) {
    extension = args[extIndex + 1].startsWith('.')
      ? args[extIndex + 1]
      : `.${args[extIndex + 1]}`;
  }

  const result = [];

  const scan = async (dir) => {
    const items = await readdir(dir);

    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stats = await stat(fullPath);

      if (stats.isDirectory()) {
        await scan(fullPath);
      } else {
        if (path.extname(item) === extension) {
          const relative = path.relative(workspacePath, fullPath);
          result.push(relative);
        }
      }
    }
  };

  await scan(workspacePath);

  result
    .sort((a, b) => a.localeCompare(b))
    .forEach((file) => console.log(file));
};

await findByExt();
