import { Injectable } from '@angular/core';
import { Marked } from 'marked';
import hljs from 'highlight.js';

export interface TocEntry {
  id: string;
  text: string;
  level: number;
}

@Injectable({ providedIn: 'root' })
export class MarkdownService {
  private marked: Marked;

  constructor() {
    this.marked = new Marked({
      renderer: this.createRenderer(),
      gfm: true,
      breaks: false,
    });
  }

  async parse(markdown: string): Promise<string> {
    const processed = this.processAlerts(markdown);
    const result = await this.marked.parse(processed);
    return result;
  }

  extractToc(markdown: string): TocEntry[] {
    const toc: TocEntry[] = [];
    const headingRegex = /^(#{2,3})\s+(.+)$/gm;
    let match: RegExpExecArray | null;

    while ((match = headingRegex.exec(markdown)) !== null) {
      const level = match[1].length;
      let text = match[2].trim();
      // Remove emoji prefixes
      text = text.replace(/^[\p{Emoji}\p{Emoji_Presentation}\p{Emoji_Modifier_Base}\p{Emoji_Component}\u200d\uFE0F]+\s*/u, '');
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
      if (text) {
        toc.push({ id, text, level });
      }
    }
    return toc;
  }

  private createRenderer() {
    return {
      heading({ tokens, depth }: { tokens: any[]; depth: number }) {
        const text = tokens.map((t: any) => t.raw || t.text || '').join('');
        const cleanText = text.replace(/^[\p{Emoji}\p{Emoji_Presentation}\p{Emoji_Modifier_Base}\p{Emoji_Component}\u200d\uFE0F]+\s*/u, '');
        const id = cleanText
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .replace(/-+/g, '-')
          .trim();

        if (depth === 1) {
          return ''; // h1 is rendered by the component header
        }
        return `<h${depth} id="${id}" class="scroll-mt-24">${text}</h${depth}>`;
      },
      code({ text, lang }: { text: string; lang?: string }) {
        const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
        const highlighted = hljs.highlight(text, { language }).value;
        return `<div class="code-block-wrapper"><div class="code-lang-badge">${lang || 'text'}</div><pre><code class="hljs language-${language}">${highlighted}</code></pre></div>`;
      },
      table({ header, rows }: { header: any; rows: any }) {
        const headerHtml = header
          .map((cell: any) => `<th>${cell.tokens.map((t: any) => t.raw || t.text || '').join('')}</th>`)
          .join('');
        const bodyHtml = rows
          .map(
            (row: any) =>
              `<tr>${row.map((cell: any) => `<td>${cell.tokens.map((t: any) => t.raw || t.text || '').join('')}</td>`).join('')}</tr>`
          )
          .join('');
        return `<div class="table-wrapper"><table><thead><tr>${headerHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`;
      },
    };
  }

  private processAlerts(md: string): string {
    // Convert GitHub-style alerts: > [!TYPE]\n> content
    return md.replace(
      /^>\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*\n((?:>.*\n?)*)/gm,
      (_match, type: string, body: string) => {
        const content = body
          .split('\n')
          .map((line: string) => line.replace(/^>\s?/, ''))
          .join('\n')
          .trim();
        const icons: Record<string, string> = {
          NOTE: 'ℹ️',
          TIP: '💡',
          IMPORTANT: '❗',
          WARNING: '⚠️',
          CAUTION: '🔴',
        };
        return `<div class="alert alert-${type.toLowerCase()}"><div class="alert-title">${icons[type] || ''} ${type}</div><div class="alert-body">${content}</div></div>\n`;
      }
    );
  }
}
