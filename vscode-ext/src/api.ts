export type EvidenceSpan = {
  start_line: number;
  start_col: number;
  end_line: number;
  end_col: number;
};

export type Claim = {
  text: string;
  confidence: "high" | "medium" | "low";
  evidence: EvidenceSpan[];
};

export type Report = {
  summary: string;
  steps: string[];
  io: {
    inputs: string[];
    outputs: string[];
    side_effects: string[];
  };
  assumptions: string[];
  risks: string[];
  diagrams: {
    control_flow_mermaid?: string;
  };
  claims: Claim[];
};

export function analyzeDummy(code: string, cursorLine: number, cursorCol: number): Report {
  // Very simple heuristics: detect a nearby "def " line (Python) for demo purposes.
  const lines = code.split(/\r?\n/);
  let funcName = "selected_function";

  for (let i = cursorLine; i >= 0; i--) {
    const m = lines[i]?.match(/^\s*def\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/);
    if (m) {
      funcName = m[1];
      break;
    }
  }

  const mermaid = [
    "flowchart TD",
    "  A([start]) --> B{input valid?}",
    "  B -- no --> E([raise / return error])",
    "  B -- yes --> C[transform data]",
    "  C --> D([return result])"
  ].join("\n");

  return {
    summary: `Explains function **${funcName}** near the cursor (dummy output).`,
    steps: [
      "Read inputs and validate basic constraints.",
      "Perform main transformation / business logic.",
      "Return result or raise on invalid input."
    ],
    io: {
      inputs: ["(inferred) function args"],
      outputs: ["(inferred) return value"],
      side_effects: ["None detected (dummy)"]
    },
    assumptions: [
      "Inputs are the expected types (not enforced).",
      "Helper calls behave as documented."
    ],
    risks: [
      "Edge cases: empty input / None handling.",
      "Error path consistency (raise vs return).",
      "Hidden side-effects in helper calls."
    ],
    diagrams: {
      control_flow_mermaid: mermaid
    },
    claims: [
      {
        text: "There is an early validation step before main logic (dummy claim).",
        confidence: "low",
        evidence: [
          {
            start_line: Math.max(0, cursorLine - 2),
            start_col: 0,
            end_line: Math.min(lines.length - 1, cursorLine + 2),
            end_col: 0
          }
        ]
      }
    ]
  };
}