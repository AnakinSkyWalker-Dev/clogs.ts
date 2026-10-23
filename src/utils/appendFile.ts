import { formatDate } from "./formatter.ts";

async function nodeModules() {
  const [fs, path] = await Promise.all([
    import(/* @vite-ignore */ "node:fs/promises"),
    import(/* @vite-ignore */ "node:path"),
  ]);
  return { fs, path };
}

async function resolveFilePath(path: string) {
  const { fs, path: nodePath } = await nodeModules();

  if (nodePath.extname(path)) {
    await fs.mkdir(nodePath.dirname(path), { recursive: true });
    return { fs, filePath: path };
  }

  await fs.mkdir(path, { recursive: true });

  const { date } = formatDate();
  const filePath = nodePath.join(path, `${date.replaceAll("/", "-")}.log`);
  return { fs, filePath };
}

export async function appendFileLog(path: string, text: string) {
  const { fs, filePath } = await resolveFilePath(path);
  await fs.appendFile(filePath, `${text}\n`, "utf8");
  return filePath;
}
