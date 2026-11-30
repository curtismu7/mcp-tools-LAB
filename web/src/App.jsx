import React, { useCallback, useEffect, useState } from "react";
import ShelfLink from "./components/ShelfLink.jsx";
import VerifyMark from "./components/VerifyMark.jsx";
// Opened from Customer Agent LAB (UC-LEARN3 and UC-LEARN4 route here): strip + header Back only, nothing preselected.
import ReturnLink from "./return-link/ReturnLink.jsx";
import { get, post } from "./lib/api.js";
import Connect from "./pages/Connect.jsx";
import Server from "./pages/Server.jsx";
import Offline from "./pages/Offline.jsx";
import Stories from "./pages/Stories.jsx";
import Diagram from "./pages/Diagram.jsx";
import Limits from "./pages/Limits.jsx";
import Gateway from "./pages/Gateway.jsx";
import Proxy from "./pages/Proxy.jsx";
import ReleaseBanner from "./components/ReleaseBanner.jsx";
import { useGateway } from "./lib/gateway.js";
import { PresentBar, PresentProvider, usePresent } from "./present/PresentMode.jsx";
import TopMenu from "./top-menu/TopMenu.jsx";
import TalkTrackDialog from "./talk-track/TalkTrackDialog.jsx";
import HelpDialog from "./help-dialog/HelpDialog.jsx";
import { HELP_SECTIONS } from "./helpContent";
import talkMd from "../../docs/talk-track.md?raw";

const PAGES = [["connect", "Connect"], ["server", "Server"], ["proxy", "Live proxy"], ["offline", "Scan a snapshot"], ["gateway", "Entitled listing"], ["stories", "Stories"], ["diagram", "How it fits"], ["limits", "Limits", true]];
const store = {
  read(k) { try { return localStorage.getItem(k); } catch { return null; } },
  write(k, v) { try { localStorage.setItem(k, v); } catch { /* storage may be blocked */ } },
};

function Shell() {
  const [talkOpen, setTalkOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const talkSteps = (() => {
    const steps = []; let n = 0;
    for (const line of talkMd.split("\n")) {
      const m = line.match(/^\d+\.\s+(?:"(.+?)"|\*\*(.+?)\.\*\*\s*(.*))$/);
      if (m) { n += 1; steps.push({ id: `s${n}`, title: (m[1] || m[2]).slice(0, 60), say: m[1] || m[3] }); }
    }
    return steps.length ? steps : [{ id: "s1", title: "Talk track", say: talkMd.slice(0, 600) }];
  })();
  const presentCtx = usePresent();
  const [page, setPage] = useState(() => (PAGES.some(([id]) => id === window.location.hash.slice(1)) ? window.location.hash.slice(1) : "connect"));
  const [theme, setTheme] = useState(() => store.read("mcp-tools-theme") || "system");
  const [config, setConfig] = useState(null);
  const [modeInfo, setModeInfo] = useState(null);
  const [modeNote, setModeNote] = useState("");
  const [active, setActive] = useState(null); // the opened connection (public view: a token only ever shows "set")
  const [scans, setScans] = useState({}); // connection id -> {report, listed}; this session only
  const gw = useGateway(); // the simulated gateway: lives here so one Reset can restore it with the diagram

  useEffect(() => { get("/api/config").then((r) => setConfig(r.data)); }, []);
  // Rule 19: the header toggle asks the server (server-side mode), then reloads the data this session shows.
  useEffect(() => { get("/api/info").then((r) => setModeInfo(r.data)).catch(() => {}); }, []);
  const chooseMode = useCallback((source) => {
    if (source === (modeInfo?.source || "mock")) return;
    post("/api/mode", { source }).then((r) => {
      if (r.ok && r.data?.source) { setModeInfo(r.data); setModeNote(""); get("/api/config").then((c) => setConfig(c.data)); }
      else setModeNote(r.data?.message || `the switch was refused (HTTP ${r.status})`);
    }).catch((e) => setModeNote(e.message));
  }, [modeInfo]);
  useEffect(() => {
    if (theme === "system") document.documentElement.removeAttribute("data-theme"); else document.documentElement.setAttribute("data-theme", theme);
    store.write("mcp-tools-theme", theme);
  }, [theme]);
  useEffect(() => { window.location.hash = page; }, [page]);
  useEffect(() => { document.title = `${PAGES.find(([id]) => id === page)?.[1] || "MCP tools"} · MCP tools`; }, [page]);

  const open = (c, go = true) => { setActive(c); if (go) setPage("server"); };
  const clear = (id) => { setScans((s) => { const { [id]: _gone, ...rest } = s; return rest; }); setActive((a) => (a?.id === id ? null : a)); };
  const [resetNote, setResetNote] = useState("");
  const reset = useCallback(async () => {
    try {
      await post("/api/reset");
      await gw.reset();
      setScans({});
      setActive(null);
      setResetNote("Reset: saved connections are gone, the simulated gateway is back to its default, this session's scans are cleared.");
    } catch (e) { setResetNote(`Reset failed: ${e.message}`); }
  }, [gw]);

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }}>Skip to content</a>
      <header className="shell-bar">
        <span className="shell-brand">
          <span className="shell-logo" aria-hidden="true">MCP</span>
          <h1>MCP tools</h1>
          {modeInfo?.source === "real"
            ? <span className="shell-badge shell-badge--real" data-testid="mode-badge">Real</span>
            : <span className="shell-badge" data-testid="mode-badge">Mock</span>}
        </span>
        <nav className="shell-nav" aria-label="Pages">
          {PAGES.map(([id, label, admin]) => (
            <a key={id} href={`#${id}`} aria-current={page === id ? "page" : undefined} data-admin-only={admin ? "" : undefined} onClick={(e) => { e.preventDefault(); setPage(id); }}>{label}</a>
          ))}
        </nav>
        <TopMenu
          mode={{
            value: modeInfo?.source === "real" ? "real" : "mock",
            onChange: chooseMode,
            realAvailable: modeInfo ? modeInfo.realAvailable !== false : null,
            realHint: modeInfo?.realAvailable === false ? modeInfo.realReason : undefined,
          }}
          theme={{ value: theme === "system" ? "auto" : theme, onChange: (v) => setTheme(v === "auto" ? "system" : v) }}
          present={{ active: presentCtx?.present, onToggle: () => presentCtx?.set(!presentCtx?.present) }}
          talkTrack={{ active: talkOpen, onToggle: () => setTalkOpen((v) => !v) }}
          help={{ onClick: () => setHelpOpen(true), title: "What this lab is, and what is simulated" }}
          version={modeInfo?.version || null}
          onReset={reset}
        >
          <ReturnLink app="mcp-tools" variant="header" />
          <ShelfLink />
          <VerifyMark id="mcp-tools" />
        </TopMenu>
      </header>
      <main className="page" id="main" tabIndex={-1}>
        <ReleaseBanner config={config} source={modeInfo?.source || "mock"} />
        <ReturnLink app="mcp-tools" />
        {config?.mockOnly && <p className="notice" role="note" data-testid="mock-banner">Hosted, simulated mock: sample data only, nothing leaves this server</p>}
        {modeNote && <p className="notice" role="status" data-testid="mode-note">{modeNote}</p>}
        {resetNote && <p className="notice" role="status" data-testid="reset-note">{resetNote}</p>}
        <PresentBar />
        {page === "connect" && <Connect config={config} activeId={active?.id} onOpen={open} onRemoved={clear} />}
        {page === "server" && <Server key={active?.id || "none"} conn={active} scan={active ? scans[active.id] : null} onScanned={(id, data) => setScans((s) => ({ ...s, [id]: data }))} onMissing={() => active && clear(active.id)} mockOnly={Boolean(config?.mockOnly)} />}
        {page === "proxy" && <Proxy modeSource={modeInfo?.source || "mock"} />}
        {page === "offline" && <Offline config={config} />}
        {page === "gateway" && <Gateway gw={gw} modeSource={modeInfo?.source || "mock"} theme={theme} onNavigate={setPage} />}
        {page === "stories" && <Stories />}
        {page === "diagram" && <Diagram theme={theme} onNavigate={setPage} gw={gw} />}
        {page === "limits" && <Limits />}
      <TalkTrackDialog isOpen={talkOpen} onClose={() => setTalkOpen(false)} talk={talkSteps} />
      <HelpDialog isOpen={helpOpen} onClose={() => setHelpOpen(false)} sections={HELP_SECTIONS} docsUrl="https://github.com/curtismu7/mcp-tools-LAB#readme" />

      </main>
    </>
  );
}

export default function App() {
  return <PresentProvider><Shell /></PresentProvider>;
}
