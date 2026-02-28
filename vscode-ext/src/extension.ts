import * as vscode from "vscode";
import { ComprehensionPanel } from "./panel";
import { analyzeDummy } from "./api";

export function activate(context: vscode.ExtensionContext) {
  const disposable = vscode.commands.registerCommand(
    "comprehensionCopilot.explainFunction",
    async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showErrorMessage("No active editor.");
        return;
      }

      const doc = editor.document;
      const code = doc.getText();
      const pos = editor.selection.active;

      // v1: dummy analysis (no backend yet)
      const report = analyzeDummy(code, pos.line, pos.character);

      ComprehensionPanel.show(context, {
        report,
        fileName: doc.fileName,
        cursor: { line: pos.line, col: pos.character }
      });
    }
  );

  context.subscriptions.push(disposable);
}

export function deactivate() {}