import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

interface CodeSnippetProps {
  title?: string;
  code: string;
  output?: string;
}

const PYTHON_KEYWORDS = new Set([
  "def", "class", "return", "if", "elif", "else", "for", "while", "in", "not",
  "and", "or", "break", "continue", "pass", "try", "except", "finally", "raise",
  "with", "as", "import", "from", "lambda", "yield", "global", "nonlocal",
  "True", "False", "None", "self", "super", "is", "del", "assert",
]);

const PYTHON_BUILTINS = new Set([
  "print", "len", "type", "int", "float", "str", "bool", "list", "tuple", "set",
  "dict", "range", "enumerate", "zip", "sum", "min", "max", "round", "sorted",
  "input", "map", "filter", "abs", "open", "isinstance", "property", "ValueError",
  "TypeError", "ZeroDivisionError", "KeyError", "IndexError", "Exception",
]);

function highlightPythonLine(line: string) {
  // Single-pass lightweight tokenizer for clean, safe syntax coloring
  const tokens: { type: string; value: string }[] = [];
  const regex =
    /(#.*$)|("""[\s\S]*?"""|'''[\s\S]*?'''|f?"(?:\\.|[^"\\])*"|f?'(?:\\.|[^'\\])*')|(@[A-Za-z_]\w*)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]\w*\b)/gm;

  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: "plain", value: line.slice(lastIndex, match.index) });
    }
    if (match[1]) {
      tokens.push({ type: "comment", value: match[1] });
    } else if (match[2]) {
      tokens.push({ type: "string", value: match[2] });
    } else if (match[3]) {
      tokens.push({ type: "decorator", value: match[3] });
    } else if (match[4]) {
      tokens.push({ type: "number", value: match[4] });
    } else if (match[5]) {
      const word = match[5];
      if (PYTHON_KEYWORDS.has(word)) {
        tokens.push({ type: "keyword", value: word });
      } else if (PYTHON_BUILTINS.has(word)) {
        tokens.push({ type: "builtin", value: word });
      } else {
        tokens.push({ type: "ident", value: word });
      }
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push({ type: "plain", value: line.slice(lastIndex) });
  }

  return tokens.map((tok, i) => {
    switch (tok.type) {
      case "comment":
        return (
          <span key={i} className="text-slate-500 italic">
            {tok.value}
          </span>
        );
      case "string":
        return (
          <span key={i} className="text-emerald-300">
            {tok.value}
          </span>
        );
      case "keyword":
        return (
          <span key={i} className="text-purple-400 font-semibold">
            {tok.value}
          </span>
        );
      case "builtin":
        return (
          <span key={i} className="text-sky-300">
            {tok.value}
          </span>
        );
      case "number":
        return (
          <span key={i} className="text-amber-300">
            {tok.value}
          </span>
        );
      case "decorator":
        return (
          <span key={i} className="text-pink-400">
            {tok.value}
          </span>
        );
      default:
        return (
          <span key={i} className="text-slate-100">
            {tok.value}
          </span>
        );
    }
  });
}

export function CodeSnippet({ title = "example.py", code, output }: CodeSnippetProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const lines = code.split("\n");

  return (
    <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shadow-md">
      {/* Window Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <span className="text-xs font-mono text-slate-300 truncate bg-slate-800 px-2.5 py-0.5 rounded">
            {title}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded transition-colors flex-shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy
            </>
          )}
        </button>
      </div>

      {/* Code Lines with Line Numbers */}
      <div className="overflow-x-auto py-3">
        <table className="w-full border-collapse font-mono text-[13px] leading-6">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx} className="hover:bg-slate-900/60 transition-colors">
                <td className="select-none text-right pr-4 pl-4 text-slate-600 w-10 align-top">
                  {idx + 1}
                </td>
                <td className="pr-5 whitespace-pre">{highlightPythonLine(line)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Paired Terminal Output Panel */}
      {output && (
        <div className="border-t border-slate-800 bg-[#070b14]">
          <div className="flex items-center gap-1.5 px-4 py-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400 border-b border-slate-800/70">
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            Output
          </div>
          <pre className="px-4 py-3 text-[13px] leading-relaxed font-mono text-emerald-300 whitespace-pre-wrap">
            {output}
          </pre>
        </div>
      )}
    </div>
  );
}
