import { mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join } from "node:path";

export function attachments(files = []) {
  if (!Array.isArray(files) || files.length > 5) throw Error("Invalid Chat attachments");
  let total = 0;
  return files.map(({name, content}) => {
    if (typeof name !== "string" || !name || name.length > 255 || /[\/\\\x00-\x1f]/.test(name) ||
        typeof content !== "string" || content.includes("\0") || (total += Buffer.byteLength(content)) > 32768)
      throw Error("Invalid Chat attachment");
    return { name, content };
  });
}

export async function download({file, tmpDir}) {
  const [{name, content}] = attachments([file]);
  const ext = name.match(/\.[a-z0-9]{1,12}$/i)?.[0] || ".txt";
  await mkdir(tmpDir, {mode:0o700,recursive:true});
  const path = join(tmpDir,"chat-"+randomUUID()+ext);
  await writeFile(path,content,{flag:"wx", mode:0o600});
  return {path};
}
