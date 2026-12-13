import { stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline';

/**
 * Small queue-based prompter.
 *
 * readline/promises in current Node versions can drop lines when stdin is a
 * pipe (for example in tests or scripts), so we collect `line` events into a
 * queue and resolvers wait for the next one. Works with both a TTY and piped
 * input.
 */
export function createPrompter() {
  const rl = createInterface({
    input: stdin,
    output: stdout,
    terminal: Boolean(stdin.isTTY),
  });

  const queue = [];
  const waiters = [];
  let closed = false;

  rl.on('line', (line) => {
    const waiter = waiters.shift();
    if (waiter) waiter(line);
    else queue.push(line);
  });

  rl.on('close', () => {
    closed = true;
    while (waiters.length > 0) waiters.shift()(undefined);
  });

  return {
    /** Resolves with the next line, or `undefined` when stdin closes. */
    ask(prompt) {
      stdout.write(prompt);

      if (queue.length > 0) return Promise.resolve(queue.shift());
      if (closed) return Promise.resolve(undefined);

      return new Promise((resolve) => waiters.push(resolve));
    },
    close() {
      rl.close();
    },
  };
}
