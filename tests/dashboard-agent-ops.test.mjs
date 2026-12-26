import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const flush = (ms = 80) => new Promise(resolve => setTimeout(resolve, ms));

function createDashboard(storage = {}) {
  const errors = [];
  const copied = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', error => errors.push(error.message));
  const dom = new JSDOM(html, {
    url: 'https://example.org/dash/index.html',
    runScripts: 'dangerously',
    virtualConsole,
    beforeParse(window) {
      for (const [key, value] of Object.entries(storage)) {
        window.localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
      }
      window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
      window.Element.prototype.scrollIntoView = () => {};
      window.confirm = () => true;
      window.document.execCommand = () => false;
      window.HTMLDialogElement.prototype.showModal = function showModal() { this.open = true; };
      window.HTMLDialogElement.prototype.close = function close() { this.open = false; };
      window.HTMLCanvasElement.prototype.getContext = () => ({
        clearRect() {}, fillRect() {}, beginPath() {}, arc() {}, ellipse() {}, rect() {}, fill() {}, save() {}, restore() {},
        translate() {}, rotate() {}, scale() {}, setTransform() {}, clip() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {},
        bezierCurveTo() {}, stroke() {}, closePath() {}, createRadialGradient: () => ({ addColorStop() {} }),
        set fillStyle(value) {}, set strokeStyle(value) {}, set lineWidth(value) {}, set globalAlpha(value) {},
        set shadowBlur(value) {}, set shadowColor(value) {}
      });
      window.fetch = async () => ({ ok: true, status: 200, json: async () => ({}), text: async () => '' });
      window.requestAnimationFrame = callback => {
        const id = setTimeout(() => callback(Date.now()), 0);
        id.unref?.();
        return id;
      };
      window.cancelAnimationFrame = id => clearTimeout(id);
      const unrefTimer = fn => (...args) => { const id = fn(...args); id.unref?.(); return id; };
      window.setInterval = unrefTimer(window.setInterval.bind(window));
      window.setTimeout = unrefTimer(window.setTimeout.bind(window));
      try {
        Object.defineProperty(window.navigator, 'clipboard', {
          configurable: true,
          value: { writeText: async text => { copied.push(String(text)); } }
        });
      } catch (error) { /* copyText has a textarea fallback in the page */ }
    }
  });
  return { dom, window: dom.window, errors, copied };
}

const missionCard = (doc, titlePart) => [...doc.querySelectorAll('.mission-card')]
  .find(card => card.querySelector('h3')?.textContent.includes(titlePart));

test('Agent Ops is the default view and legacy clusters remain grouped/one tap away', async t => {
  const { dom, window, errors } = createDashboard();
  t.after(() => dom.window.close());
  await flush();

  const doc = window.document;
  assert.match(doc.querySelector('.brand span').textContent, /DashOS-v1\.24\.0/);
  const agentOps = doc.querySelector('[data-home-key="agentops"]');
  assert.ok(agentOps, 'Agent Ops section renders by default');
  assert.equal(agentOps.classList.contains('is-hidden'), false);
  assert.ok(agentOps.querySelectorAll('.mission-card').length >= 2, 'seeded example missions render on the board');
  assert.ok(doc.querySelector('#cnt-agentops').textContent !== '0', 'Agent Ops count is populated');

  for (const key of ['agentops', 'launchpad', 'agentscode', 'inferenceinfra', 'createpublish', 'libraryresearch']) {
    assert.ok(doc.querySelector(`.nav-btn[data-section="${key}"]`), `primary nav exists for ${key}`);
  }
  assert.ok(doc.querySelector('#cluster-browser details, details#cluster-browser'), 'collapsed A-Z cluster browser exists');
  assert.ok(doc.querySelector('#cluster-browser [data-section="video"]'), 'legacy Video cluster button is preserved in the browser');

  doc.querySelector('[data-section="inferenceinfra"]').click();
  await flush();
  assert.equal(doc.querySelector('#group-inference').classList.contains('is-hidden'), false, 'Inference & Infra shows Inference');
  assert.equal(doc.querySelector('#group-codingagents').classList.contains('is-hidden'), true, 'Inference & Infra hides Coding Agents');

  doc.querySelector('#cluster-browser [data-section="video"]').click();
  await flush();
  assert.equal(doc.querySelector('#group-video').classList.contains('is-hidden'), false, 'legacy cluster browser still opens the exact cluster');
  assert.deepEqual(errors, [], `page errors: ${errors.join('; ')}`);
});

test('missions can be created, searched, copied as a dispatch prompt, and only ship when the rubric passes', async t => {
  const { dom, window, errors, copied } = createDashboard();
  t.after(() => dom.window.close());
  await flush();
  const doc = window.document;
  const hostileTitle = 'Ship <img src=x onerror="window.__agentOpsXss=1"> safely';

  doc.querySelector('[data-agentop-action="new-mission"]').click();
  await flush();
  assert.equal(doc.getElementById('modal-agent-mission').open, true);

  doc.getElementById('agent-mission-name').value = hostileTitle;
  doc.getElementById('agent-mission-agent').value = 'Antigravity';
  doc.getElementById('agent-mission-status').value = 'review';
  doc.getElementById('agent-mission-repo').value = 'aacareq/dash';
  doc.getElementById('agent-mission-spec').value = 'Goal: ship the change with evidence.\nAcceptance: tests pass and the diff is scoped.';
  doc.getElementById('agent-mission-skills').value = 'spec-writing, evals, rubrics';
  doc.getElementById('agent-mission-eval').value = '- [x] Tests pass\n- [ ] Evidence linked';
  doc.getElementById('agent-mission-notes').value = '<svg onload="window.__agentOpsXss=2">needs review</svg>';
  doc.getElementById('agent-mission-form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  await flush();

  assert.equal(doc.getElementById('modal-agent-mission').open, false);
  const card = missionCard(doc, 'Ship <img');
  assert.ok(card, 'created mission renders');
  assert.equal(card.querySelectorAll('img, svg').length, 0, 'mission title/notes render as text, not markup');
  assert.equal(window.__agentOpsXss, undefined);
  assert.ok(card.textContent.includes('spec-writing'));
  const stored = JSON.parse(window.localStorage.getItem('dash-agent-ops-v1'));
  assert.ok(stored.some(mission => mission.title === hostileTitle && mission.agent === 'Antigravity'), 'mission persists locally');

  const shipButton = () => card.querySelector('[data-mission-action="ship"]');
  assert.equal(shipButton().disabled, true, 'ship is gated while a rubric item is open');

  [...card.querySelectorAll('[data-mission-action="copy"]')][0].click();
  await flush();
  assert.ok(copied.some(text => text.includes('DISPATCH') || text.includes('EVAL RUBRIC') || text.includes('Ship <img')), 'dispatch prompt copies spec + rubric');
  assert.ok(copied.some(text => text.includes('Tests pass') && text.includes('Evidence linked')), 'dispatch prompt includes every rubric item');

  const remaining = card.querySelector('[data-mission-eval-toggle][data-eval-index="1"]');
  remaining.checked = true;
  remaining.dispatchEvent(new window.Event('change', { bubbles: true }));
  await flush();
  const updatedCard = missionCard(doc, 'Ship <img');
  assert.equal(updatedCard.querySelector('[data-mission-action="ship"]').disabled, false, 'ship enables after the rubric is green');
  updatedCard.querySelector('[data-mission-action="ship"]').click();
  await flush();
  const shippedCard = missionCard(doc, 'Ship <img');
  assert.equal(shippedCard.querySelector('.mission-status-select').value, 'shipped');
  assert.equal(JSON.parse(window.localStorage.getItem('dash-agent-ops-v1')).find(mission => mission.title === hostileTitle).status, 'shipped');

  const search = doc.getElementById('global-search');
  search.value = 'rubrics';
  search.dispatchEvent(new window.Event('input', { bubbles: true }));
  await flush();
  assert.equal(missionCard(doc, 'Ship <img').classList.contains('is-filtered'), false, 'global search finds missions by skill/rubric text');
  assert.deepEqual(errors, [], `page errors: ${errors.join('; ')}`);
});

test('fleet status imports Antigravity-style JSON and Claude Code JSONL transcripts locally', async t => {
  const { dom, window, errors } = createDashboard({ 'dash-agent-ops-v1': [] });
  t.after(() => dom.window.close());
  await flush();
  const doc = window.document;
  assert.equal(doc.querySelector('[data-home-key="agentops"]').classList.contains('is-hidden'), false, 'empty Agent Ops board stays visible for first use');

  doc.querySelector('[data-agentop-action="import-fleet"]').click();
  await flush();
  assert.equal(doc.getElementById('modal-agent-import').open, true);

  doc.getElementById('agent-fleet-json').value = JSON.stringify({
    generatedAt: '2026-12-25T18:00:00Z',
    sessions: [{
      agent: 'Antigravity',
      name: 'dash-swarm',
      model: 'gemini-3-pro',
      status: 'running',
      task: '<svg onload="window.__fleetXss=1">Coordinate the swarm</svg>',
      cwd: '/Users/me/code/dash',
      branch: 'arena/swarm',
      updatedAt: '2026-12-25T17:59:00Z'
    }]
  });
  doc.getElementById('agent-fleet-parse').click();
  await flush();

  let fleetCards = [...doc.querySelectorAll('.fleet-card')];
  assert.equal(fleetCards.length, 1);
  assert.ok(fleetCards[0].textContent.includes('Antigravity'));
  assert.ok(fleetCards[0].textContent.includes('dash-swarm'));
  assert.equal(fleetCards[0].querySelectorAll('svg, img').length, 0, 'imported fleet text renders safely');
  assert.equal(window.__fleetXss, undefined);
  assert.equal(JSON.parse(window.localStorage.getItem('dash-agent-fleet-v1')).sessions.length, 1);

  const jsonl = [
    JSON.stringify({ type: 'user', sessionId: 'session-123', cwd: '/Users/me/code/dash', gitBranch: 'main', timestamp: '2026-12-25T18:00:00Z', message: { role: 'user', content: 'Fix the failing test' } }),
    JSON.stringify({ type: 'assistant', sessionId: 'session-123', cwd: '/Users/me/code/dash', gitBranch: 'main', timestamp: '2026-12-25T18:01:00Z', message: { model: 'claude-sonnet', content: [{ type: 'text', text: 'Working on it' }, { type: 'tool_use', name: 'Bash', input: { command: 'npm test' } }], usage: { input_tokens: 10, output_tokens: 5 } } })
  ].join('\n');
  doc.getElementById('agent-fleet-json').value = jsonl;
  doc.getElementById('agent-fleet-parse').click();
  await flush();

  fleetCards = [...doc.querySelectorAll('.fleet-card')];
  assert.equal(fleetCards.length, 1);
  assert.ok(fleetCards[0].textContent.includes('Claude Code'));
  assert.ok(fleetCards[0].textContent.includes('dash'));
  assert.ok(fleetCards[0].textContent.includes('claude-sonnet'));
  assert.ok(fleetCards[0].textContent.includes('Fix the failing test'));
  assert.ok(fleetCards[0].textContent.includes('Last tool: Bash'));
  assert.ok(!fleetCards[0].textContent.includes('npm test'), 'transcript commands are not copied into the fleet card');
  assert.ok(fleetCards[0].textContent.includes('15'), 'transcript token usage is summarized');
  assert.deepEqual(errors, [], `page errors: ${errors.join('; ')}`);
});

test('command palette jumps to tools and missions, and missions drag between columns', async t => {
  const { dom, window, errors } = createDashboard();
  t.after(() => dom.window.close());
  await flush();
  const doc = window.document;
  const palette = doc.getElementById('modal-command-palette');
  const paletteInput = doc.getElementById('palette-input');
  const paletteKey = () => window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
  const setPaletteQuery = async value => {
    paletteInput.value = value;
    paletteInput.dispatchEvent(new window.Event('input', { bubbles: true }));
    await flush(30);
  };
  const pressPaletteKey = key => paletteInput.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  const activeTitle = () => doc.querySelector('.palette-item.is-active .palette-item-title')?.textContent;

  assert.equal(palette.open, false);
  paletteKey();
  await flush(30);
  assert.equal(palette.open, true, 'Ctrl+K opens the command palette');
  assert.ok(doc.querySelectorAll('.palette-item').length > 0, 'palette lists actions, missions, and tools');
  assert.equal(activeTitle(), 'New mission');

  await setPaletteQuery('scratchpad');
  assert.match(activeTitle(), /Scratchpad/);
  pressPaletteKey('ArrowDown');
  pressPaletteKey('ArrowUp');
  assert.match(activeTitle(), /Scratchpad/, 'arrow keys move the active result and back');
  pressPaletteKey('Enter');
  await flush(30);
  assert.equal(palette.open, false, 'selecting a result closes the palette');
  assert.equal(doc.getElementById('modal-scratchpad').open, true, 'palette opens the Scratchpad tool in place');
  doc.getElementById('modal-scratchpad').close();

  const missionTitle = doc.querySelector('[data-mission-id="example-spec-to-ship"] h3').textContent;
  paletteKey();
  await flush(30);
  await setPaletteQuery(missionTitle.split(' ').slice(-2).join(' '));
  assert.equal(activeTitle(), missionTitle);
  pressPaletteKey('Enter');
  await flush(30);
  assert.equal(palette.open, false);
  const jumped = doc.querySelector('[data-mission-id="example-spec-to-ship"]');
  assert.ok(jumped.classList.contains('is-flash'), 'jumped-to mission card flashes');
  assert.equal(doc.querySelector('[data-home-key="agentops"]').classList.contains('is-hidden'), false);

  // Drag the seeded running mission to Review, then confirm the ship gate blocks Shipped.
  const fireDrag = (target, type, missionId) => {
    const event = new window.Event(type, { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'dataTransfer', { value: { setData() {}, getData: () => missionId || '', effectAllowed: '', dropEffect: '' } });
    target.dispatchEvent(event);
  };
  const dragCard = doc.querySelector('[data-mission-id="example-spec-to-ship"]');
  assert.equal(dragCard.draggable, true, 'mission cards are draggable');
  fireDrag(dragCard.querySelector('h3'), 'dragstart', 'example-spec-to-ship');
  const reviewColumn = doc.querySelector('[data-mission-status-column="review"]');
  fireDrag(reviewColumn, 'dragover', 'example-spec-to-ship');
  assert.equal(reviewColumn.classList.contains('is-drop-target'), true, 'column highlights as a drop target');
  fireDrag(reviewColumn, 'drop', 'example-spec-to-ship');
  await flush(30);
  let stored = JSON.parse(window.localStorage.getItem('dash-agent-ops-v1'));
  assert.equal(stored.find(mission => mission.id === 'example-spec-to-ship').status, 'review');
  assert.ok(doc.querySelector('[data-mission-status-column="review"] [data-mission-id="example-spec-to-ship"]'), 'card renders in the Review column after the drop');

  const draggedAgain = doc.querySelector('[data-mission-id="example-spec-to-ship"]');
  fireDrag(draggedAgain.querySelector('h3'), 'dragstart', 'example-spec-to-ship');
  fireDrag(doc.querySelector('[data-mission-status-column="shipped"]'), 'drop', 'example-spec-to-ship');
  await flush(30);
  stored = JSON.parse(window.localStorage.getItem('dash-agent-ops-v1'));
  assert.equal(stored.find(mission => mission.id === 'example-spec-to-ship').status, 'review', 'ship gate blocks dragging into Shipped with an incomplete rubric');
  assert.deepEqual(errors, [], `page errors: ${errors.join('; ')}`);
});
