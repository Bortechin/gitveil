import fs from "node:fs/promises";

export async function isBinaryFile(filePath: string): Promise<boolean> {
  let fileHandle: fs.FileHandle | null = null;
  try {
    fileHandle = await fs.open(filePath, "r");
    const buffer = Buffer.alloc(1024);
    const { bytesRead } = await fileHandle.read(buffer, 0, 1024, 0);

    if (bytesRead === 0) {
      return false;
    }

    let nonPrintableCount = 0;
    for (let i = 0; i < bytesRead; i++) {
      const byte = buffer[i];

      if (byte === 0) {
        return true;
      }

      if ((byte < 32 && byte !== 9 && byte !== 10 && byte !== 13) || byte === 127) {
        nonPrintableCount++;
      }
    }

    return nonPrintableCount / bytesRead > 0.1;
  } catch {
    return false;
  } finally {
    if (fileHandle) {
      await fileHandle.close();
    }
  }
}
