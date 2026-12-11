#!/usr/bin/env node
/**
 * Zero-dependency structural validator for thymer-skills.
 * Checks:
 *   1. YAML frontmatter (name matches dir, description non-empty)
 *   2. SKILL.md line-count budget (< 250 lines)
 *   3. Placeholder text check (TODO/TBD/FIXME/Lorem ipsum)
 *   4. Relative Markdown link resolution across all .md files
 *   5. JSON validity across all manifests and templates
 *   6. thymer-plugin.json schema & 3-part semver constraints
 *   7. Starter template JS syntax + no constructor() override + no import statements
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");
const SKILLS_DIR = path.join(ROOT, "skills");
const MAX_SKILL_LINES = 250;

const errors = [];
const warnings = [];
const lineCounts = [];

function walk(dir, filterFn) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full, filterFn));
    } else if (!filterFn || filterFn(full)) {
      results.push(full);
    }
  }
  return results;
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (m) fields[m[1]] = m[2].trim();
  }
  return fields;
}

// 1 & 2. Validate every skill directory
const skillDirs = fs
  .readdirSync(SKILLS_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

if (skillDirs.length === 0) {
  errors.push("No skill directories found under skills/");
}

for (const dirName of skillDirs) {
  const skillFile = path.join(SKILLS_DIR, dirName, "SKILL.md");
  if (!fs.existsSync(skillFile)) {
    errors.push(`Missing SKILL.md in skills/${dirName}`);
    continue;
  }
  const content = fs.readFileSync(skillFile, "utf8");
  const lines = content.split(/\r?\n/).length;
  lineCounts.push({ skill: dirName, lines });

  if (lines >= MAX_SKILL_LINES) {
    errors.push(`skills/${dirName}/SKILL.md has ${lines} lines (limit < ${MAX_SKILL_LINES})`);
  }

  const fm = parseFrontmatter(content);
  if (!fm) {
    errors.push(`skills/${dirName}/SKILL.md is missing valid YAML frontmatter`);
  } else {
    if (fm.name !== dirName) {
      errors.push(`skills/${dirName}/SKILL.md frontmatter name "${fm.name}" does not match folder "${dirName}"`);
    }
    if (!fm.description || fm.description.length < 30) {
      errors.push(`skills/${dirName}/SKILL.md has missing or too-short description`);
    }
    if (!/use when/i.test(fm.description || "")) {
      warnings.push(`skills/${dirName}/SKILL.md description does not contain "Use when"`);
    }
  }
}

// 3 & 4. Check all markdown files for broken relative links and placeholder text
const mdFiles = walk(ROOT, (p) => p.endsWith(".md"));
const placeholderRegex = /\b(TODO|TBD|FIXME|Lorem ipsum)\b/;
const mdLinkRegex = /\[[^\]]*\]\(([^)]+)\)/g;

for (const mdFile of mdFiles) {
  const relFile = path.relative(ROOT, mdFile);
  const content = fs.readFileSync(mdFile, "utf8");

  if (placeholderRegex.test(content)) {
    errors.push(`Placeholder text found in ${relFile}`);
  }

  // Strip line-anchored fenced code blocks and inline code spans before checking links
  const withoutCode = content
    .replace(/^[ \t]*```[^\n]*\n[\s\S]*?^[ \t]*```[ \t]*$/gm, "")
    .replace(/`+[^`\n]+`+/g, "");
  let match;
  while ((match = mdLinkRegex.exec(withoutCode)) !== null) {
    const rawTarget = match[1].trim().split(/\s+/)[0];
    if (/^(https?:|mailto:|#)/.test(rawTarget)) continue;
    const cleanTarget = rawTarget.split("#")[0];
    if (!cleanTarget) continue;
    const resolved = path.resolve(path.dirname(mdFile), cleanTarget);
    if (!fs.existsSync(resolved)) {
      errors.push(`Broken relative link in ${relFile}: (${rawTarget})`);
    }
  }
}

// 5 & 6. Validate all JSON files and thymer-plugin.json schemas
const jsonFiles = walk(ROOT, (p) => p.endsWith(".json"));
for (const jf of jsonFiles) {
  const rel = path.relative(ROOT, jf);
  let data;
  try {
    data = JSON.parse(fs.readFileSync(jf, "utf8"));
  } catch (err) {
    errors.push(`Invalid JSON in ${rel}: ${err.message}`);
    continue;
  }

  if (path.basename(jf) === "thymer-plugin.json") {
    for (const key of ["id", "name", "author", "version", "type", "files"]) {
      if (!(key in data)) errors.push(`${rel}: missing required key "${key}"`);
    }
    if (data.version && !/^\d+\.\d+\.\d+$/.test(data.version)) {
      errors.push(`${rel}: version "${data.version}" must be 3-part semver without suffix`);
    }
    if (data.type && !["global", "collection"].includes(data.type)) {
      errors.push(`${rel}: invalid type "${data.type}"`);
    }
    if (!data.files?.config) {
      errors.push(`${rel}: files.config is required`);
    } else {
      for (const fKey of ["config", "js", "css"]) {
        const fVal = data.files[fKey];
        if (fVal && !/^https?:/.test(fVal)) {
          const clean = fVal.split("?")[0];
          const target = path.resolve(path.dirname(jf), clean);
          if (!fs.existsSync(target)) {
            errors.push(`${rel}: files.${fKey} ("${fVal}") does not resolve`);
          }
        }
      }
    }
  }
}

// 7. Validate starter template JS files
const templateJsFiles = walk(path.join(SKILLS_DIR, "thymer-plugin-dev", "templates"), (p) =>
  p.endsWith(".js")
);
for (const jsFile of templateJsFiles) {
  const rel = path.relative(ROOT, jsFile);
  const src = fs.readFileSync(jsFile, "utf8");
  try {
    execFileSync(process.execPath, ["--check", jsFile], { stdio: "pipe" });
  } catch (err) {
    errors.push(`JS syntax error in ${rel}: ${err.stderr?.toString() || err.message}`);
  }
  if (/\bconstructor\s*\(/.test(src)) {
    errors.push(`${rel}: must not override constructor()`);
  }
  if (/^\s*import\s+/m.test(src)) {
    errors.push(`${rel}: paste-in template must not contain import statements`);
  }
  if (!/\bonLoad\s*\(/.test(src) || !/\bonUnload\s*\(/.test(src)) {
    errors.push(`${rel}: must define both onLoad() and onUnload()`);
  }
}

console.log("=== thymer-skills Validation Report ===");
console.log("SKILL.md line counts:");
for (const { skill, lines } of lineCounts) {
  console.log(`  - ${skill}: ${lines} lines (budget < ${MAX_SKILL_LINES})`);
}
if (warnings.length > 0) {
  console.log("\nWarnings:");
  for (const w of warnings) console.log(`  ! ${w}`);
}
if (errors.length > 0) {
  console.error("\nErrors:");
  for (const e of errors) console.error(`  x ${e}`);
  process.exit(1);
}
console.log("\nAll checks passed.");
