import fs from "node:fs/promises";

const SAMPLE_SIZE = 1024;

function utf16Encoding(buffer: Buffer): "le" | "be" | null {
  if (buffer.length < 2) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xfe) return "le";
  if (buffer[0] === 0xfe && buffer[1] === 0xff) return "be";
  return null;
}

export function isBinaryBuffer(buffer: Buffer): boolean {
  if (utf16Encoding(buffer)) return false;

  const sample = buffer.subarray(0, SAMPLE_SIZE);
  if (sample.length === 0) return false;

  let nonPrintableCount = 0;
  for (const byte of sample) {
    if (byte === 0) return true;
    if ((byte < 32 && byte !== 9 && byte !== 10 && byte !== 13) || byte === 127) {
      nonPrintableCount++;
    }
  }
  return nonPrintableCount / sample.length > 0.1;
}

export function decodeText(buffer: Buffer): string {
  const encoding = utf16Encoding(buffer);
  if (!encoding) return buffer.toString("utf8");

  const body = Buffer.from(buffer.subarray(2, buffer.length - (buffer.length % 2)));
  return (encoding === "be" ? body.swap16() : body).toString("utf16le");
}

export async function isBinaryFile(filePath: string): Promise<boolean> {
  let fileHandle: fs.FileHandle | null = null;
  try {
    fileHandle = await fs.open(filePath, "r");
    const buffer = Buffer.alloc(SAMPLE_SIZE);
    const { bytesRead } = await fileHandle.read(buffer, 0, SAMPLE_SIZE, 0);
    return isBinaryBuffer(buffer.subarray(0, bytesRead));
  } catch {
    return false;
  } finally {
    await fileHandle?.close();
  }
}
