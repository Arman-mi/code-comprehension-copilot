"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ComprehensionPanel = void 0;
const vscode = __importStar(require("vscode"));
class ComprehensionPanel {
    static current;
    panel;
    ctx;
    static show(ctx, input) {
        const column = vscode.ViewColumn.Beside;
        if (ComprehensionPanel.current) {
            ComprehensionPanel.current.update(input);
            ComprehensionPanel.current.panel.reveal(column);
            return;
        }
        const panel = vscode.window.createWebviewPanel("comprehensionCopilot", "Comprehension Copilot", column, {
            enableScripts: true,
            retainContextWhenHidden: true
        });
        ComprehensionPanel.current = new ComprehensionPanel(ctx, panel);
        ComprehensionPanel.current.update(input);
        panel.onDidDispose(() => {
            ComprehensionPanel.current = undefined;
        });
    }
    constructor(ctx, panel) {
        this.ctx = ctx;
        this.panel = panel;
        // Handle messages later (click-to-highlight, etc.)
        this.panel.webview.onDidReceiveMessage(async (msg) => {
            if (msg?.type === "noop")
                return;
        });
    }
    update(input) {
        this.panel.webview.html = this.renderHtml(input);
    }
    renderHtml(input) {
        const { report, fileName, cursor } = input;
        const mermaidText = report.diagrams.control_flow_mermaid ?? "flowchart TD\n  A[No diagram]";
        // Mermaid via CDN inside webview (fine for MVP). Later we can bundle locally.
        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy"
        content="default-src 'none'; img-src https: data:; style-src 'unsafe-inline' https:; script-src 'unsafe-inline' https:;">
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Comprehension Copilot</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 16px; }
    .meta { opacity: 0.8; font-size: 12px; margin-bottom: 12px; }
    h2 { margin: 18px 0 6px; }
    ul { margin: 6px 0 0 18px; }
    .card { border: 1px solid rgba(127,127,127,0.35); border-radius: 12px; padding: 12px 14px; margin: 10px 0; }
    .pill { display: inline-block; padding: 2px 8px; border-radius: 999px; border: 1px solid rgba(127,127,127,0.35); font-size: 12px; margin-right: 6px;}
    .claim { padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(127,127,127,0.35); margin: 8px 0; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace; font-size: 12px; }
    .mermaid { border: 1px dashed rgba(127,127,127,0.45); border-radius: 12px; padding: 10px; overflow-x: auto; }
  </style>
</head>
<body>
  <div class="meta">
    <span class="pill">File</span> ${escapeHtml(fileName)}<br/>
    <span class="pill">Cursor</span> line ${cursor.line + 1}, col ${cursor.col + 1}
  </div>

  <div class="card">
    <h2>What it does</h2>
    <div>${markdownish(report.summary)}</div>
  </div>

  <div class="card">
    <h2>How it works</h2>
    <ul>
      ${report.steps.map(s => `<li>${escapeHtml(s)}</li>`).join("")}
    </ul>
  </div>

  <div class="card">
    <h2>Inputs / Outputs / Side effects</h2>
    <div><b>Inputs</b><ul>${report.io.inputs.map(x => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div>
    <div><b>Outputs</b><ul>${report.io.outputs.map(x => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div>
    <div><b>Side effects</b><ul>${report.io.side_effects.map(x => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div>
  </div>

  <div class="card">
    <h2>Assumptions</h2>
    <ul>${report.assumptions.map(x => `<li>${escapeHtml(x)}</li>`).join("")}</ul>
  </div>

  <div class="card">
    <h2>Risks / review checklist</h2>
    <ul>${report.risks.map(x => `<li>${escapeHtml(x)}</li>`).join("")}</ul>
  </div>

  <div class="card">
    <h2>Control flow</h2>
    <div class="mermaid mono">${escapeHtml(mermaidText)}</div>
  </div>

  <div class="card">
    <h2>Claims (with evidence)</h2>
    ${report.claims.map(c => `
      <div class="claim">
        <div><b>${escapeHtml(c.text)}</b></div>
        <div class="meta">confidence: ${escapeHtml(c.confidence)}</div>
        <div class="mono meta">evidence spans: ${escapeHtml(JSON.stringify(c.evidence))}</div>
      </div>
    `).join("")}
  </div>

  <script type="module">
    import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs";
    mermaid.initialize({ startOnLoad: true });
  </script>
</body>
</html>`;
    }
}
exports.ComprehensionPanel = ComprehensionPanel;
function escapeHtml(s) {
    return s
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}
// minimal: allows **bold** only for the dummy summary
function markdownish(s) {
    const esc = escapeHtml(s);
    return esc.replaceAll(/\*\*(.+?)\*\*/g, "<b>$1</b>");
}
