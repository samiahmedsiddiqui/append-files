export interface SharedOptions {
  /** The element's id. */
  id?: string;
  /** Nonce for a Content Security Policy. */
  nonce?: string;
  /** The crossorigin attribute, for example "anonymous". */
  crossOrigin?: string;
  /** Subresource Integrity hash, for example "sha384-…". */
  integrity?: string;
  /** Which referrer to send when fetching the file. */
  referrerPolicy?: string;
}

export interface ScriptOptions extends SharedOptions {
  /** URL of the script. Either `url` or `inline` is required. */
  url?: string;
  /** Script code to embed in the script tag. Either `url` or `inline` is required. */
  inline?: string;
  /** Load the script asynchronously. */
  async?: boolean;
  /** The script's type, for example "module". */
  type?: string;
  /** Don't run the script in browsers that support ES modules. */
  nomodule?: boolean;
  /** Scripts to append once this one has loaded. */
  dependentScripts?: Array<string | ScriptOptions>;
}

export interface StyleOptions extends SharedOptions {
  /** URL of the stylesheet. Either `href` (or `url`) or `inline` is required. */
  href?: string;
  /** Same as `href`. */
  url?: string;
  /** CSS to embed in a style tag. */
  inline?: string;
  /** The media query, for example "print". */
  media?: string;
}

/** Appends scripts to the body and returns the script elements that were added. */
export function appendScripts(scriptPaths: Array<string | ScriptOptions>): HTMLScriptElement[];

/** Appends stylesheets and inline styles to the head and returns the elements that were added. */
export function appendStylesheets(stylePaths: Array<string | StyleOptions>): HTMLElement[];
