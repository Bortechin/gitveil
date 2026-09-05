import fs from "node:fs/promises";

/**
 * Detects whether a file is likely binary by inspecting its initial byte header.
 * Checks for null bytes and the proportion of non-printable control characters.
 */
export async function isBinaryFile(filePath: string): Promise<boolean> {
  let fileHandle: fs.FileHandle | null = null;
  try {
    fileHandle = await fs.open(filePath, "r");
    const buffer = Buffer.alloc(1024);
    const { bytesRead } = await fileHandle.read(buffer, 0, 1024, 0);

    if (bytesRead === 0) {
      return false; // Empty file is safe to treat as text
    }

    let nonPrintableCount = 0;
    for (let i = 0; i < bytesRead; i++) {
      const byte = buffer[i];

      // Null byte is a definitive binary indicator
      if (byte === 0) {
        return true;
      }

      // Check for non-printable control characters (excluding \t (9), \n (10), \r (13))
      if ((byte < 32 && byte !== 9 && byte !== 10 && byte !== 13) || byte === 127) {
        nonPrintableCount++;
      }
    }

    // If more than 10% of characters are non-printable, classify as binary
    return nonPrintableCount / bytesRead > 0.1;
  } catch {
    return false;
  } finally {
    if (fileHandle) {
      await fileHandle.close();
    }
  }
}
