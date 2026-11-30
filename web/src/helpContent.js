// What the Help dialog says. Plain, and as hedged as the rest of the lab (rule 2): what was measured, what is simulated, what is UNVERIFIED.
export const HELP_SECTIONS = [
  {
    heading: "What this lab is",
    body: "A tester: connect to an MCP server, list what it offers, scan that metadata for poison BEFORE an agent ingests it, and only then call tools, with an explicit confirm step. The scanner reports; it never blocks, and it never changes a server's data. There is also an offline mode: paste or load a tools/list JSON snapshot and scan it with no server at all."
  },
  {
    heading: "What was measured, and what was not",
    body: [
      "The scanner's 19 rules are heuristics checked against the hostile server and unit fixtures only; there is no corpus of real-world servers behind them, so the false-positive rate on real servers is unknown. The stdio transport was tested against a small fixture server, not third-party MCP servers.",
      "The Ping release claims around entitled listing are simulated here: per-tool filtering per caller is UNVERIFIED on our tenant. An always-on test scans a committed snapshot of what the real hostile-mcp server serves, so the criteria are pinned, but a snapshot can go stale."
    ]
  },
  {
    heading: "How to use the page",
    body: [
      "Header pages: Connect, Server, Live proxy, Scan a snapshot, Entitled listing, Stories, How it fits, Limits. Connect: an 'Our servers' dropdown fills every field for a server this family runs; saved connections, HTTP or stdio, write-only token.",
      "Server: Tools / Resources / Prompts, a scan-before-first-use banner, Scan, the verdict with findings by severity and evidence, and 'what this scan cannot catch'. A tool's Run button opens the call form inside that card; Review call and the confirm step stay there — Run itself sends nothing.",
      "Live proxy turns this tool into a local debugging passthrough: copy the shown 'claude mcp add ...' command and every JSON-RPC message shows in the flow table. The confirm step does not apply to calls an agent makes through the proxy."
    ]
  },
  {
    heading: "Mock and Real",
    body: "Mock: the two built-in sample servers answered in this process, no socket, no outbound call; the hosted mock has no Real and a banner says so. Real (header toggle): the page asks your own gateway's MCP aggregate apps with your agent keys — it compares what each app lists and calls a hidden name to see the refusal, never a listed tool. Real that is not configured answers 409 with the reason. A scan of a filtered list covers only what that caller sees, so a clean result is not clean for other callers. Reset clears this session: connections, scans, flags and the diagram."
  }
];
