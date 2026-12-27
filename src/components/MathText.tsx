import katex from 'katex';
import { useMemo } from 'react';

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Renders prose mixed with inline `$...$` and display `$$...$$` LaTeX expressions via KaTeX.
 */
export function MathText({ text, className }: MathTextProps) {
  const html = useMemo(() => {
    const parts: string[] = [];
    const regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    const escapeHtml = (str: string) =>
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(escapeHtml(text.slice(lastIndex, match.index)));
      }
      const token = match[0];
      const isDisplay = token.startsWith('$$') && token.endsWith('$$');
      const latex = isDisplay ? token.slice(2, -2) : token.slice(1, -1);
      try {
        parts.push(
          katex.renderToString(latex, {
            displayMode: isDisplay,
            throwOnError: false,
            strict: false,
          })
        );
      } catch {
        parts.push(escapeHtml(token));
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(escapeHtml(text.slice(lastIndex)));
    }

    return parts.join('');
  }, [text]);

  return <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}

interface MathBlockProps {
  latex: string;
  className?: string;
}

/**
 * Renders a standalone display-mode LaTeX equation block.
 */
export function MathBlock({ latex, className }: MathBlockProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: true,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex]);

  return (
    <div
      className={className ? `math-block ${className}` : 'math-block'}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
