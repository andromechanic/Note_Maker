"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import katex from "katex";
import {
  BookOpen,
  Braces,
  CheckSquare,
  Code2,
  Copy,
  Download,
  Eye,
  FileCode2,
  FileText,
  Heading1,
  Highlighter,
  LayoutTemplate,
  List,
  Moon,
  Palette,
  Plus,
  Save,
  Sigma,
  Sparkles,
  SquarePen,
  Sun,
  Trash2
} from "lucide-react";

type ThemeMode = "paper" | "night";
type ViewMode = "edit" | "split" | "preview";
type PdfTheme = "light" | "dark";
type Template = {
  name: string;
  html: string;
};

type ColorBox = {
  name: string;
  className: string;
  swatch: string;
  html: string;
};

const emptyTitle = "Untitled HTML note";
const emptyHtml = `<h1>Lecture Notes</h1>
<p>Use this page as an HTML notebook. Insert tinted callouts, code blocks, and math blocks from the left panel.</p>

<section class="note-box tint-blue">
  <h2>Key idea</h2>
  <p>Write the concept in plain language, then add details below it.</p>
</section>`;

const colorBoxes: ColorBox[] = [
  {
    name: "Blue",
    className: "tint-blue",
    swatch: "#2563eb",
    html: `<section class="note-box tint-blue">
  <h2>Key idea</h2>
  <p>Explain the important point here.</p>
</section>`
  },
  {
    name: "Green",
    className: "tint-green",
    swatch: "#059669",
    html: `<section class="note-box tint-green">
  <h2>Remember</h2>
  <p>Add a rule, definition, or takeaway.</p>
</section>`
  },
  {
    name: "Amber",
    className: "tint-amber",
    swatch: "#d97706",
    html: `<section class="note-box tint-amber">
  <h2>Warning</h2>
  <p>Capture exceptions, mistakes, or exam traps.</p>
</section>`
  },
  {
    name: "Violet",
    className: "tint-violet",
    swatch: "#7c3aed",
    html: `<section class="note-box tint-violet">
  <h2>Formula note</h2>
  <p>Connect this idea with a math block.</p>
</section>`
  },
  {
    name: "Rose",
    className: "tint-rose",
    swatch: "#e11d48",
    html: `<section class="note-box tint-rose">
  <h2>Question</h2>
  <p>Write a doubt, viva question, or follow-up.</p>
</section>`
  },
  {
    name: "Ocean",
    className: "gradient-ocean",
    swatch: "linear-gradient(135deg, #06b6d4, #2563eb)",
    html: `<section class="note-box gradient-ocean">
  <h2>Deep dive</h2>
  <p>Use this for layered explanations or connected ideas.</p>
</section>`
  },
  {
    name: "Sunrise",
    className: "gradient-sunrise",
    swatch: "linear-gradient(135deg, #f97316, #ec4899)",
    html: `<section class="note-box gradient-sunrise">
  <h2>Important</h2>
  <p>Highlight a result, deadline, or high-priority reminder.</p>
</section>`
  },
  {
    name: "Forest",
    className: "gradient-forest",
    swatch: "linear-gradient(135deg, #16a34a, #0d9488)",
    html: `<section class="note-box gradient-forest">
  <h2>Example</h2>
  <p>Add a worked example, case, or practical application.</p>
</section>`
  },
  {
    name: "Aurora",
    className: "gradient-aurora",
    swatch: "linear-gradient(135deg, #8b5cf6, #22c55e)",
    html: `<section class="note-box gradient-aurora">
  <h2>Connection</h2>
  <p>Link two concepts or summarize a pattern you noticed.</p>
</section>`
  },
  {
    name: "Slate",
    className: "gradient-slate",
    swatch: "linear-gradient(135deg, #334155, #0f766e)",
    html: `<section class="note-box gradient-slate">
  <h2>Reference</h2>
  <p>Keep citations, constants, commands, or source notes here.</p>
</section>`
  }
];

const templates: Template[] = [
  {
    name: "Class notes",
    html: `<h1>Class Notes</h1>
<section class="note-box tint-blue">
  <h2>Topic</h2>
  <p>Main idea and context.</p>
</section>
<h2>Details</h2>
<ul>
  <li>Point one</li>
  <li>Point two</li>
</ul>
<div class="summary-card">
  <h2>Summary</h2>
  <p>Write the final takeaway here.</p>
</div>`
  },
  {
    name: "Study sheet",
    html: `<h1>Study Sheet</h1>
<div class="note-grid">
  <section class="note-box tint-green">
    <h2>Definitions</h2>
    <p>Add key terms.</p>
  </section>
  <section class="note-box tint-violet">
    <h2>Formulae</h2>
    <div class="math-block">a^2 + b^2 = c^2</div>
  </section>
</div>
<h2>Practice</h2>
<ol>
  <li>Question one</li>
  <li>Question two</li>
</ol>`
  },
  {
    name: "Project doc",
    html: `<h1>Project Notes</h1>
<section class="hero-note">
  <h2>Goal</h2>
  <p>Describe the target outcome.</p>
</section>
<h2>Tasks</h2>
<ul class="task-list">
  <li><input type="checkbox"> Research</li>
  <li><input type="checkbox"> Draft</li>
  <li><input type="checkbox"> Review</li>
</ul>
<pre><code class="language-js">// Add implementation notes here</code></pre>`
  }
];

const snippets = [
  {
    label: "Heading",
    icon: Heading1,
    html: `<h2>Section heading</h2>\n<p>Write the section notes here.</p>`
  },
  {
    label: "Checklist",
    icon: CheckSquare,
    html: `<ul class="task-list">
  <li><input type="checkbox"> Task one</li>
  <li><input type="checkbox"> Task two</li>
</ul>`
  },
  {
    label: "Definition",
    icon: BookOpen,
    html: `<dl class="definition">
  <dt>Term</dt>
  <dd>Definition or explanation.</dd>
</dl>`
  },
  {
    label: "Code block",
    icon: Code2,
    html: `<pre><code class="language-js">function example() {
  return "Write code here";
}</code></pre>`
  },
  {
    label: "Math block",
    icon: Sigma,
    html: `<div class="math-block">\\int_a^b f(x)\\,dx = F(b) - F(a)</div>`
  },
  {
    label: "Summary",
    icon: Sparkles,
    html: `<div class="summary-card">
  <h2>Summary</h2>
  <p>Write the short version here.</p>
</div>`
  },
  {
    label: "Two columns",
    icon: LayoutTemplate,
    html: `<div class="note-grid">
  <section class="note-box tint-blue">
    <h2>Concept</h2>
    <p>Explain the idea.</p>
  </section>
  <section class="note-box tint-green">
    <h2>Example</h2>
    <p>Add an example.</p>
  </section>
</div>`
  },
  {
    label: "Hero note",
    icon: Palette,
    html: `<section class="hero-note">
  <h2>Big takeaway</h2>
  <p>Use this for the most important idea on the page.</p>
</section>`
  }
];

function downloadFile(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

function slugify(value: string) {
  return (value || emptyTitle).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "html-note";
}

function escapeText(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const replacements: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return replacements[character];
  });
}

function renderHtmlDraft(source: string) {
  if (typeof window === "undefined") return source;

  const parser = new DOMParser();
  const document = parser.parseFromString(`<main>${source}</main>`, "text/html");

  document.querySelectorAll<HTMLElement>(".math-block").forEach((block) => {
    const expression = block.textContent?.trim() ?? "";
    if (!expression) return;

    try {
      block.innerHTML = katex.renderToString(expression, {
        displayMode: true,
        throwOnError: false
      });
    } catch {
      block.textContent = expression;
    }
  });

  return document.querySelector("main")?.innerHTML ?? source;
}

function buildExportPage(title: string, renderedBody: string, theme: ThemeMode) {
  const pageTitle = escapeText(title.trim() || emptyTitle);
  const dark = theme === "night";
  const creditsHtml = `
    <footer class="credits">
      <p>
        Credits: <span class="credits-name">Andromechanic</span>
        &nbsp;(<a class="credits-email" href="mailto:akhil.m2k@gmail.com">akhil.m2k@gmail.com</a>)
      </p>
    </footer>`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${pageTitle}</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.22/dist/katex.min.css">
  <style>
    :root{color-scheme:${dark ? "dark" : "light"};--bg:${dark ? "#071019" : "#f5f7fb"};--page:${dark ? "#101827" : "#ffffff"};--ink:${dark ? "#e8eef7" : "#172033"};--muted:${dark ? "#95a8bd" : "#64748b"};--line:${dark ? "rgba(148,163,184,.28)" : "rgba(100,116,139,.22)"};--code:#0f172a}
    *{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;padding:32px}.html-note{max-width:920px;margin:auto;background:var(--page);border:1px solid var(--line);border-radius:8px;padding:38px;box-shadow:0 18px 50px rgba(15,23,42,.08)}h1,h2,h3{letter-spacing:0;line-height:1.12}p,li,dd{line-height:1.72;color:color-mix(in srgb,var(--ink),var(--muted) 20%)}.note-box{border-left:5px solid #2563eb;border-radius:8px;padding:16px 18px;margin:18px 0;background:rgba(37,99,235,.08)}.tint-green{border-color:#059669;background:rgba(5,150,105,.1)}.tint-amber{border-color:#d97706;background:rgba(217,119,6,.12)}.tint-violet{border-color:#7c3aed;background:rgba(124,58,237,.1)}.tint-rose{border-color:#e11d48;background:rgba(225,29,72,.1)}.gradient-ocean{border-color:#0891b2;background:linear-gradient(135deg,rgba(6,182,212,.18),rgba(37,99,235,.12))}.gradient-sunrise{border-color:#f97316;background:linear-gradient(135deg,rgba(249,115,22,.2),rgba(236,72,153,.12))}.gradient-forest{border-color:#16a34a;background:linear-gradient(135deg,rgba(22,163,74,.18),rgba(13,148,136,.12))}.gradient-aurora{border-color:#8b5cf6;background:linear-gradient(135deg,rgba(139,92,246,.18),rgba(34,197,94,.12))}.gradient-slate{border-color:#334155;background:linear-gradient(135deg,rgba(51,65,85,.16),rgba(15,118,110,.12))}pre{background:var(--code);color:#dbeafe;border-radius:8px;padding:16px;overflow:auto}code{font-family:Consolas,Menlo,monospace}.math-block{margin:18px 0;overflow:auto}.definition{border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:14px 0}.definition dt{font-weight:800}.task-list{list-style:none;padding-left:0}.task-list input{margin-right:8px}.summary-card{border:1px solid var(--line);border-radius:8px;padding:18px;margin:20px 0;background:color-mix(in srgb,var(--page),var(--ink) 4%)}.note-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}.hero-note{border-radius:8px;padding:24px;margin:20px 0;background:linear-gradient(135deg,rgba(37,99,235,.14),rgba(5,150,105,.12));border:1px solid var(--line)}.credits{margin-top:28px;padding-top:18px;border-top:1px solid var(--line)}.credits p{margin:0;color:var(--muted);font-size:12.8px}.credits-name{font-weight:800;color:color-mix(in srgb,var(--ink),var(--muted) 20%)}.credits-email{color:var(--muted);text-decoration:none;border-bottom:1px dashed color-mix(in srgb,var(--muted),transparent 20%)}.credits-email:hover{color:var(--ink)}
  </style>
</head>
<body>
  <article class="html-note">
    ${renderedBody}
    ${creditsHtml}
  </article>
</body>
</html>`;
}


function buildPdfStyles(theme: ThemeMode) {
  const dark = theme === "night";
  const colors = {
    bg: dark ? "#071019" : "#f5f7fb",
    page: dark ? "#101827" : "#ffffff",
    ink: dark ? "#e8eef7" : "#172033",
    body: dark ? "#c7d4e5" : "#334155",
    muted: dark ? "#95a8bd" : "#64748b",
    line: dark ? "rgba(148,163,184,.28)" : "rgba(100,116,139,.22)",
    summary: dark ? "#162233" : "#f7f9fc",
    inlineCodeBg: dark ? "rgba(34,211,238,.14)" : "rgba(37,99,235,.1)",
    inlineCodeInk: dark ? "#67e8f9" : "#2563eb",
    heroA: dark ? "rgba(34,211,238,.18)" : "rgba(37,99,235,.14)",
    heroB: dark ? "rgba(52,211,153,.16)" : "rgba(5,150,105,.12)"
  };

  return `
    * { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
    .pdf-export-root{width:794px;min-height:1123px;background:${colors.bg};color:${colors.ink};font-family:"Segoe UI",Roboto,Inter,Arial,sans-serif;padding:32px;font-size:16px}
    .pdf-note{background:${colors.page};border:1px solid ${colors.line};border-radius:8px;padding:38px}
    .pdf-note h1,.pdf-note h2,.pdf-note h3{color:${colors.ink};letter-spacing:0;line-height:1.2;font-family:"Segoe UI",Roboto,Inter,Arial,sans-serif;-webkit-text-stroke:0.3px transparent}
    .pdf-note h1{font-size:34px;margin:0 0 16px;font-weight:700}.pdf-note h2{font-size:22px;margin:28px 0 10px;font-weight:700}.pdf-note h3{font-size:18px;margin:22px 0 8px;font-weight:700}
    .pdf-note p,.pdf-note li,.pdf-note dd{color:${colors.body};font-size:15px;line-height:1.68;font-weight:400}.pdf-note a{color:${dark ? "#67e8f9" : "#2563eb"};text-decoration:underline}
    .pdf-note code{background:${colors.inlineCodeBg};color:${colors.inlineCodeInk};border-radius:4px;padding:2px 5px;font-family:"Courier New",Consolas,Menlo,monospace;font-size:.92em;font-weight:500}
    .pdf-note pre{background:#0f172a;color:#dbeafe;border-radius:8px;padding:16px;overflow:visible;font-size:13px}.pdf-note pre code{background:transparent;color:inherit;padding:0;font-weight:400}
    .pdf-note table{width:100%;border-collapse:collapse}.pdf-note th,.pdf-note td{border:1px solid ${colors.line};padding:10px;text-align:left}.pdf-note th{background:${dark ? "#172334" : "#eff6ff"};font-weight:700}
    .pdf-note blockquote{margin:16px 0;border-left:4px solid #2563eb;background:${dark ? "rgba(34,211,238,.12)" : "rgba(37,99,235,.08)"};padding:12px 16px;border-radius:0 8px 8px 0}
    .pdf-note .note-box{border-left:5px solid #2563eb;border-radius:8px;padding:16px 18px;margin:18px 0;background:${dark ? "rgba(37,99,235,.16)" : "rgba(37,99,235,.08)"}; page-break-inside:avoid}
    .pdf-note .note-box h2:first-child,.pdf-note .note-box h3:first-child{margin-top:0}.pdf-note .note-box p:last-child{margin-bottom:0}
    .pdf-note .tint-green{border-color:#059669;background:${dark ? "rgba(5,150,105,.18)" : "rgba(5,150,105,.1)"}}
    .pdf-note .tint-amber{border-color:#d97706;background:${dark ? "rgba(217,119,6,.2)" : "rgba(217,119,6,.12)"}}
    .pdf-note .tint-violet{border-color:#7c3aed;background:${dark ? "rgba(124,58,237,.2)" : "rgba(124,58,237,.1)"}}
    .pdf-note .tint-rose{border-color:#e11d48;background:${dark ? "rgba(225,29,72,.18)" : "rgba(225,29,72,.1)"}}
    .pdf-note .gradient-ocean{border-color:#0891b2;background:linear-gradient(135deg,rgba(6,182,212,.2),rgba(37,99,235,.14))}
    .pdf-note .gradient-sunrise{border-color:#f97316;background:linear-gradient(135deg,rgba(249,115,22,.22),rgba(236,72,153,.14))}
    .pdf-note .gradient-forest{border-color:#16a34a;background:linear-gradient(135deg,rgba(22,163,74,.2),rgba(13,148,136,.14))}
    .pdf-note .gradient-aurora{border-color:#8b5cf6;background:linear-gradient(135deg,rgba(139,92,246,.2),rgba(34,197,94,.14))}
    .pdf-note .gradient-slate{border-color:#334155;background:linear-gradient(135deg,rgba(51,65,85,.2),rgba(15,118,110,.14))}
    .pdf-note .math-block{margin:18px 0;overflow:visible; page-break-inside:avoid}.pdf-note .definition{border-top:1px solid ${colors.line};border-bottom:1px solid ${colors.line};padding:14px 0}
    .pdf-note .definition dt{font-weight:700}.pdf-note .task-list{list-style:none;padding-left:0}.pdf-note .task-list input{margin-right:8px}
    .pdf-note .summary-card{border:1px solid ${colors.line};border-radius:8px;padding:18px;margin:20px 0;background:${colors.summary}; page-break-inside:avoid}
    .pdf-note .summary-card h2:first-child{margin-top:0}.pdf-note .note-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:16px 0}
    .pdf-note .note-grid .note-box{margin:0}.pdf-note .hero-note{border-radius:8px;padding:24px;margin:20px 0;background:linear-gradient(135deg,${colors.heroA},${colors.heroB});border:1px solid ${colors.line}; page-break-inside:avoid}
    .pdf-note .hero-note h2:first-child{margin-top:0}
    .pdf-note .credits{margin-top:28px;padding-top:18px;border-top:1px solid ${colors.line}}
    .pdf-note .credits p{margin:0;color:${colors.muted};font-size:12.8px}
    .pdf-note .credits-name{font-weight:700;color:color-mix(in srgb,${colors.ink},${colors.muted} 20%)}
    .pdf-note .credits-email{color:${colors.muted};text-decoration:none;border-bottom:1px dashed transparent}
    .pdf-note .credits-email:hover{color:${colors.ink}}
    ul, ol { padding-left: 24px; }
    li { margin: 6px 0; }
    img { max-width: 100%; height: auto; page-break-inside: avoid; }
  `;
}


export default function Home() {
  const [theme, setTheme] = useState<ThemeMode>("paper");
  const [pdfExportTheme, setPdfExportTheme] = useState<PdfTheme>("light");
  const [viewMode, setViewMode] = useState<ViewMode>("split");
  const [title, setTitle] = useState(emptyTitle);
  const [html, setHtml] = useState(emptyHtml);
  const [saveStatus, setSaveStatus] = useState("Saved");
  const [pdfStatus, setPdfStatus] = useState<"idle" | "exporting">("idle");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const rendered = useMemo(() => renderHtmlDraft(html), [html]);
  const wordCount = useMemo(() => (html.replace(/<[^>]+>/g, " ").trim().match(/\S+/g) ?? []).length, [html]);

  useEffect(() => {
    const storedTheme = localStorage.getItem("htmlnotes-theme") as ThemeMode | null;
    const storedPdfTheme = localStorage.getItem("htmlnotes-pdf-theme") as PdfTheme | null;
    const storedTitle = localStorage.getItem("htmlnotes-title");
    const storedHtml = localStorage.getItem("htmlnotes-html");

    if (storedTheme) setTheme(storedTheme);
    if (storedPdfTheme) setPdfExportTheme(storedPdfTheme);
    if (storedTitle) setTitle(storedTitle);
    if (storedHtml) setHtml(storedHtml);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("htmlnotes-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("htmlnotes-pdf-theme", pdfExportTheme);
  }, [pdfExportTheme]);

  useEffect(() => {
    setSaveStatus("Saving");
    const id = window.setTimeout(() => {
      localStorage.setItem("htmlnotes-title", title.trim() || emptyTitle);
      localStorage.setItem("htmlnotes-html", html);
      setSaveStatus("Saved");
    }, 300);

    return () => window.clearTimeout(id);
  }, [title, html]);

  const insertHtml = (snippet: string) => {
    const textarea = textareaRef.current;
    const insertion = `${snippet}\n\n`;

    if (!textarea) {
      setHtml((current) => `${current}\n\n${insertion}`);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const prefix = html.slice(0, start);
    const suffix = html.slice(end);
    const needsBreak = prefix && !prefix.endsWith("\n") ? "\n\n" : "";
    const next = `${prefix}${needsBreak}${insertion}${suffix}`;

    setHtml(next);
    window.requestAnimationFrame(() => {
      const cursor = start + needsBreak.length + insertion.length;
      textarea.focus();
      textarea.selectionStart = cursor;
      textarea.selectionEnd = cursor;
    });
  };

  const exportHtml = () => {
    downloadFile(`${slugify(title)}.html`, buildExportPage(title, rendered, theme), "text/html");
  };

  const creditsBodyHtml = `
    <footer class="credits">
      <p>
        Credits: <span class="credits-name">Andromechanic</span>
        &nbsp;(<a class="credits-email" href="mailto:akhil.m2k@gmail.com">akhil.m2k@gmail.com</a>)
      </p>
    </footer>`;

  const exportBody = () => {
    downloadFile(`${slugify(title)}-body.html`, `${rendered}${creditsBodyHtml}`, "text/html");
  };


  const exportPdf = async () => {
    setPdfStatus("exporting");
    const host = document.createElement("div");
    host.style.position = "fixed";
    host.style.left = "-10000px";
    host.style.top = "0";
    host.style.width = "794px";
    host.style.pointerEvents = "none";
    const creditsPdfHtml = `
      <footer class="credits">
        <p>
          Credits: <span class="credits-name">Andromechanic</span>
          &nbsp;(<a class="credits-email" href="mailto:akhil.m2k@gmail.com">akhil.m2k@gmail.com</a>)
        </p>
      </footer>`;

    const pdfTheme = pdfExportTheme === "dark" ? "night" : "paper";
    host.innerHTML = `<style>${buildPdfStyles(pdfTheme)}</style><main class="pdf-export-root"><article class="pdf-note">${rendered}${creditsPdfHtml}</article></main>`;
    document.body.appendChild(host);


    try {
      const html2pdf = (await import("html2pdf.js")).default;
      const root = host.querySelector<HTMLElement>(".pdf-export-root");
      if (!root) return;

      await html2pdf()
        .set({
          margin: 0,
          filename: `${slugify(title)}.pdf`,
          image: { type: "png", quality: 1.0 },
          html2canvas: {
            backgroundColor: pdfTheme === "night" ? "#071019" : "#f5f7fb",
            scale: 3,
            useCORS: true,
            scrollX: 0,
            scrollY: 0,
            windowWidth: 794,
            logging: false,
            removeContainer: true,
            foreignObjectRendering: true
          } as Record<string, unknown>,
          jsPDF: { unit: "px", format: "a4", orientation: "portrait", compress: true },
          pagebreak: { mode: ["css", "legacy"], avoid: [".note-box", ".summary-card", ".hero-note", "pre", "code"] }
        })
        .from(root)
        .save();
    } finally {
      host.remove();
      setPdfStatus("idle");
    }
  };

  const copyRenderedHtml = async () => {
    await navigator.clipboard.writeText(rendered);
  };

  const newNote = () => {
    setTitle(emptyTitle);
    setHtml(emptyHtml);
    textareaRef.current?.focus();
  };

  const loadTemplate = (template: Template) => {
    setTitle(template.name);
    setHtml(template.html);
    textareaRef.current?.focus();
  };

  return (
    <main className="min-h-screen bg-[color:var(--bg)] px-3 pb-4 pt-[5.25rem] text-[color:var(--ink)] sm:px-4">
      <header className="fixed left-0 right-0 top-0 z-40 border-b border-[color:var(--line)] bg-[color:var(--panel)]/95 px-3 py-3 backdrop-blur-xl sm:px-4">
        <div className="mx-auto flex max-w-[1680px] items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[color:var(--accent)] text-white shadow-sm">
            <FileCode2 size={21} />
          </div>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            onFocus={() => title === emptyTitle && setTitle("")}
            onBlur={() => !title.trim() && setTitle(emptyTitle)}
            className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-2 text-base font-black outline-none transition focus:border-[color:var(--line)] focus:bg-[color:var(--panel-solid)]"
            aria-label="Document title"
          />
          <div className="hidden items-center gap-2 rounded-lg border border-[color:var(--line)] px-3 py-2 text-sm font-bold text-[color:var(--muted)] lg:flex">
            <Save size={15} className={saveStatus === "Saved" ? "text-[color:var(--success)]" : "text-[color:var(--warning)]"} />
            {saveStatus}
          </div>
          <IconButton label="New note" icon={Plus} onClick={newNote} />
          <IconButton label="Copy rendered HTML" icon={Copy} onClick={copyRenderedHtml} />
          <button
            onClick={exportHtml}
            className="flex h-10 items-center gap-2 rounded-lg border border-[color:var(--line)] bg-[color:var(--panel-solid)] px-3 text-sm font-black transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent)]"
          >
            <Download size={17} />
            <span className="hidden sm:inline">HTML</span>
          </button>
          <button
            onClick={exportPdf}
            disabled={pdfStatus === "exporting"}
            className="flex h-10 items-center gap-2 rounded-lg border border-[color:var(--line)] bg-[color:var(--panel-solid)] px-3 text-sm font-black transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent)] disabled:cursor-wait disabled:opacity-60"
          >
            <FileText size={17} />
            <span className="hidden sm:inline">{pdfStatus === "exporting" ? "PDF..." : "PDF"}</span>
          </button>
          <button
            onClick={() => setPdfExportTheme(pdfExportTheme === "light" ? "dark" : "light")}
            title="Toggle PDF export theme"
            className="flex h-10 items-center gap-2 rounded-lg border border-[color:var(--line)] bg-[color:var(--panel-solid)] px-3 text-sm font-black transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent)]"
          >
            {pdfExportTheme === "light" ? <Moon size={17} /> : <Sun size={17} />}
            <span className="hidden sm:inline">{pdfExportTheme === "light" ? "PDF Dark" : "PDF Light"}</span>
          </button>
          <IconButton label="Print preview" icon={FileCode2} onClick={() => window.print()} />
          <IconButton label="Toggle theme" icon={theme === "paper" ? Moon : Sun} onClick={() => setTheme(theme === "paper" ? "night" : "paper")} />
        </div>
      </header>

      <div className="html-workspace mx-auto max-w-[1680px]">
        <aside className="glass-panel scrollbar-thin max-h-[calc(100vh-6rem)] overflow-auto rounded-lg p-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[color:var(--muted)]">Insert</p>
              <h2 className="text-lg font-black">HTML Blocks</h2>
            </div>
            <Palette size={20} className="text-[color:var(--accent)]" />
          </div>

          <section className="mb-5">
            <div className="mb-2 flex items-center gap-2 text-sm font-black">
              <Highlighter size={17} className="text-[color:var(--accent)]" />
              Color boxes
            </div>
            <div className="grid grid-cols-5 gap-2">
              {colorBoxes.map((box) => (
                <button
                  key={box.className}
                  onClick={() => insertHtml(box.html)}
                  title={`${box.name} color box`}
                  aria-label={`${box.name} color box`}
                  className="h-11 rounded-lg border border-[color:var(--line)] bg-[color:var(--panel-solid)] p-1 transition hover:-translate-y-0.5 hover:border-[color:var(--accent)]"
                >
                  <span className="block h-full rounded-md" style={{ background: box.swatch }} />
                </button>
              ))}
            </div>
          </section>

          <section className="grid gap-2">
            {snippets.map((snippet) => {
              const Icon = snippet.icon;
              return (
                <button
                  key={snippet.label}
                  onClick={() => insertHtml(snippet.html)}
                  className="flex min-h-12 items-center gap-3 rounded-lg border border-[color:var(--line)] bg-[color:var(--panel-solid)] px-3 py-2 text-left text-sm font-black transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent)]"
                >
                  <Icon size={18} />
                  {snippet.label}
                </button>
              );
            })}
          </section>

          <section className="mt-5">
            <div className="mb-2 flex items-center gap-2 text-sm font-black">
              <LayoutTemplate size={17} className="text-[color:var(--accent)]" />
              Templates
            </div>
            <div className="grid gap-2">
              {templates.map((template) => (
                <button
                  key={template.name}
                  onClick={() => loadTemplate(template)}
                  className="rounded-lg border border-[color:var(--line)] bg-[color:var(--panel-solid)] px-3 py-2 text-left text-sm font-black transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent)]"
                >
                  {template.name}
                </button>
              ))}
            </div>
          </section>
        </aside>

        <section className="glass-panel min-h-[calc(100vh-6rem)] overflow-hidden rounded-lg">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[color:var(--line)] p-3">
            <div className="flex items-center gap-2 font-black">
              <SquarePen size={18} className="text-[color:var(--accent)]" />
              HTML Editor
            </div>
            <div className="flex items-center gap-2">
              <ToolbarButton label="Tint box" icon={Highlighter} onClick={() => insertHtml(colorBoxes[0].html)} />
              <ToolbarButton label="Code block" icon={Code2} onClick={() => insertHtml(snippets[3].html)} />
              <ToolbarButton label="Math block" icon={Sigma} onClick={() => insertHtml(snippets[4].html)} />
              <ToolbarButton label="List" icon={List} onClick={() => insertHtml("<ul>\n  <li>Point one</li>\n  <li>Point two</li>\n</ul>")} />
              <ViewModeControl viewMode={viewMode} setViewMode={setViewMode} />
            </div>
          </div>

          <div className={`grid h-[calc(100vh-10.3rem)] ${viewMode === "split" ? "lg:grid-cols-2" : "grid-cols-1"}`}>
            {viewMode !== "preview" && (
              <textarea
                ref={textareaRef}
                value={html}
                onChange={(event) => setHtml(event.target.value)}
                placeholder="<h1>Start your note</h1>"
                spellCheck={false}
                className={`editor-textarea scrollbar-thin h-full resize-none border-0 bg-transparent p-5 font-mono text-sm leading-7 text-[color:var(--ink)] outline-none placeholder:text-[color:var(--muted)] ${
                  viewMode === "split" ? "border-r border-[color:var(--line)]" : ""
                }`}
                aria-label="HTML source editor"
              />
            )}

            {viewMode !== "edit" && (
              <article className="note-preview html-preview scrollbar-thin h-full overflow-auto bg-[color:var(--panel-solid)] p-6">
                <div dangerouslySetInnerHTML={{ __html: rendered }} />
              </article>
            )}
          </div>
        </section>

        <aside className="glass-panel scrollbar-thin max-h-[calc(100vh-6rem)] overflow-auto rounded-lg p-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[color:var(--muted)]">Document</p>
              <h2 className="text-lg font-black">Export Page</h2>
            </div>
            <LayoutTemplate size={20} className="text-[color:var(--accent)]" />
          </div>

          <div className="mb-4 grid grid-cols-2 gap-2 text-center text-xs font-black">
            <StatBlock value={wordCount} label="Words" />
            <StatBlock value={html.length} label="Chars" />
          </div>

          <div className="grid gap-2">
            <button onClick={exportHtml} className="flex items-center gap-2 rounded-lg border border-[color:var(--line)] bg-[color:var(--panel-solid)] px-3 py-2 text-left text-sm font-black transition hover:border-[color:var(--accent)]">
              <Download size={17} />
              Export complete HTML page
            </button>
            <button onClick={exportPdf} disabled={pdfStatus === "exporting"} className="flex items-center gap-2 rounded-lg border border-[color:var(--line)] bg-[color:var(--panel-solid)] px-3 py-2 text-left text-sm font-black transition hover:border-[color:var(--accent)] disabled:cursor-wait disabled:opacity-60">
              <FileText size={17} />
              {pdfStatus === "exporting" ? "Exporting PDF..." : "Export as PDF"}
            </button>
            <button onClick={copyRenderedHtml} className="flex items-center gap-2 rounded-lg border border-[color:var(--line)] bg-[color:var(--panel-solid)] px-3 py-2 text-left text-sm font-black transition hover:border-[color:var(--accent)]">
              <Copy size={17} />
              Copy rendered body
            </button>
            <button onClick={exportBody} className="flex items-center gap-2 rounded-lg border border-[color:var(--line)] bg-[color:var(--panel-solid)] px-3 py-2 text-left text-sm font-black transition hover:border-[color:var(--accent)]">
              <FileCode2 size={17} />
              Export body only
            </button>
            <button onClick={() => window.print()} className="flex items-center gap-2 rounded-lg border border-[color:var(--line)] bg-[color:var(--panel-solid)] px-3 py-2 text-left text-sm font-black transition hover:border-[color:var(--accent)]">
              <Eye size={17} />
              Print preview
            </button>
            <button onClick={() => setHtml("")} className="flex items-center gap-2 rounded-lg border border-[color:var(--line)] bg-[color:var(--panel-solid)] px-3 py-2 text-left text-sm font-black text-[color:var(--danger)] transition hover:border-[color:var(--danger)]">
              <Trash2 size={17} />
              Clear editor
            </button>
          </div>

          <div className="mt-5 rounded-lg border border-[color:var(--line)] bg-[color:var(--panel)] p-3">
            <div className="mb-2 flex items-center gap-2 font-black">
              <Sparkles size={17} className="text-[color:var(--accent)]" />
              Blocks
            </div>
            <p className="m-0 text-sm leading-6 text-[color:var(--muted)]">
              Math blocks render KaTeX from <code className="rounded bg-[color:var(--panel-solid)] px-1">.math-block</code>. Color boxes export with their tint styles.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}

function IconButton({ label, icon: Icon, onClick }: { label: string; icon: typeof Braces; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[color:var(--line)] bg-[color:var(--panel-solid)] text-[color:var(--ink)] transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent)]"
    >
      <Icon size={18} />
    </button>
  );
}

function ToolbarButton({ label, icon: Icon, onClick }: { label: string; icon: typeof Braces; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[color:var(--line)] bg-[color:var(--panel-solid)] transition hover:border-[color:var(--accent)] hover:text-[color:var(--accent)]"
    >
      <Icon size={16} />
    </button>
  );
}

function ViewModeControl({ viewMode, setViewMode }: { viewMode: ViewMode; setViewMode: (mode: ViewMode) => void }) {
  return (
    <div className="flex overflow-hidden rounded-lg border border-[color:var(--line)] bg-[color:var(--panel-solid)]">
      <ModeButton label="Edit" icon={SquarePen} active={viewMode === "edit"} onClick={() => setViewMode("edit")} />
      <ModeButton label="Split" icon={Braces} active={viewMode === "split"} onClick={() => setViewMode("split")} />
      <ModeButton label="Preview" icon={Eye} active={viewMode === "preview"} onClick={() => setViewMode("preview")} />
    </div>
  );
}

function ModeButton({ label, icon: Icon, active, onClick }: { label: string; icon: typeof Braces; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`flex h-9 w-9 items-center justify-center transition ${active ? "bg-[color:var(--accent)] text-white" : "hover:text-[color:var(--accent)]"}`}
    >
      <Icon size={16} />
    </button>
  );
}

function StatBlock({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-lg border border-[color:var(--line)] bg-[color:var(--panel-solid)] p-3">
      <div className="text-lg">{value}</div>
      <div className="text-[color:var(--muted)]">{label}</div>
    </div>
  );
}
