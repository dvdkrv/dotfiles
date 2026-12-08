import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const SKILLS = join(ROOT, 'dot_agents/skills');
const LINKER = join(ROOT, 'run_after_10-link-claude-skills.sh');

test('every skill is an Agent Skill whose name matches its folder', () => {
  const names = readdirSync(SKILLS);
  assert.ok(names.includes('port-to-pi') && names.includes('learn'), names.join(', '));
  for (const name of names) {
    const text = readFileSync(join(SKILLS, name, 'SKILL.md'), 'utf8');
    const front = text.match(/^---\n([\s\S]*?)\n---\n/);
    assert.ok(front, `${name}: frontmatter`);
    assert.match(front[1], new RegExp(`^name: ${name}$`, 'm'), `${name}: name`);
    assert.match(front[1], /^description: \S.*$/m, `${name}: description`);
  }
});

const WORKFLOW = ['writing-skills', 'design', 'implement', 'open-pr', 'review-pr'];
const MAX_BODY_WORDS = 300;

test('the workflow skills are lean, triggered by their description, and self-contained', () => {
  for (const name of WORKFLOW) {
    const text = readFileSync(join(SKILLS, name, 'SKILL.md'), 'utf8');
    const [, front, body] = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    assert.match(front, /^description: .*\bUse when\b/m, `${name}: says when to use it`);
    const words = body.split(/\s+/).filter(Boolean).length;
    assert.ok(words < MAX_BODY_WORDS, `${name}: ${words} words`);
    assert.doesNotMatch(text, /superpowers|PR template|AGENTS\.md|CLAUDE\.md|repo(?:sitory)?'s instructions/i, name);
    for (const other of WORKFLOW.filter((n) => n !== name)) {
      assert.doesNotMatch(body, new RegExp(`\`${other}\`|\\b${other} skill`, 'i'), `${name} mentions ${other}`);
    }
  }
});

test('skills install to ~/.agents/skills, and the old Pi-only copy is removed', () => {
  const root = mkdtempSync(join(tmpdir(), 'dotfiles-skills-'));
  const home = join(root, 'home');
  mkdirSync(join(home, '.pi/agent/skills/port-to-pi'), { recursive: true });
  const config = join(root, 'chezmoi.toml');
  try {
    spawnSync('touch', [config]);
    const managed = spawnSync('chezmoi', ['--config', config, '--source', ROOT, '--destination', home, '--persistent-state', join(root, 's'), 'managed', '--include', 'files'], { env: { ...process.env, HOME: home }, encoding: 'utf8' });
    assert.equal(managed.status, 0, managed.stderr);
    assert.match(managed.stdout, /^\.agents\/skills\/port-to-pi\/SKILL\.md$/m);
    assert.match(managed.stdout, /^\.agents\/skills\/learn\/SKILL\.md$/m);
    assert.doesNotMatch(managed.stdout, /^\.pi\/agent\/skills\//m);
    assert.match(readFileSync(join(ROOT, '.chezmoiremove'), 'utf8'), /^\.pi\/agent\/skills\/port-to-pi$/m);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('Claude Code gets a link to each skill; its own folders and foreign links are kept', () => {
  const home = mkdtempSync(join(tmpdir(), 'dotfiles-claude-links-'));
  try {
    const agents = join(home, '.agents/skills');
    const claude = join(home, '.claude/skills');
    for (const name of ['a', 'b', 'c']) mkdirSync(join(agents, name), { recursive: true });
    mkdirSync(join(claude, 'own'), { recursive: true });
    mkdirSync(join(claude, 'b'));
    symlinkSync(join(agents, 'gone'), join(claude, 'gone'));
    symlinkSync('/elsewhere/x', join(claude, 'foreign'));
    symlinkSync('/elsewhere/c', join(claude, 'c'));
    const run = () => spawnSync('bash', [LINKER], { env: { ...process.env, HOME: home }, encoding: 'utf8' });
    const first = run();
    assert.equal(first.status, 0, first.stderr);
    assert.equal(readlinkSync(join(claude, 'a')), join(agents, 'a'));
    assert.ok(lstatSync(join(claude, 'b')).isDirectory(), 'a real folder is never replaced');
    assert.match(first.stderr, /b/);
    assert.ok(lstatSync(join(claude, 'own')).isDirectory());
    assert.equal(lstatSync(join(claude, 'gone'), { throwIfNoEntry: false }), undefined, 'a dangling link into ~/.agents/skills is removed');
    assert.equal(readlinkSync(join(claude, 'foreign')), '/elsewhere/x');
    assert.equal(readlinkSync(join(claude, 'c')), '/elsewhere/c', 'a same-name link to elsewhere is kept');
    assert.equal(run().status, 0, 'idempotent');
    assert.equal(readlinkSync(join(claude, 'a')), join(agents, 'a'));
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test('without ~/.agents/skills the linker does nothing', () => {
  const home = mkdtempSync(join(tmpdir(), 'dotfiles-claude-links-'));
  try {
    const result = spawnSync('bash', [LINKER], { env: { ...process.env, HOME: home }, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(existsSync(join(home, '.claude')), false);
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test('open-pr creates drafts and asks only for what was not asked', () => {
  const text = readFileSync(join(SKILLS, 'open-pr/SKILL.md'), 'utf8');
  assert.match(text, /A request to open a PR approves the push and the PR/);
  assert.match(text, /gh pr create --draft/);
  assert.match(text, /ready for review needs its own approval/);
  assert.doesNotMatch(text, /is not approval to push/);
});
