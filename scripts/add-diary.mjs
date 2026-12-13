#!/usr/bin/env node
/**
 * Create a new diary entry.
 *
 * Usage:
 *   npm run add_diary
 *   npm run add_diary "A title for today"
 *   npm run add_diary -- "A title for today"
 *
 * The file is created in src/content/daily/ as YYYY-MM-DD-slug.md and is then
 * opened in $VISUAL / $EDITOR (or VS Code, if available).
 */
import { spawn, spawnSync } from 'node:child_process';
import { constants } from 'node:fs';
import { access, mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { format } from 'date-fns';
import slugify from 'slugify';
import { createPrompter } from './prompt.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dailyDir = join(root, 'src', 'content', 'daily');

async function fileExists(path) {
  try {
    await access(path, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

function quoteYaml(value) {
  return JSON.stringify(value);
}

function resolveEditor() {
  const configured = process.env.VISUAL || process.env.EDITOR;
  if (configured) return configured;

  const check = spawnSync('code', ['--version'], { stdio: 'ignore', shell: true });
  return check.status === 0 ? 'code' : null;
}

function openInEditor(filePath) {
  const editor = resolveEditor();

  if (!editor) {
    console.log('\nNo editor configured. Open the file manually,');
    console.log('or set $EDITOR (e.g. export EDITOR=vim) to open it automatically.');
    return;
  }

  try {
    const child = spawn(`${editor} "${filePath}"`, {
      shell: true,
      stdio: 'inherit',
    });

    child.on('exit', (code) => {
      if (code && code !== 0) {
        console.log(`\nThe editor exited with code ${code}. The file is still at:`);
        console.log(`  ${filePath}`);
      }
    });
  } catch {
    console.log(`\nCould not launch "${editor}". Open the file manually.`);
  }
}

async function askTitle() {
  const prompter = createPrompter();

  try {
    const answer = await prompter.ask('Title (optional, press Enter to skip): ');
    return (answer ?? '').trim();
  } finally {
    prompter.close();
  }
}

async function main() {
  const fromArgs = process.argv.slice(2).join(' ').trim();
  const title = fromArgs || (await askTitle());

  const now = new Date();
  const datePart = format(now, 'yyyy-MM-dd');
  const dateTime = format(now, "yyyy-MM-dd'T'HH:mm:ss");

  const slug = slugify(title, { lower: true, strict: true }) || 'entry';

  await mkdir(dailyDir, { recursive: true });

  let filePath = join(dailyDir, `${datePart}-${slug}.md`);
  let counter = 2;

  while (await fileExists(filePath)) {
    filePath = join(dailyDir, `${datePart}-${slug}-${counter}.md`);
    counter += 1;
  }

  const lines = ['---'];
  if (title) lines.push(`title: ${quoteYaml(title)}`);
  lines.push(`date: ${dateTime}`, 'pinned: false', 'draft: false', '---', '', '');

  await writeFile(filePath, lines.join('\n'), 'utf8');

  console.log(`\n✓ Created diary entry: ${relative(root, filePath)}`);
  openInEditor(filePath);
}

main().catch((error) => {
  console.error(`\n✗ Failed to create diary entry: ${error?.message ?? error}`);
  process.exitCode = 1;
});
