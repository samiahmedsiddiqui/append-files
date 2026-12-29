import { expectType } from 'tsd';
import { appendScripts, appendStylesheets } from '.';

expectType<HTMLScriptElement[]>(appendScripts(['/js/a.js', { url: '/js/b.js', async: true, dependentScripts: ['/js/c.js'] }]));
expectType<HTMLElement[]>(appendStylesheets(['/css/a.css', { href: '/css/b.css', media: 'print' }, { inline: 'h1 {}' }]));
