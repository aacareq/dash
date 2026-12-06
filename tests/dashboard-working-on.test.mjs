import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const flush = (ms = 60) => new Promise(resolve => setTimeout(resolve, ms));
const jsonResponse = (data, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => data,
  text: async () => JSON.stringify(data)
});

function createDashboard({ storage = {}, fetchImpl = async () => jsonResponse({}) } = {}) {
  const errors = [];
  const requests = [];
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
        set fillStyle(value) {}, set strokeStyle(value) {}, set lineWidth(value) {}, set globalAlpha(value) {}, set shadowBlur(value) {}, set shadowColor(value) {}
      });
      window.fetch = async (url, options = {}) => {
        const request = { url: String(url), options, method: String(options.method || 'GET').toUpperCase() };
        requests.push(request);
        return fetchImpl(request.url, options, request);
      };
      window.requestAnimationFrame = callback => {
        const id = setTimeout(() => callback(Date.now()), 0);
        id.unref?.();
        return id;
      };
      window.cancelAnimationFrame = id => clearTimeout(id);
      const unrefTimer = fn => (...args) => { const id = fn(...args); id.unref?.(); return id; };
      window.setInterval = unrefTimer(window.setInterval.bind(window));
      window.setTimeout = unrefTimer(window.setTimeout.bind(window));
    }
  });
  return { dom, window: dom.window, errors, requests };
}

test('Google Tasks supports choosing lists, loading another page, and rendering provider text safely', async t => {
  const hostileTitle = '<img src=x onerror="window.__taskXss=1">';
  const hostileNotes = '<svg onload="window.__taskXss=2">private note</svg>';
  const calls = [];
  const fetchImpl = async (url, options, request) => {
    const target = new URL(url);
    calls.push({ target, ...request });
    if (target.pathname.endsWith('/users/@me/lists')) {
      return jsonResponse({ items: [
        { id: 'personal', title: 'Personal' },
        { id: 'work', title: '<img src=x onerror="window.__listXss=1"> Work' }
      ] });
    }
    if (target.pathname.endsWith('/lists/personal/tasks') && request.method === 'GET') {
      if (target.searchParams.get('pageToken') === 'next-page') {
        return jsonResponse({ items: [{ id: 'task-2', title: 'Second page task', status: 'needsAction' }] });
      }
      return jsonResponse({
        items: [{ id: 'task-1', title: hostileTitle, notes: hostileNotes, status: 'needsAction' }],
        nextPageToken: 'next-page'
      });
    }
    if (target.pathname.endsWith('/lists/work/tasks') && request.method === 'GET') {
      return jsonResponse({ items: [{ id: 'work-task', title: 'Work task', status: 'needsAction' }] });
    }
    if (target.pathname.endsWith('/lists/work/tasks') && request.method === 'POST') return jsonResponse({ id: 'created-task' }, 201);
    throw new Error(`Unexpected Google Tasks request: ${request.method} ${url}`);
  };
  const { dom, window, errors } = createDashboard({
    storage: { 'dash-google-token': 'test-token' },
    fetchImpl
  });
  t.after(() => dom.window.close());
  await flush();

  const selector = window.document.querySelector('#gtasks-list-select');
  const taskList = window.document.querySelector('#gtasks-list');
  const loadButton = window.document.querySelector('#gtasks-load');
  const moreButton = window.document.querySelector('#gtasks-load-more');
  assert.ok(selector);
  assert.equal(selector.disabled, true, 'task lists are not selectable until loaded');
  loadButton.click();
  await flush();

  assert.equal(selector.options.length, 2);
  assert.equal(selector.value, 'personal', 'the first list is a useful default');
  assert.equal(selector.options[1].textContent, '<img src=x onerror="window.__listXss=1"> Work', 'remote list titles are rendered as text');
  assert.equal(taskList.querySelectorAll('img, svg').length, 0, 'remote task title and notes cannot create markup');
  assert.ok(taskList.textContent.includes(hostileTitle));
  assert.ok(taskList.textContent.includes(hostileNotes));
  assert.equal(moreButton.hidden, false, 'a next-page control appears when Google returns a page token');
  assert.equal(window.__taskXss, undefined);
  assert.equal(window.__listXss, undefined);

  moreButton.click();
  await flush();
  assert.equal(taskList.querySelectorAll('.task-item').length, 2);
  assert.ok(taskList.textContent.includes('Second page task'));
  assert.equal(moreButton.hidden, true, 'the next-page control disappears after the last page');
  const pageTwoRequest = calls.find(call => call.target.searchParams.get('pageToken') === 'next-page');
  assert.ok(pageTwoRequest, 'the next page token is sent to Google');
  assert.equal(pageTwoRequest.target.searchParams.get('maxResults'), '100');

  selector.value = 'work';
  selector.dispatchEvent(new window.Event('change', { bubbles: true }));
  await flush();
  assert.equal(taskList.querySelectorAll('.task-item').length, 1, 'changing lists loads that list');
  assert.ok(taskList.textContent.includes('Work task'));
  assert.match(window.document.querySelector('#gtasks-status').textContent, /Work/);

  const titleInput = window.document.querySelector('#gtasks-new-title');
  titleInput.value = 'Add to work list';
  window.document.querySelector('#gtasks-add-form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  await flush();
  const created = calls.find(call => call.method === 'POST');
  assert.ok(created);
  assert.match(created.target.pathname, /\/lists\/work\/tasks$/);
  assert.deepEqual(JSON.parse(created.options.body), { title: 'Add to work list' });
  assert.equal(titleInput.value, '');
  assert.deepEqual(errors, [], `page errors: ${errors.join('; ')}`);
});

test('Google Tasks restores checkbox state and reports failed updates', async t => {
  const fetchImpl = async (url, options, request) => {
    const target = new URL(url);
    if (target.pathname.endsWith('/users/@me/lists')) return jsonResponse({ items: [{ id: 'personal', title: 'Personal' }] });
    if (target.pathname.endsWith('/lists/personal/tasks') && request.method === 'GET') {
      return jsonResponse({ items: [{ id: 'task-1', title: 'Keep me open', status: 'needsAction' }] });
    }
    if (request.method === 'PATCH') return jsonResponse({ error: { message: 'permission denied' } }, 403);
    throw new Error(`Unexpected Google Tasks request: ${request.method} ${url}`);
  };
  const { dom, window, errors } = createDashboard({ storage: { 'dash-google-token': 'test-token' }, fetchImpl });
  t.after(() => dom.window.close());
  await flush();
  window.document.querySelector('#gtasks-load').click();
  await flush();
  const checkbox = window.document.querySelector('#gtasks-list input[type="checkbox"]');
  assert.ok(checkbox);
  assert.equal(checkbox.checked, false);
  checkbox.click();
  await flush();
  assert.equal(checkbox.checked, false, 'failed update does not leave a false completed state');
  assert.equal(checkbox.disabled, false);
  assert.match(window.document.querySelector('#gtasks-status').textContent, /403/);
  assert.deepEqual(errors, [], `page errors: ${errors.join('; ')}`);
});

test('Google Calendar renders untrusted event summaries as text', async t => {
  const hostileSummary = '<img src=x onerror="window.__calendarXss=1">';
  const fetchImpl = async url => {
    assert.match(url, /calendar\/v3\/calendars\/primary\/events/);
    return jsonResponse({ items: [{ summary: hostileSummary, start: { dateTime: '2026-12-06T09:00:00Z' } }] });
  };
  const { dom, window, errors } = createDashboard({ storage: { 'dash-google-token': 'test-token' }, fetchImpl });
  t.after(() => dom.window.close());
  await flush();
  window.document.querySelector('#gcal-load').click();
  await flush();
  const list = window.document.querySelector('#gcal-list');
  assert.equal(list.querySelectorAll('img').length, 0);
  assert.ok(list.textContent.includes(hostileSummary));
  assert.equal(window.__calendarXss, undefined);
  assert.deepEqual(errors, [], `page errors: ${errors.join('; ')}`);
});

test('custom-tool import and localStorage reject unsafe schemes and malformed records', async t => {
  const persisted = [
    { id: 'legacy-js', name: 'Old unsafe', url: 'javascript:alert(1)', tags: ['bad'] },
    { id: 'legacy-safe', name: 'Saved safe', url: 'https://saved.example/', tags: ['saved'] }
  ];
  const { dom, window, errors } = createDashboard({
    storage: {
      'commandos-custom-tools-v1': persisted,
      'commandos-recent-launches-v1': [
        { name: 'Old unsafe recent', url: 'javascript:window.__recentXss=1', tags: [] },
        { name: 'Scratchpad page', url: 'scratchpad.html', tags: [] }
      ]
    }
  });
  t.after(() => dom.window.close());
  await flush();

  let customCards = [...window.document.querySelectorAll('#group-custom .card')];
  assert.equal(customCards.length, 1, 'invalid localStorage records are discarded before rendering');
  assert.equal(customCards[0].querySelector('.card-main').protocol, 'https:');
  const stored = JSON.parse(window.localStorage.getItem('commandos-custom-tools-v1'));
  assert.deepEqual(stored.map(tool => tool.id), ['legacy-safe']);
  const recentCards = [...window.document.querySelectorAll('[data-home-key="recent"] .card')];
  assert.equal(recentCards.length, 1, 'unsafe persisted recent links are removed while local pages survive');
  assert.equal(recentCards[0].querySelector('.card-title').textContent, 'Scratchpad page');
  assert.equal(recentCards[0].querySelector('.card-main').getAttribute('href'), 'scratchpad.html');
  assert.deepEqual(JSON.parse(window.localStorage.getItem('commandos-recent-launches-v1')).map(item => item.url), ['scratchpad.html']);
  assert.equal(window.__recentXss, undefined);

  const config = {
    customTools: [
      { id: 'import-safe', name: 'Safe import', url: 'https://safe.example/path', desc: 'valid', tags: ['safe'] },
      { id: 'import-js', name: 'Script link', url: 'javascript:alert(1)', tags: ['unsafe'] },
      { id: 'import-data', name: 'Data link', url: 'data:text/html,hi', tags: ['unsafe'] },
      { id: 'import-tags', name: 'Malformed tags', url: 'https://tags.example', tags: 'not-an-array' },
      { id: 'import-no-name', url: 'https://missing-name.example', tags: ['invalid'] }
    ]
  };
  const input = window.document.querySelector('#file-import-config');
  Object.defineProperty(input, 'files', {
    configurable: true,
    value: [new window.File([JSON.stringify(config)], 'config.json', { type: 'application/json' })]
  });
  input.dispatchEvent(new window.Event('change', { bubbles: true }));
  await flush(120);

  customCards = [...window.document.querySelectorAll('#group-custom .card')];
  assert.equal(customCards.length, 1, 'only a valid imported tool is rendered');
  assert.equal(customCards[0].querySelector('.card-title').textContent, 'Safe import');
  assert.equal(customCards[0].querySelector('.card-main').protocol, 'https:');
  const imported = JSON.parse(window.localStorage.getItem('commandos-custom-tools-v1'));
  assert.deepEqual(imported.map(tool => tool.id), ['import-safe']);
  assert.match(window.document.querySelector('#toast-container').textContent, /skipped 4 invalid custom tools/i);
  assert.deepEqual(errors, [], `page errors: ${errors.join('; ')}`);
});
