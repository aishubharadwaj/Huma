import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownUp, Check, Clipboard, Download, FileText, Feather, LoaderCircle,
  RotateCcw, Sparkles, WandSparkles, AlertCircle, ShieldCheck, Copy
} from "lucide-react";

const API_BASE = ""; // Same-origin /api routes on Vercel and through the Vite dev proxy.

const styles = [
  { id: "natural", name: "Natural", detail: "Clear and balanced" },
  { id: "academic", name: "Academic", detail: "Precise and scholarly" },
  { id: "professional", name: "Professional", detail: "Polished and direct" },
  { id: "conversational", name: "Conversational", detail: "Relaxed and approachable" },
];

function countWords(value) {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

export default function App() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [style, setStyle] = useState("natural");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [warnings, setWarnings] = useState([]);
  const [apiStatus, setApiStatus] = useState("checking");
  const [copied, setCopied] = useState(false);

  const inputWords = useMemo(() => countWords(input), [input]);
  const outputWords = useMemo(() => countWords(output), [output]);

  useEffect(() => {
    fetch(`${API_BASE}/api/health`)
      .then((res) => res.ok ? res.json() : Promise.reject())
      .then((data) => setApiStatus(data.api_key_configured ? "ready" : "no-key"))
      .catch(() => setApiStatus("offline"));
  }, []);

  async function handleHumanize() {
    setError("");
    setWarnings([]);
    setCopied(false);

    if (!input.trim()) {
      setError("Add some text first, then we'll polish it.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/humanize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input, style }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The request failed.");
      setOutput(data.humanized || "");
      setWarnings(data.warnings || []);
    } catch (err) {
      setError(err.message || "Couldn't connect to the backend. Is Flask running?");
    } finally {
      setLoading(false);
    }
  }

  async function copyOutput() {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Clipboard access was blocked by your browser. Select and copy the text manually.");
    }
  }

  function downloadOutput() {
    if (!output) return;
    const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "humanized-text.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function resetAll() {
    setInput("");
    setOutput("");
    setError("");
    setWarnings([]);
    setCopied(false);
  }

  const statusText = {
    checking: "Checking backend",
    ready: "AI engine connected",
    "no-key": "API key needed",
    offline: "Backend offline",
  }[apiStatus];

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Humanly home">
          <span className="brand-mark"><Feather size={19} /></span>
          <span>humanly<span className="brand-dot">.</span></span>
        </a>
        <div className={`connection ${apiStatus}`}>
          <span className="status-dot" />
          {statusText}
        </div>
      </header>

      <section className="hero">
        <div className="eyebrow"><Sparkles size={14} /> YOUR WRITING, REFINED</div>
        <h1>Make every word<br /><span>sound like you.</span></h1>
        <p className="hero-copy">
          A thoughtful AI writing editor that makes your text clearer, more natural,
          and easier to read — without losing what you meant.
        </p>
      </section>

      <section className="workspace">
        <div className="toolbar">
          <div>
            <span className="section-kicker">01 / WRITING STYLE</span>
            <h2>Choose your voice</h2>
          </div>
          <button className="reset-button" onClick={resetAll} type="button">
            <RotateCcw size={14} /> Reset
          </button>
        </div>

        <div className="style-grid">
          {styles.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`style-option ${style === item.id ? "selected" : ""}`}
              onClick={() => setStyle(item.id)}
            >
              <span className="style-name">{item.name}</span>
              <span className="style-detail">{item.detail}</span>
              {style === item.id && <span className="selected-check"><Check size={12} /></span>}
            </button>
          ))}
        </div>

        <div className="editor-grid">
          <section className="editor-card">
            <div className="card-heading">
              <div className="card-title"><FileText size={16} /> Original text</div>
              <span className="muted-label">INPUT</span>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste or write your text here..."
              maxLength={12000}
              spellCheck="true"
            />
            <div className="editor-footer">
              <span>{inputWords} words · {input.length.toLocaleString()} / 12,000 characters</span>
              <button type="button" className="text-button" onClick={() => setInput("")}>Clear text</button>
            </div>
          </section>

          <section className="editor-card output-card">
            <div className="card-heading">
              <div className="card-title"><WandSparkles size={16} /> Refined version</div>
              <span className="muted-label">OUTPUT</span>
            </div>
            <div className={`output-area ${!output ? "empty" : ""}`}>
              {loading ? (
                <div className="loading-state">
                  <LoaderCircle className="spin" size={25} />
                  <strong>Refining your writing</strong>
                  <span>Checking flow, clarity, and tone...</span>
                </div>
              ) : output ? (
                <div className="output-text">{output}</div>
              ) : (
                <div className="empty-state">
                  <span className="empty-icon"><Sparkles size={20} /></span>
                  <strong>Your refined text will appear here</strong>
                  <span>Choose a style, then hit the button below.</span>
                </div>
              )}
            </div>
            <div className="editor-footer">
              <span>{outputWords} words · {output.length.toLocaleString()} characters</span>
              <div className="output-actions">
                <button type="button" className="icon-button" onClick={copyOutput} disabled={!output} title="Copy output">
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                </button>
                <button type="button" className="icon-button" onClick={downloadOutput} disabled={!output} title="Download text">
                  <Download size={15} />
                </button>
              </div>
            </div>
          </section>
        </div>

        {error && <div className="alert error-alert"><AlertCircle size={17} /> <span>{error}</span></div>}
        {warnings.length > 0 && (
          <div className="alert warning-alert">
            <AlertCircle size={17} />
            <div><strong>Review the result</strong>{warnings.map((warning, index) => <p key={index}>{warning}</p>)}</div>
          </div>
        )}

        <div className="action-row">
          <div className="privacy-note"><ShieldCheck size={15} /> Your API key stays on the backend.</div>
          <button className="humanize-button" type="button" onClick={handleHumanize} disabled={loading || !input.trim()}>
            {loading ? <LoaderCircle className="spin" size={17} /> : <Sparkles size={17} />}
            {loading ? "Working..." : "Refine my text"}
          </button>
        </div>
      </section>

      <section className="bottom-note">
        <div className="note-icon"><ShieldCheck size={18} /></div>
        <div>
          <strong>Your ideas stay yours.</strong>
          <p>Review the rewrite before using it. AI can occasionally alter nuance or omit details, so always verify important facts and citations.</p>
        </div>
      </section>

      <footer>
        <span>humanly<span className="brand-dot">.</span></span>
        <span>Thoughtful writing, powered by AI.</span>
      </footer>
    </main>
  );
}
