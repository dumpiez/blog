#!/usr/bin/env node
/**
 * Create a new article.
 *
 * Usage:
 *   npm run add_article "My article title"
 *   npm run add_article -- "My article title"
 *
 * You will be asked for a short description.
 * The file is created in src/content/posts/ as slug.md and is then opened in
 * $VISUAL / $EDITOR (or VS Code, if available).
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
const postsDir = join(root, 'src', 'content', 'posts');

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

async function main() {
  const fromArgs = process.argv.slice(2).join(' ').trim();

  const prompter = createPrompter();

  try {
    let title = fromArgs;

    while (!title) {
      const answer = await prompter.ask('Article title (required): ');

      if (answer === undefined) {
        throw new Error('No title received (stdin closed).');
      }

      title = answer.trim();
      if (!title) console.log('A title is required — please try again.');
    }

    const descriptionAnswer = (await prompter.ask('Description (optional): ') ?? '').trim();

    const description = descriptionAnswer;

    const now = new Date();
    const dateTime = format(now, "yyyy-MM-dd'T'HH:mm:ss");
    const slug = slugify(title, { lower: true, strict: true }) || 'article';

    await mkdir(postsDir, { recursive: true });

    let filePath = join(postsDir, `${slug}.md`);
    let counter = 2;

    while (await fileExists(filePath)) {
      filePath = join(postsDir, `${slug}-${counter}.md`);
      counter += 1;
    }

    const lines = [
      '---',
      `title: ${quoteYaml(title)}`,
      `date: ${dateTime}`,
    ];

    if (description) lines.push(`description: ${quoteYaml(description)}`);

    lines.push('draft: false', '---', '', '');

    await writeFile(filePath, lines.join('\n'), 'utf8');

    console.log(`\n✓ Created article: ${relative(root, filePath)}`);
    openInEditor(filePath);
  } finally {
    prompter.close();
  }
}

main().catch((error) => {
  console.error(`\n✗ Failed to create article: ${error?.message ?? error}`);
  process.exitCode = 1;
});
