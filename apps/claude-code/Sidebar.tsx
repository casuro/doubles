import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Avatar, useUI } from "./context";
import { ConfirmDelete } from "./Dialogs";
import { groupOf, MOD, UsageRing } from "./format";
import * as I from "./icons";
import type { SessionState } from "./types";

// The sessions sidebar, in the Claude app's shell: the collapse button,
// the wordmark and the Chat / Code switch, New and Search, the sessions
// grouped by day with their status, the archived ones, and the account
// button with its menu.

/** At the row's end: a spinner while Claude works, a dot when it waits for you. */
function Status({ s }: { s: SessionState }) {
  if (s.archived) return null;
  if (s.status === "running") return <span className="st"><span className="ring-spin" /></span>;
  if (s.status === "input") return <span className="st"><span className="dot" /></span>;
  if (s.kind === "chat") return null;
  return (
    <>
      {s.items.some((i) => i.type === "pr") ? <span className="st pr"><I.Merge /></span> : null}
      <span className="st">{s.env === "cloud" ? <I.Cloud /> : <I.Monitor />}</span>
    </>
  );
}

function Row({ s, renaming, setRenaming }: { s: SessionState; renaming: boolean; setRenaming: (id: string | null) => void }) {
  const { app, openMenu, openModal, menuAnchor, setDrawer } = useUI();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (renaming) input.current?.select();
  }, [renaming]);
  const label = s.status === "running" ? "Running" : s.status === "input" ? "Needs input" : s.archived ? "Archived" : s.status === "done" ? "Done" : "Idle";
  const commit = (v: string) => {
    setRenaming(null);
    if (v.trim() && v.trim() !== s.title) app.ui.rename(s.id, v);
  };
  const menu = (btn: HTMLElement) =>
    openMenu(
      btn,
      [
        { label: "Rename", icon: <I.Pencil />, run: () => setRenaming(s.id) },
        s.archived
          ? { label: "Unarchive", icon: <I.Unarchive />, run: () => app.ui.archive(s.id, false) }
          : { label: "Archive", icon: <I.Archive />, run: () => app.ui.archive(s.id, true) },
        { sep: true },
        { label: "Delete", icon: <I.Trash />, danger: true, run: () => openModal(<ConfirmDelete session={s} />, "sm") },
      ],
      { alignRight: true, width: 180 }
    );
  const kebabOpen = !!menuAnchor && menuAnchor.dataset.sessmenu === s.id;
  return (
    <div
      className={`sess${app.state.active === s.id ? " active" : ""}`}
      title={`${s.title}\n${s.repo.split("/").pop()} · ${s.branch}`}
      role="button"
      tabIndex={0}
      aria-label={`${s.title}, ${label}`}
      onClick={(e) => {
        if (renaming || (e.target as HTMLElement).closest(".kebab")) return;
        setDrawer(false);
        app.open(s.id);
      }}
      onKeyDown={(e) => {
        if (!renaming && e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          app.open(s.id);
        }
      }}
    >
      <span className="txt">
        {renaming ? (
          <input
            ref={input}
            className="rename"
            defaultValue={s.title}
            aria-label="Session name"
            autoFocus
            onBlur={(e) => commit(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") commit(e.currentTarget.value);
              if (e.key === "Escape") setRenaming(null);
              e.stopPropagation();
            }}
          />
        ) : (
          <span className="t">{s.title}</span>
        )}
      </span>
      {renaming ? null : <Status s={s} />}
      {renaming ? null : (
        <button className={`icon-btn sm kebab${kebabOpen ? " open" : ""}`} data-sessmenu={s.id} aria-label="Session options" onClick={(e) => menu(e.currentTarget)}>
          <I.More />
        </button>
      )}
    </div>
  );
}

export function Sidebar({ search }: { search: RefObject<HTMLInputElement | null> }) {
  const { app, openMenu, setDrawer } = useUI();
  const { state, seed } = app;
  const [q, setQ] = useState("");
  const [renaming, setRenaming] = useState<string | null>(null);
  const [closed, setClosed] = useState<string[]>([]);
  const query = q.trim().toLowerCase();
  const match = (s: SessionState) => !query || `${s.title} ${s.repo} ${s.branch}`.toLowerCase().includes(query);
  const tab = state.tab ?? "code";
  const chat = tab === "chat";
  const inTab = (s: SessionState) => (s.kind ?? "code") === tab;
  const live = state.sessions.filter((s) => inTab(s) && !s.archived && match(s)).sort((a, b) => b.at - a.at);
  const archived = state.sessions.filter((s) => inTab(s) && s.archived && match(s));
  // Conversations are grouped by day; the Code tab lists its sessions under Recents.
  const groups: (readonly [string, SessionState[]])[] = chat
    ? (["Today", "Yesterday", "Previous 7 days"] as const).map((g) => [g, live.filter((s) => groupOf(s.at) === g)] as const).filter(([, list]) => list.length)
    : live.length ? [["Recents", live] as const] : [];
  const nav = (label: string, icon: ReactNode, badge?: string) => (
    <button className="nav-i" data-tip={collapsed ? label : undefined} aria-label={label} onClick={() => app.ui.emit({ type: "action", label })}>
      {icon}
      <span className="lbl">{label}{badge ? <span className="beta">{badge}</span> : null}</span>
    </button>
  );
  const showArchived = state.showArchived || !!query;
  const collapsed = state.sidebarCollapsed;
  const dark = state.theme === "dark";

  const account = (btn: HTMLElement) =>
    openMenu(
      btn,
      [
        { header: <><b>{seed.me.name}</b>{seed.me.email}</> },
        { sep: true },
        { label: "Dark mode", icon: <I.Moon />, toggle: dark, run: () => app.ui.edit((d) => void (d.theme = dark ? "light" : "dark")) },
        { label: "Help & support", icon: <I.Help />, run: () => app.ui.emit({ type: "action", label: "Help & support" }) },
        { sep: true },
        { label: "Log out", icon: <I.Logout />, run: () => app.ui.emit({ type: "action", label: "Log out" }) },
      ],
      { above: true, width: 248 }
    );

  const newSession = () => {
    setDrawer(false);
    app.open(null);
  };
  const toggleGroup = (g: string) => setClosed((c) => (c.includes(g) ? c.filter((x) => x !== g) : [...c, g]));

  return (
    <aside className="sidebar" aria-label={chat ? "Chats" : "Sessions"}>
      <div className="sb-top">
        <button
          className="icon-btn sb-collapse"
          data-tip={`${collapsed ? "Open" : "Close"} sidebar`}
          data-kbd={`${MOD} B`}
          aria-label="Toggle sidebar"
          onClick={() => app.ui.edit((d) => void (d.sidebarCollapsed = !d.sidebarCollapsed))}
        >
          <I.SidebarToggle />
        </button>
        <div className="brand">{chat ? "Claude" : "Code"}</div>
        <div className="mode-seg" role="radiogroup" aria-label="Mode">
          <button role="radio" aria-checked={chat} className={chat ? "on" : ""} data-tip="Chat" aria-label="Chat" onClick={() => app.ui.setTab("chat")}>
            <I.ChatMode />
          </button>
          <button role="radio" aria-checked={!chat} className={chat ? "" : "on"} data-tip="Code" aria-label="Code" onClick={() => app.ui.setTab("code")}>
            <I.CodeMode />
          </button>
        </div>
      </div>
      <div className="sb-actions">
        <button className={`nav-i${state.active ? "" : " on"}`} data-tip={collapsed ? "New session" : undefined} aria-label="New session" onClick={newSession}>
          <I.NewPlus />
          <span className="lbl">New</span>
          <kbd>{MOD}N</kbd>
        </button>
        <label className={`nav-i sb-search${q ? " has-q" : ""}`} data-tip={collapsed ? "Search" : undefined}>
          <I.Search />
          <input
            ref={search}
            placeholder="Search"
            value={q}
            autoComplete="off"
            aria-label="Search sessions"
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => collapsed && app.ui.edit((d) => void (d.sidebarCollapsed = false))}
            onKeyDown={(e) => {
              if (e.key !== "Escape") return;
              e.stopPropagation();
              if (q) setQ("");
              else e.currentTarget.blur();
            }}
          />
          <kbd>{MOD}K</kbd>
          <button
            className="icon-btn sm x"
            aria-label="Clear search"
            onClick={(e) => {
              e.preventDefault();
              setQ("");
              search.current?.focus();
            }}
          >
            <I.X />
          </button>
        </label>
        {nav("Projects", <I.Projects />, chat ? undefined : "Beta")}
        {nav("Your library", <I.Library />)}
        {chat ? nav("Design", <I.Palette />) : nav("Scheduled", <I.Clock />)}
        {nav("Plugins", <I.Plug />)}
        {nav("More", <I.Dots />)}
      </div>
      <div className="sb-list scroll-thin">
        {groups.map(([g, list]) => {
          const shut = closed.includes(g) && !query;
          return (
            <div className="sb-group" key={g}>
              <button className={`sb-group-h${shut ? " closed" : ""}`} aria-expanded={!shut} onClick={() => toggleGroup(g)}>
                {g}
                <I.ChevD />
              </button>
              {shut ? null : list.map((s) => <Row key={s.id} s={s} renaming={renaming === s.id} setRenaming={setRenaming} />)}
            </div>
          );
        })}
        {archived.length ? (
          <div className="sb-group">
            <button
              className={`sb-group-h${showArchived ? "" : " closed"}`}
              aria-expanded={showArchived}
              onClick={() => app.ui.edit((d) => void (d.showArchived = !d.showArchived))}
            >
              Archived · {archived.length}
              <I.ChevD />
            </button>
            {showArchived ? archived.map((s) => <Row key={s.id} s={s} renaming={renaming === s.id} setRenaming={setRenaming} />) : null}
          </div>
        ) : null}
        {!live.length && !archived.length ? <div className="sb-empty">No sessions match "{q}"</div> : null}
      </div>
      <div className="sb-spacer" />
      <div className="sb-foot">
        <AccountButton onOpen={account} />
        <span className="grow" />
        {chat ? (
          <button className="icon-btn" data-tip="Get apps and extensions" aria-label="Get apps and extensions" onClick={() => app.ui.emit({ type: "action", label: "Get apps" })}>
            <I.Devices />
          </button>
        ) : (
          <span className="usage" data-tip="Plan usage" role="img" aria-label="Plan usage"><UsageRing pct={62} /></span>
        )}
      </div>
    </aside>
  );
}

function AccountButton({ onOpen }: { onOpen: (btn: HTMLElement) => void }) {
  const { app, menuAnchor } = useUI();
  const { me } = app.seed;
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <button ref={ref} className={`acct${menuAnchor && menuAnchor === ref.current ? " open" : ""}`} aria-label="Account menu" onClick={(e) => onOpen(e.currentTarget)}>
      <Avatar photo={me.photo} name={me.name} size={20} />
      <span className="who">
        {me.name.trim().split(/\s+/)[0]}
        {me.plan ? <span className="pl"> · {me.plan.replace(/\s*plan$/i, "")}</span> : null}
      </span>
      <I.ChevD />
    </button>
  );
}
