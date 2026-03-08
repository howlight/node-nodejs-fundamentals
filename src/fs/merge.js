import { readdir, readFile, writeFile, stat } from 'fs/promises';
import path from 'path';

const merge = async () => {
  const workspacePath = path.resolve('workspace');
  const partsPath = path.join(workspacePath, 'parts');

  try {
    await stat(partsPath);
  } catch {
    throw new Error('FS operation failed');
  }

  const args = process.argv;
  const filesIndex = args.indexOf('--files');

  let files = [];

  if (filesIndex !== -1 && args[filesIndex + 1]) {
    // режим CLI
    files = args[filesIndex + 1].split(',');

    for (const file of files) {
      const filePath = path.join(partsPath, file);

      try {
        await stat(filePath);
      } catch {
        throw new Error('FS operation failed');
      }
    }
  } else {
    // режим автопоиска
    const entries = await readdir(partsPath);

    files = entries
      .filter((file) => path.extname(file) === '.txt')
      .sort((a, b) => a.localeCompare(b));

    if (files.length === 0) {
      throw new Error('FS operation failed');
    }
  }

  let mergedContent = '';

  for (const file of files) {
    const filePath = path.join(partsPath, file);
    const content = await readFile(filePath, 'utf8');
    mergedContent += content;
  }

  const outputPath = path.join(workspacePath, 'merged.txt');

  await writeFile(outputPath, mergedContent);
};

await merge();
