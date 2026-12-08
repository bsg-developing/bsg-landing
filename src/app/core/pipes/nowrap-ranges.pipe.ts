import {Pipe, PipeTransform} from '@angular/core';

/** "2–4 weeks", "1–2 недели", "20–40%": a number range with an optional unit word or percent sign. */
const RANGE = /\d+\s?–\s?\d+(?:%|[  ]+\p{L}+)?/gu;

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Plain text → HTML in which every number range is kept on one line (`<span class="nw">`).
 * The input is treated as text: it is escaped before wrapping, so only the span is markup.
 * Use with [innerHTML] on elements without child markup.
 */
@Pipe({name: 'nowrapRanges'})
export class NowrapRangesPipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '';
    return escapeHtml(value).replace(RANGE, m => `<span class="nw">${m}</span>`);
  }
}
