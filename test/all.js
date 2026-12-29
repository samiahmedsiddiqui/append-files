'use strict';

const assert = require('node:assert');
const { beforeEach, describe, it } = require('node:test');
const { JSDOM } = require('jsdom');

let appendFiles;
let window;

beforeEach(() => {
  ({ window } = new JSDOM('<!doctype html><html><head></head><body></body></html>'));
  global.document = window.document;
  delete require.cache[require.resolve('../index')];
  appendFiles = require('../index');
});

const scripts = () => Array.from(document.body.querySelectorAll('script'));
const load = (element) => element.dispatchEvent(new window.Event('load'));

describe('appendScripts', () => {
  it('Appends script files given as URLs', () => {
    const added = appendFiles.appendScripts(['/js/a.js', 'https://example.com/b.js']);

    assert.strictEqual(added.length, 2);
    assert.deepStrictEqual(scripts().map((s) => s.getAttribute('src')), ['/js/a.js', 'https://example.com/b.js']);
  });

  it('Sets the optional attributes', () => {
    appendFiles.appendScripts([{
      'url': '/js/a.js',
      'id': 'a',
      'async': true,
      'type': 'module',
      'nonce': 'abc',
      'crossOrigin': 'anonymous',
      'integrity': 'sha384-xyz',
      'referrerPolicy': 'no-referrer',
    }, { 'url': '/js/legacy.js', 'nomodule': true }]);

    const [a, legacy] = scripts();
    assert.strictEqual(a.id, 'a');
    assert.strictEqual(a.async, true);
    assert.strictEqual(a.type, 'module');
    assert.strictEqual(a.getAttribute('nonce'), 'abc');
    assert.strictEqual(a.getAttribute('crossorigin'), 'anonymous');
    assert.strictEqual(a.getAttribute('integrity'), 'sha384-xyz');
    assert.strictEqual(a.getAttribute('referrerpolicy'), 'no-referrer');
    assert.strictEqual(legacy.hasAttribute('nomodule'), true);
  });

  it('Appends inline scripts as text', () => {
    appendFiles.appendScripts([{ 'inline': 'window.x = "<b>";' }]);

    assert.strictEqual(scripts()[0].textContent, 'window.x = "<b>";');
  });

  it('Appends dependent scripts only after their script has loaded, without needing an id', () => {
    const [parent] = appendFiles.appendScripts([{ 'url': '/js/a.js', 'dependentScripts': ['/js/b.js'] }]);

    assert.strictEqual(scripts().length, 1);
    load(parent);
    assert.deepStrictEqual(scripts().map((s) => s.getAttribute('src')), ['/js/a.js', '/js/b.js']);
  });

  it('Loads dependents of dependents in order', () => {
    const [a] = appendFiles.appendScripts([{
      'url': '/js/a.js',
      'dependentScripts': [{ 'url': '/js/b.js', 'dependentScripts': ['/js/c.js'] }],
    }]);

    load(a);
    assert.strictEqual(scripts().length, 2);
    load(scripts()[1]);
    assert.deepStrictEqual(scripts().map((s) => s.getAttribute('src')), ['/js/a.js', '/js/b.js', '/js/c.js']);
  });

  it('Appends the dependents of an inline script straight away', () => {
    appendFiles.appendScripts([{ 'inline': 'window.ready = true;', 'dependentScripts': ['/js/b.js'] }]);

    assert.strictEqual(scripts().length, 2);
  });

  it('Skips entries without url or inline, and ignores input that is not a list', () => {
    assert.deepStrictEqual(appendFiles.appendScripts([{}, null, { 'id': 'x' }]), []);
    assert.deepStrictEqual(appendFiles.appendScripts(undefined), []);
    assert.deepStrictEqual(appendFiles.appendScripts('/js/a.js'), []);
    assert.strictEqual(scripts().length, 0);
  });
});

describe('appendStylesheets', () => {
  it('Appends stylesheet links from URLs, href or url', () => {
    appendFiles.appendStylesheets(['/css/a.css', { 'href': '/css/b.css' }, { 'url': '/css/c.css', 'media': 'print' }]);

    const links = Array.from(document.head.querySelectorAll('link'));
    assert.deepStrictEqual(links.map((l) => l.getAttribute('href')), ['/css/a.css', '/css/b.css', '/css/c.css']);
    assert.strictEqual(links[0].rel, 'stylesheet');
    assert.strictEqual(links[2].media, 'print');
  });

  it('Appends inline styles as text and sets the shared attributes', () => {
    appendFiles.appendStylesheets([{ 'inline': 'h1 { color: red; }', 'nonce': 'abc' }, { 'href': '/css/a.css', 'integrity': 'sha384-xyz', 'crossOrigin': 'anonymous' }]);

    const style = document.head.querySelector('style');
    const link = document.head.querySelector('link');
    assert.strictEqual(style.textContent, 'h1 { color: red; }');
    assert.strictEqual(style.getAttribute('nonce'), 'abc');
    assert.strictEqual(link.getAttribute('integrity'), 'sha384-xyz');
    assert.strictEqual(link.getAttribute('crossorigin'), 'anonymous');
  });

  it('Skips entries without href, url or inline instead of adding "undefined"', () => {
    assert.deepStrictEqual(appendFiles.appendStylesheets([{}, { 'media': 'print' }]), []);
    assert.strictEqual(document.head.children.length, 0);
  });
});

describe('Server rendering', () => {
  it('Does nothing when there is no document', () => {
    delete global.document;

    assert.deepStrictEqual(appendFiles.appendScripts(['/js/a.js']), []);
    assert.deepStrictEqual(appendFiles.appendStylesheets(['/css/a.css']), []);
  });
});
