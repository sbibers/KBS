import fs from "fs";
import path from "path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC = path.join(ROOT, "src");
const TARGET_DIRS = ["admin", "components", "hooks", "utils", "api", "context", "pages", "layouts"];
const SOURCE_EXTENSIONS = /\.(ts|tsx|js|jsx)$/;

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(fullPath));
    else if (SOURCE_EXTENSIONS.test(entry.name)) files.push(fullPath);
  }
  return files;
}

function normalizeModulePath(filePath) {
  return path.relative(SRC, filePath).split(path.sep).join("/").replace(SOURCE_EXTENSIONS, "");
}

function importedBy(content, importer, target) {
  const targetFromSrc = normalizeModulePath(target);
  const relative = path.relative(path.dirname(importer), target).split(path.sep).join("/").replace(SOURCE_EXTENSIONS, "");
  const relativeSpecifier = relative.startsWith(".") ? relative : `./${relative}`;
  const specifiers = [`@/${targetFromSrc}`, relativeSpecifier];

  return specifiers.some((specifier) =>
    content.includes(`"${specifier}"`) || content.includes(`'${specifier}'`)
  );
}

const allSourceFiles = walk(SRC);
const targets = TARGET_DIRS.flatMap((dir) => {
  const fullPath = path.join(SRC, dir);
  return fs.existsSync(fullPath) ? walk(fullPath) : [];
});
const contents = new Map(allSourceFiles.map((file) => [file, fs.readFileSync(file, "utf8")]));
const unused = [];
const selfOnly = [];
const used = [];

for (const target of targets) {
  const importers = allSourceFiles.filter((importer) => importedBy(contents.get(importer), importer, target));
  const externalImporters = importers.filter((importer) => importer !== target);
  const relative = path.relative(SRC, target).split(path.sep).join("/");

  if (importers.length === 0) unused.push(relative);
  else if (externalImporters.length === 0) selfOnly.push(relative);
  else used.push({ file: relative, importers: externalImporters.length });
}

process.stdout.write(`${JSON.stringify({ unused, selfOnly, usedCount: used.length }, null, 2)}\n`);
