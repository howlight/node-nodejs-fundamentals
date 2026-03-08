import { readFile, stat } from 'fs/promises';
import { createReadStream } from 'fs';
import crypto from 'crypto';

const verify = async () => {
  try {
    await stat('checksums.json');
  } catch {
    throw new Error('FS operation failed');
  }

  const data = await readFile('checksums.json', 'utf8');
  const checksums = JSON.parse(data);

  const calculateHash = (file) => {
    return new Promise((resolve, reject) => {
      const hash = crypto.createHash('sha256');
      const stream = createReadStream(file);

      stream.on('data', (chunk) => hash.update(chunk));
      stream.on('end', () => resolve(hash.digest('hex')));
      stream.on('error', reject);
    });
  };

  for (const [file, expectedHash] of Object.entries(checksums)) {
    try {
      const actualHash = await calculateHash(file);

      if (actualHash === expectedHash) {
        console.log(`${file} — OK`);
      } else {
        console.log(`${file} — FAIL`);
      }
    } catch {
      console.log(`${file} — FAIL`);
    }
  }
};

await verify();
