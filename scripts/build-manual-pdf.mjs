import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { marked } from "marked";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const md = readFileSync(join(root, "docs/USER_MANUAL.md"), "utf8");
const body = marked.parse(md, { gfm: true });
const icon = join(root, "app/icon.png");

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>SchoolShield User Manual</title>
  <style>
    @page { size: A4; margin: 18mm 16mm 20mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "Plus Jakarta Sans", "Segoe UI", Helvetica, Arial, sans-serif;
      color: #14211f;
      font-size: 11pt;
      line-height: 1.45;
      margin: 0;
    }
    .cover {
      display: flex;
      align-items: center;
      gap: 18px;
      padding: 8px 0 22px;
      border-bottom: 4px solid #0e4b45;
      margin-bottom: 22px;
    }
    .cover img { width: 64px; height: 64px; }
    .cover h1 {
      font-size: 26pt;
      margin: 0 0 4px;
      color: #0e4b45;
      letter-spacing: -0.03em;
    }
    .cover p { margin: 0; color: #5c6b68; font-size: 10.5pt; }
    h1 { display: none; }
    h2 {
      color: #0e4b45;
      font-size: 14.5pt;
      margin: 1.4em 0 0.5em;
      page-break-after: avoid;
      border-bottom: 1px solid #e4ddd0;
      padding-bottom: 4px;
    }
    h3 {
      color: #0e4b45;
      font-size: 12pt;
      margin: 1em 0 0.35em;
      page-break-after: avoid;
    }
    p, li { orphans: 3; widows: 3; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 10px 0 16px;
      font-size: 9.5pt;
      page-break-inside: avoid;
    }
    th, td {
      border: 1px solid #e4ddd0;
      padding: 6px 8px;
      text-align: left;
      vertical-align: top;
    }
    th { background: #0e4b45; color: #fff; font-weight: 600; }
    tr:nth-child(even) td { background: #f4f0e6; }
    code {
      font-family: ui-monospace, Menlo, Consolas, monospace;
      font-size: 0.88em;
      background: #f4f0e6;
      padding: 1px 4px;
      border-radius: 3px;
    }
    pre {
      background: #0e4b45;
      color: #f4f0e6;
      padding: 12px 14px;
      border-radius: 8px;
      font-size: 9pt;
      white-space: pre-wrap;
    }
    pre code { background: none; color: inherit; padding: 0; }
    hr { border: none; border-top: 1px solid #e4ddd0; margin: 18px 0; }
    strong { color: #082f2c; }
    .footer-note { color: #5c6b68; font-size: 9pt; margin-top: 28px; }
  </style>
</head>
<body>
  <div class="cover">
    <img src="${icon}" alt="SchoolShield" />
    <div>
      <h1 style="display:block;border:0;margin:0;font-size:26pt;padding:0">SchoolShield</h1>
      <p>User manual · Security &amp; attendance · Greenfield Academy demo</p>
    </div>
  </div>
  ${body}
  <p class="footer-note">SchoolShield user manual. OTP is shown on screen in this version (not emailed or sent by SMS). Demo password SchoolShield1 · OTP 000000.</p>
</body>
</html>`;

mkdirSync(join(root, "docs"), { recursive: true });
const htmlPath = join(root, "docs/manual-print.html");
const pdfPath = join(root, "docs/SchoolShield-User-Manual.pdf");
writeFileSync(htmlPath, html);

const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const result = spawnSync(
  chrome,
  [
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    `--print-to-pdf=${pdfPath}`,
    `file://${htmlPath}`,
  ],
  { stdio: "inherit" },
);

if (result.status !== 0) {
  console.error("Chrome failed to print PDF");
  process.exit(result.status ?? 1);
}
console.log("Wrote", pdfPath);
