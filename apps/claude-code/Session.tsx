import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Composer, Queue, RunStatus } from "./Composer";
import { useUI } from "./context";
import { ConfirmDelete, CreatePr } from "./Dialogs";
import { DiffStat, fmtK, MOD, stats } from "./format";
import * as I from "./icons";
import { Panes, repoPath } from "./Panes";
import { Transcript } from "./Transcript";
import type { Item, SessionState } from "./types";

// A session: the title bar (title and its menu, the session rail and pane
// buttons), the transcript, the composer, and beside them the session
// details rail (Environment, Changes, Context) or the side panes.

const totals = (s: SessionState) =>
  s.changes.reduce((acc, c) => {
    const x = stats(c.hunks);
    return { a: acc.a + x.a, d: acc.d + x.d };
  }, { a: 0, d: 0 });

const prOf = (s: SessionState) => [...s.items].reverse().find((i): i is Extract<Item, { type: "pr" }> => i.type === "pr");

function Header({ s }: { s: SessionState }) {
  const ui = useUI();
  const { app, openMenu, menuAnchor, openModal } = ui;
  const [editing, setEditing] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (editing) input.current?.select();
  }, [editing]);
  useEffect(() => setEditing(false), [s.id]);
  const total = totals(s);
  const n = s.changes.length;
  const { panes } = app.state;
  const rail = app.state.rail !== false;
  const anyPane = panes.diff || panes.terminal || panes.preview;
  const commit = (v: string) => {
    setEditing(false);
    if (v.trim() && v.trim() !== s.title) app.ui.rename(s.id, v);
  };
  const toggle = (p: "diff" | "terminal" | "preview") => app.ui.togglePane(p, undefined, ui.narrow());
  const toggleRail = () => {
    if (anyPane) app.ui.closePanes();
    app.ui.edit((d) => void (d.rail = anyPane ? true : d.rail === false));
  };
  const titleMenu = (btn: HTMLElement) =>
    openMenu(
      btn,
      [
        { label: "Rename", icon: <I.Pencil />, run: () => setEditing(true) },
        s.archived
          ? { label: "Unarchive", icon: <I.Unarchive />, run: () => app.ui.archive(s.id, false) }
          : { label: "Archive", icon: <I.Archive />, run: () => app.ui.archive(s.id, true) },
        { sep: true },
        { label: "Delete", icon: <I.Trash />, danger: true, run: () => openModal(<ConfirmDelete session={s} />, "sm") },
      ],
      { width: 200 }
    );
  const viewMenu = (btn: HTMLElement) =>
    openMenu(
      btn,
      [
        { header: "View options" },
        { label: rail && !anyPane ? "Hide session rail" : "Show session rail", icon: <I.Rail />, run: toggleRail },
        { label: "Changes", icon: <I.Changes />, kbd: `${MOD} ⇧ D`, checked: panes.diff, run: () => toggle("diff") },
        { label: "Terminal", icon: <I.Prompt />, kbd: "⌃ `", checked: panes.terminal, run: () => toggle("terminal") },
        { label: "Browser", icon: <I.Globe />, kbd: `${MOD} ⇧ B`, checked: panes.preview, run: () => toggle("preview") },
      ],
      { width: 250, alignRight: true }
    );
  const titleOpen = !!menuAnchor && menuAnchor.dataset.picker === "title";
  const viewOpen = !!menuAnchor && menuAnchor.dataset.picker === "view";

  return (
    <header className="s-head">
      <button className="icon-btn menu-btn" aria-label="Open sessions" onClick={() => ui.setDrawer(true)}>
        <I.Menu />
      </button>
      <div className="s-title">
        {editing ? (
          <input
            ref={input}
            defaultValue={s.title}
            aria-label="Session title"
            autoFocus
            onBlur={(e) => commit(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") commit(e.currentTarget.value);
              if (e.key === "Escape") setEditing(false);
              e.stopPropagation();
            }}
          />
        ) : (
          <button className={`t${titleOpen ? " open" : ""}`} data-picker="title" aria-label={`${s.title}: session options`} onClick={(e) => titleMenu(e.currentTarget)} onDoubleClick={() => setEditing(true)}>
            <span>{s.title}</span>
            <I.ChevD />
          </button>
        )}
      </div>
      <span className="grow" />
      {s.kind === "chat" ? (
        <div className="pane-toggles">
          <button className="icon-btn" data-tip="Share" aria-label="Share" onClick={() => app.ui.emit({ type: "action", label: "Share", sessionId: s.id })}>
            <I.Share />
          </button>
        </div>
      ) : (
      <div className="pane-toggles">
        <button className="icon-btn opt" data-tip="Share" aria-label="Share" onClick={() => app.ui.emit({ type: "action", label: "Share", sessionId: s.id })}>
          <I.Share />
        </button>
        <button className={`icon-btn opt${rail && !anyPane ? " on" : ""}`} data-tip={rail && !anyPane ? "Hide session rail" : "Show session rail"} aria-label="Toggle session rail" aria-pressed={rail && !anyPane} onClick={toggleRail}>
          <I.ListRail />
        </button>
        <span className="vsep opt" />
        <button className={`icon-btn${panes.terminal ? " on" : ""}`} data-tip="Terminal" data-kbd="⌃ `" aria-label="Toggle terminal pane" aria-pressed={panes.terminal} onClick={() => toggle("terminal")}>
          <I.Prompt />
        </button>
        <button
          className={`icon-btn${panes.diff ? " on" : ""}`}
          data-tip={n ? `Changes · ${n} file${n > 1 ? "s" : ""} +${total.a} -${total.d}` : "Changes"}
          data-kbd={`${MOD} ⇧ D`}
          aria-label="Toggle diff pane"
          aria-pressed={panes.diff}
          onClick={() => toggle("diff")}
        >
          <I.Changes />
        </button>
        <button className={`icon-btn${panes.preview ? " on" : ""}`} data-tip="Browser" data-kbd={`${MOD} ⇧ B`} aria-label="Toggle preview pane" aria-pressed={panes.preview} onClick={() => toggle("preview")}>
          <I.Globe />
        </button>
        <button className={`icon-btn opt${viewOpen ? " on" : ""}`} data-picker="view" data-tip="More" aria-label="View options" onClick={(e) => viewMenu(e.currentTarget)}>
          <I.More />
        </button>
      </div>
      )}
    </header>
  );
}

/** One card of the session rail: a header that folds it, and its rows. */
function Card({ title, value, children }: { title: string; value?: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="card" aria-label={title}>
      <button className={`card-h${open ? "" : " closed"}`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {title}
        <I.ChevD />
        <span className="grow" />
        {value !== undefined ? <span className="v">{value}</span> : null}
      </button>
      {open ? children : null}
    </section>
  );
}

/** The session details rail: where the session runs, what it changed, and how full its context is. */
function Rail({ s }: { s: SessionState }) {
  const ui = useUI();
  const { app } = ui;
  const { cwd } = repoPath(app, s);
  const total = totals(s);
  const n = s.changes.length;
  const pr = prOf(s);
  const prPass = !!pr?.checks?.length && pr.checks.every((c) => c.done);
  return (
    <aside className="rail scroll-thin" aria-label="Session details">
      <Card title="Environment">
        <div className="card-r">
          {s.env === "cloud" ? <I.Cloud /> : <I.Monitor />}
          <span className="l">{s.env === "cloud" ? "Cloud" : "This Mac"}</span>
        </div>
        <div className="card-r" title={cwd}>
          <I.FolderOpen />
          <span className="l">{s.repo.split("/").pop()}</span>
          <span className="m">{cwd}</span>
        </div>
        <div className="card-r">
          <I.Branch />
          <span className="l"><code>{s.branch}</code></span>
        </div>
      </Card>
      <Card title="Changes" value={n ? <DiffStat {...total} /> : undefined}>
        {n ? (
          <>
            <button className="card-r" onClick={() => app.ui.togglePane("diff", true, ui.narrow())}>
              <I.Changes />
              <span className="l">{n} file{n > 1 ? "s" : ""} changed</span>
              <I.ChevR />
            </button>
            {pr ? (
              <button className="card-r" data-tip={prPass ? "All checks passed" : "Checks running"} onClick={() => app.ui.emit({ type: "action", label: "View PR", sessionId: s.id })}>
                <I.Pr />
                <span className="l">#{pr.number} {pr.title}</span>
                <span className={`ci-dot${prPass ? "" : " run"}`} />
              </button>
            ) : (
              <button className="btn create-pr" disabled={s.status === "running"} onClick={() => ui.openModal(<CreatePr session={s} />)}>
                <I.Pr />
                <span className="lbl">Create PR</span>
              </button>
            )}
          </>
        ) : (
          <div className="card-r"><span className="l" style={{ color: "var(--text-3)" }}>No changes yet</span></div>
        )}
      </Card>
      <Card title="Context" value={`${s.context}%`}>
        <div className="meter"><i style={{ width: `${s.context}%` }} /></div>
        <div className="card-r">
          <span className="l" style={{ color: "var(--text-3)", fontSize: 13 }}>{fmtK(Math.round(s.context * 2000))} / 200k tokens</span>
        </div>
      </Card>
    </aside>
  );
}

/** The transcript's scroller: it follows new content while the reader is near the end, and starts at the end. */
function Scroller({ s }: { s: SessionState }) {
  const ref = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
    pinned.current = true;
  }, [s.id]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && pinned.current) el.scrollTop = el.scrollHeight;
  }, [s.items]);
  return (
    <div
      ref={ref}
      className="scroller scroll-thin"
      onScroll={(e) => {
        const el = e.currentTarget;
        pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 140;
      }}
    >
      <Transcript session={s} />
    </div>
  );
}

export function Session({ s }: { s: SessionState }) {
  const { app, composer } = useUI();
  const running = s.status === "running";
  const { panes } = app.state;
  const anyPane = panes.diff || panes.terminal || panes.preview;
  return (
    <div className={`session${s.kind === "chat" ? " chat" : ""}`}>
      <Header s={s} />
      <div className="sbody">
        <div className="work">
          <Scroller s={s} />
          <div className="composer-wrap">
            <div><RunStatus session={s} /></div>
            <Queue session={s} />
            <Composer
              textarea={composer}
              value={s.draft}
              placeholder={running ? "Queue a follow-up message..." : s.status === "input" ? "Answer the prompt above, or reply to Claude..." : s.kind === "chat" ? "Reply to Claude" : "Type / for commands"}
              model={s.model}
              mode={s.mode}
              attachments={s.attachments}
              running={running}
              onSend={app.ui.send}
            />
          </div>
        </div>
        {s.kind === "chat" ? null : anyPane ? <Panes s={s} /> : app.state.rail !== false ? <Rail s={s} /> : null}
      </div>
    </div>
  );
}
