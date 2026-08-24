import { readFile, writeFile } from "node:fs/promises";
import { basename } from "node:path";

const [migrationPath, outputPath, suppliedName] = process.argv.slice(2);
const query = await readFile(migrationPath, "utf8");
const name = suppliedName ?? basename(migrationPath, ".sql");

await writeFile(
  outputPath,
  JSON.stringify({
    name,
    project_id: "rkmeetagifpbqhbjtaft",
    query,
  }),
);
