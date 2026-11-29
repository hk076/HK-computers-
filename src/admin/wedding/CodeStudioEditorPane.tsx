import React, { useMemo, useRef, useState } from 'react';
import { Braces, Code2, Sparkles, WrapText } from 'lucide-react';
import {
  CODE_STUDIO_FILE_META,
  CODE_STUDIO_SNIPPETS,
  type CodeStudioFileKey,
} from '../../utils/templateCodeEngine.ts';

interface CodeStudioEditorPaneProps {
  fileKey: CodeStudioFileKey;
  value: string;
  onChange: (next: string) => void;
  onSaveShortcut?: () => void;
  errorCount?: number;
  warningCount?: number;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightCode(
  code: string,
  language: 'html' | 'css' | 'javascript' | 'json' | 'svg'
): string {
  const escaped = escapeHtml(code);

  if (language === 'json') {
    return escaped
      .replace(
        /(&quot;[^&]*?&quot;)(\s*:)/g,
        '<span class="text-sky-300">$1</span>$2'
      )
      .replace(
        /(:\s*)(&quot;[^&]*?&quot;)/g,
        '$1<span class="text-emerald-300">$2</span>'
      )
      .replace(
        /:\s*(true|false|null)\b/g,
        ': <span class="text-amber-300">$1</span>'
      )
      .replace(
        /:\s*(-?\d+(?:\.\d+)?)/g,
        ': <span class="text-fuchsia-300">$1</span>'
      );
  }

  if (language === 'css') {
    return escaped
      .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="text-slate-500 italic">$1</span>')
      .replace(/(@[a-z-]+)\b/gi, '<span class="text-fuchsia-300 font-medium">$1</span>')
      .replace(
        /^(\s*[a-zA-Z-]+)(\s*:)/gm,
        '<span class="text-sky-300">$1</span>$2'
      )
      .replace(/(#[0-9a-fA-F]{3,8})\b/g, '<span class="text-amber-300">$1</span>')
      .replace(/(\{\{[^}]+\}\})/g, '<span class="text-amber-200 bg-amber-500/20 rounded px-0.5">$1</span>');
  }

  if (language === 'javascript') {
    return escaped
      .replace(/(\/\/[^\n]*)/g, '<span class="text-slate-500 italic">$1</span>')
      .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="text-slate-500 italic">$1</span>')
      .replace(
        /('[^'\\]*(?:\\.[^'\\]*)*'|"[^"\\]*(?:\\.[^"\\]*)*"|`[^`\\]*(?:\\.[^`\\]*)*`)/g,
        '<span class="text-emerald-300">$1</span>'
      )
      .replace(
        /\b(const|let|var|function|return|if|else|for|while|new|try|catch|true|false|null|undefined|async|await|window|document)\b/g,
        '<span class="text-fuchsia-300">$1</span>'
      )
      .replace(/(\{\{[^}]+\}\})/g, '<span class="text-amber-200 bg-amber-500/20 rounded px-0.5">$1</span>');
  }

  // HTML / SVG
  return escaped
    .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="text-slate-500 italic">$1</span>')
    .replace(
      /(&lt;\/?)([a-zA-Z0-9:-]+)/g,
      '$1<span class="text-sky-300">$2</span>'
    )
    .replace(
      /\s([a-zA-Z0-9:-]+)(=)/g,
      ' <span class="text-amber-300">$1</span>$2'
    )
    .replace(/(\{\{[^}]+\}\})/g, '<span class="text-emerald-200 bg-emerald-500/20 rounded px-0.5">$1</span>');
}

export function CodeStudioEditorPane({
  fileKey,
  value,
  onChange,
  onSaveShortcut,
  errorCount = 0,
  warningCount = 0,
}: CodeStudioEditorPaneProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  const [wordWrap, setWordWrap] = useState(false);
  const [cursorInfo, setCursorInfo] = useState({ line: 1, col: 1 });
  const [snippetsOpen, setSnippetsOpen] = useState(false);

  const meta = CODE_STUDIO_FILE_META[fileKey];
  const lines = useMemo(() => value.split('\n'), [value]);
  const highlightedHtml = useMemo(
    () => highlightCode(value + '\n', meta.language),
    [value, meta.language]
  );

  const relevantSnippets = useMemo(
    () => CODE_STUDIO_SNIPPETS.filter((s) => s.file === fileKey),
    [fileKey]
  );

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop;
    }
  };

  const updateCursorInfo = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    const pos = ta.selectionStart || 0;
    const before = value.slice(0, pos);
    const split = before.split('\n');
    setCursorInfo({
      line: split.length,
      col: split[split.length - 1].length + 1,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      onSaveShortcut?.();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = e.currentTarget;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;

      if (e.shiftKey) {
        const lineStart = value.lastIndexOf('\n', start - 1) + 1;
        if (value.slice(lineStart, lineStart + 2) === '  ') {
          const nextVal = value.slice(0, lineStart) + value.slice(lineStart + 2);
          onChange(nextVal);
          window.requestAnimationFrame(() => {
            ta.selectionStart = Math.max(lineStart, start - 2);
            ta.selectionEnd = Math.max(lineStart, end - 2);
          });
        }
        return;
      }

      const nextVal = value.slice(0, start) + '  ' + value.slice(end);
      onChange(nextVal);
      window.requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 2;
      });
    }
  };

  const handleInsertSnippet = (snippetCode: string) => {
    const ta = textareaRef.current;
    if (!ta) {
      onChange(`${value}\n${snippetCode.trim()}\n`);
      setSnippetsOpen(false);
      return;
    }
    const start = ta.selectionStart ?? value.length;
    const end = ta.selectionEnd ?? value.length;
    const insert = `\n${snippetCode.trim()}\n`;
    const next = value.slice(0, start) + insert + value.slice(end);
    onChange(next);
    setSnippetsOpen(false);
    window.requestAnimationFrame(() => {
      ta.focus();
      const pos = start + insert.length;
      ta.selectionStart = ta.selectionEnd = pos;
    });
  };

  const handleFormatJson = () => {
    if (fileKey !== 'templateJson') return;
    try {
      const parsed = JSON.parse(value);
      onChange(JSON.stringify(parsed, null, 2));
    } catch {
      // Keep current invalid text so user sees line error in bottom console
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0B1120] text-slate-100 select-none">
      {/* Editor Sub-Toolbar */}
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-slate-800 bg-[#0F172A] text-[11px] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Code2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="font-mono font-semibold text-slate-100 truncate">
            {meta.filename}
          </span>
          <span className="hidden xl:inline text-slate-400 truncate">
            — {meta.description}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {fileKey === 'templateJson' ? (
            <button
              type="button"
              onClick={handleFormatJson}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
              title="Pretty-format JSON"
            >
              <Braces className="w-3 h-3 text-sky-400" />
              <span>Format</span>
            </button>
          ) : null}

          {relevantSnippets.length > 0 ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setSnippetsOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                <span>Snippets</span>
              </button>
              {snippetsOpen ? (
                <div className="absolute right-0 mt-1 w-60 rounded-lg border border-slate-700 bg-[#0F172A] shadow-xl z-30 p-1">
                  {relevantSnippets.map((snip) => (
                    <button
                      key={snip.id}
                      type="button"
                      onClick={() => handleInsertSnippet(snip.code)}
                      className="w-full text-left px-2.5 py-1.5 rounded text-xs text-slate-200 hover:bg-slate-800 cursor-pointer"
                    >
                      {snip.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => setWordWrap((w) => !w)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded border cursor-pointer ${
              wordWrap
                ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
            title="Toggle Word Wrap"
          >
            <WrapText className="w-3 h-3" />
            <span>Wrap</span>
          </button>
        </div>
      </div>

      {/* Synchronized Line Gutter + Syntax-Highlighted Layer + Editable Textarea */}
      <div className="relative flex-1 min-h-0 flex overflow-hidden font-mono text-[12.5px] leading-[1.6]">
        {/* Line Numbers Gutter */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="w-12 shrink-0 overflow-hidden bg-[#0F172A] border-r border-slate-800/90 py-3 px-2 text-right text-slate-500 select-none tabular-nums"
        >
          {lines.map((_, idx) => (
            <div
              key={idx}
              className={
                cursorInfo.line === idx + 1 ? 'text-amber-300 font-semibold' : undefined
              }
            >
              {idx + 1}
            </div>
          ))}
        </div>

        {/* Code Overlay Surface */}
        <div className="relative flex-1 min-w-0 h-full overflow-hidden">
          <pre
            ref={preRef}
            aria-hidden="true"
            className={`absolute inset-0 m-0 py-3 px-3.5 overflow-hidden pointer-events-none select-none font-mono text-[12.5px] leading-[1.6] text-slate-200 ${
              wordWrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
            }`}
            dangerouslySetInnerHTML={{ __html: highlightedHtml }}
          />
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onScroll={syncScroll}
            onKeyDown={handleKeyDown}
            onClick={updateCursorInfo}
            onKeyUp={updateCursorInfo}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            className={`absolute inset-0 w-full h-full m-0 py-3 px-3.5 bg-transparent text-transparent caret-amber-300 selection:bg-sky-500/35 resize-none outline-none font-mono text-[12.5px] leading-[1.6] select-text ${
              wordWrap
                ? 'whitespace-pre-wrap break-words overflow-y-auto overflow-x-hidden'
                : 'whitespace-pre overflow-auto'
            }`}
          />
        </div>
      </div>

      {/* Compact Editor Status Bar */}
      <div className="flex items-center justify-between px-3 py-1 border-t border-slate-800 bg-[#0F172A] text-[10.5px] text-slate-400 tabular-nums shrink-0">
        <div className="flex items-center gap-3">
          <span>
            Ln {cursorInfo.line}, Col {cursorInfo.col}
          </span>
          <span>{lines.length} lines</span>
          <span>{(value.length / 1024).toFixed(1)} KB</span>
        </div>
        <div className="flex items-center gap-3">
          {errorCount > 0 ? (
            <span className="text-rose-400 font-semibold">{errorCount} errors</span>
          ) : null}
          {warningCount > 0 ? (
            <span className="text-amber-300 font-semibold">{warningCount} warnings</span>
          ) : null}
          <span className="uppercase text-slate-500">{meta.language}</span>
          <span className="hidden sm:inline text-slate-500">Ctrl+S to save</span>
        </div>
      </div>
    </div>
  );
}
