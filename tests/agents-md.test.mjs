import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OVERLAY = 'dot_config/dotfiles-overlay/AGENTS.md';

// Run chezmoi against a copy of the source (optionally with an overlay file) and a fresh home.
function chezmoi(args, { current = {}, overlay } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'dotfiles-agents-'));
  const source = join(root, 'source');
  const home = join(root, 'home');
  try {
    const skip = new Set(['node_modules', '.git', '.worktrees']);
    cpSync(ROOT, source, { recursive: true, filter: (path) => !skip.has(path.split('/').pop()) });
    if (overlay !== undefined) {
      mkdirSync(dirname(join(source, OVERLAY)), { recursive: true });
      writeFileSync(join(source, OVERLAY), overlay);
    }
    for (const [target, content] of Object.entries(current)) {
      mkdirSync(dirname(join(home, target)), { recursive: true });
      writeFileSync(join(home, target), content);
    }
    const config = join(root, 'chezmoi.toml');
    writeFileSync(config, '');
    const result = spawnSync('chezmoi', ['--config', config, '--source', source, '--destination', home, '--persistent-state', join(root, 's'), ...args(home)], {
      env: { ...process.env, HOME: home },
      encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
const cat = (target, options) => chezmoi((home) => ['cat', join(home, target)], options);

test('the global instructions hold the personal core, then the overlay when there is one', () => {
  const core = cat('.agents/AGENTS.md');
  assert.match(core, /^# Global agent instructions\n/);
  assert.match(core, /\*\*Review gates\.\*\*/);
  for (const kept of [/Less is more/, /\*\*Notes\.\*\*/, /Sign every tag/]) assert.match(core, kept);
  // Rules for one step live in that step's skill, so every prompt carries only the every-prompt rules.
  for (const moved of [/test first/i, /config value/i, /sign every commit/i, /PR template/i, /\*\*Waiting\.\*\*/, /monitor/i]) {
    assert.doesNotMatch(core, moved);
  }
  assert.doesNotMatch(core, /Overlay rule/);
  const both = cat('.agents/AGENTS.md', { overlay: '## Work\n\nOverlay rule.\n' });
  assert.ok(both.startsWith(core.trimEnd()), 'core first');
  assert.match(both, /\n\n## Work\n\nOverlay rule\.\n$/);
});

test('Pi and Codex link to the global instructions', () => {
  const managed = chezmoi(() => ['managed', '--include', 'symlinks']);
  assert.match(managed, /^\.pi\/agent\/AGENTS\.md$/m);
  assert.match(managed, /^\.codex\/AGENTS\.md$/m);
  for (const target of ['.pi/agent/AGENTS.md', '.codex/AGENTS.md']) {
    assert.equal(cat(target).trim().endsWith("/.agents/AGENTS.md"), true, target);
  }
});

const IMPORT = '@~/.agents/AGENTS.md';

test('CLAUDE.md imports the global instructions, keeps installer imports and drops old rules', () => {
  const old = '# Global Claude Instructions\n\n## Git Workflow\n- I use Graphite\n\n@RTK.md\n';
  const once = cat('.claude/CLAUDE.md', { current: { '.claude/CLAUDE.md': old } });
  assert.ok(once.startsWith(`${IMPORT}\n`), once);
  assert.match(once, /\n@RTK\.md\n$/);
  assert.doesNotMatch(once, /Graphite/);
  assert.equal(cat('.claude/CLAUDE.md', { current: { '.claude/CLAUDE.md': once } }), once, 'stable');
  const added = cat('.claude/CLAUDE.md', { current: { '.claude/CLAUDE.md': `${once}@OTHER.md\n` } });
  assert.match(added, /\n@RTK\.md\n@OTHER\.md\n$/);
});

test('a fresh CLAUDE.md is only the import', () => {
  assert.equal(cat('.claude/CLAUDE.md'), `${IMPORT}\n`);
});
