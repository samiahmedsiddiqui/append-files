'use strict';

/**
 * Whether the code runs in a browser, so server rendering (for example Next.js) doesn't fail.
 * @returns {boolean}
 */
function hasDocument() {
  return typeof document !== 'undefined' && typeof document.createElement === 'function';
}

/**
 * Copies the optional attributes that scripts and stylesheets share.
 * @param {HTMLElement} element The script, link or style element.
 * @param {Object} options The options passed in.
 */
function setSharedAttributes(element, options) {
  if (options.id) {
    element.id = options.id;
  }

  if (options.nonce) {
    element.setAttribute('nonce', options.nonce);
  }

  // set as attributes, which every browser understands
  if (options.crossOrigin) {
    element.setAttribute('crossorigin', options.crossOrigin);
  }

  if (options.integrity) {
    element.setAttribute('integrity', options.integrity);
  }

  if (options.referrerPolicy) {
    element.setAttribute('referrerpolicy', options.referrerPolicy);
  }
}

/**
 * Appends the scripts that depend on a script that has just loaded.
 * @param {Array} dependentScripts The dependent scripts.
 */
function loadDependents(dependentScripts) {
  var i;

  for (i = 0; i < dependentScripts.length; i += 1) {
    loadScript(dependentScripts[i]);
  }
}

/**
 * Creates a script element and appends it to the body. Its `dependentScripts` are appended
 * once it has loaded (an inline script runs at once, so its dependents follow straight away).
 * @param {string|Object} script A URL, or an object with `url` or `inline` and optional attributes.
 * @returns {HTMLScriptElement|undefined} The script element, or nothing if it couldn't be created.
 */
function loadScript(script) {
  var appendScript;
  var isInline = false;
  var options = script;
  var dependents;

  if (typeof script === 'string') {
    options = { 'url': script };
  }

  if (!options || typeof options !== 'object' || (!options.url && typeof options.inline !== 'string')) {
    return undefined;
  }

  appendScript = document.createElement('script');

  if (options.url) {
    appendScript.src = options.url;

    if (options.async) {
      appendScript.async = true;
    }
  } else {
    isInline = true;
    appendScript.textContent = options.inline;
  }

  if (options.type) {
    appendScript.type = options.type;
  }

  if (options.nomodule) {
    appendScript.setAttribute('nomodule', '');
  }

  setSharedAttributes(appendScript, options);

  dependents = Array.isArray(options.dependentScripts) ? options.dependentScripts : [];

  if (dependents.length > 0 && !isInline) {
    // listen before appending, so a cached script can't load before the listener is there
    appendScript.addEventListener('load', function () {
      loadDependents(dependents);
    });
  }

  document.body.appendChild(appendScript);

  if (dependents.length > 0 && isInline) {
    // inline scripts run as soon as they are appended and fire no "load" event
    loadDependents(dependents);
  }

  return appendScript;
}

/**
 * Appends stylesheet links and inline styles to the head.
 * @param {Array<string|Object>} stylePaths URLs, or objects with `href` (or `url`) or `inline`.
 * @returns {HTMLElement[]} The elements that were added.
 */
function addStylesheets(stylePaths) {
  var added = [];
  var appendStyle;
  var item;
  var href;
  var i;

  if (!hasDocument() || !Array.isArray(stylePaths)) {
    return added;
  }

  for (i = 0; i < stylePaths.length; i += 1) {
    item = typeof stylePaths[i] === 'string' ? { 'href': stylePaths[i] } : stylePaths[i];
    appendStyle = null;

    if (item && typeof item === 'object') {
      href = item.href || item.url;

      if (href) {
        appendStyle = document.createElement('link');
        appendStyle.rel = 'stylesheet';
        appendStyle.href = href;

        if (item.media) {
          appendStyle.media = item.media;
        }
      } else if (typeof item.inline === 'string') {
        appendStyle = document.createElement('style');
        appendStyle.textContent = item.inline;

        if (item.media) {
          appendStyle.media = item.media;
        }
      }
    }

    if (appendStyle) {
      setSharedAttributes(appendStyle, item);
      document.head.appendChild(appendStyle);
      added.push(appendStyle);
    }
  }

  return added;
}

/**
 * Appends scripts to the body. A script's `dependentScripts` are appended once it has loaded.
 * @param {Array<string|Object>} scriptPaths URLs, or objects with `url` or `inline`.
 * @returns {HTMLScriptElement[]} The top-level script elements that were added.
 */
function addScripts(scriptPaths) {
  var added = [];
  var element;
  var i;

  if (!hasDocument() || !Array.isArray(scriptPaths)) {
    return added;
  }

  for (i = 0; i < scriptPaths.length; i += 1) {
    element = loadScript(scriptPaths[i]);

    if (element) {
      added.push(element);
    }
  }

  return added;
}

exports.appendStylesheets = addStylesheets;
exports.appendScripts = addScripts;
