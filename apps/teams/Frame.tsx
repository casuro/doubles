import { useState, type ReactNode, type RefObject } from "react";
import { Avatar, ChatAvatar, PresenceDot, useUI } from "./context";
import { clockTime, dayLabel, dayStart } from "./format";
import * as I from "./icons";
import type { TeamsActivityItem, TeamsView } from "./types";
import { keyOf, type Chat } from "./use-teams";

// The frame around the content, as Teams draws it since its 2026 app bar
// change: the title bar (show or hide the app bar, back and forward, search
// in the middle, Settings and more, your picture), the icon-only app bar on
// the left (the bottom bar on a phone), and the list pane of each view. Chats
// and channels share one list, as in Teams' chat and channels experience.

export function TitleBar({ search }: { search: RefObject<HTMLInputElement | null> }) {
  const { teams, toggleAppBar, appBarHidden, menu, setMenu } = useUI();
  const me = teams.people[teams.me];
  const find = (raw: string) => {
    const q = raw.trim().toLowerCase();
    if (!q) return;
    const chat = teams.chats.find((c) => c.name.toLowerCase().includes(q));
    const channel = teams.teams.flatMap((t) => t.channels.map((c) => ({ team: t.id, c }))).find((x) => x.c.name.toLowerCase().includes(q));
    if (chat) teams.open({ chat: chat.id });
    else if (channel) teams.open({ team: channel.team, channel: channel.c.id });
    else teams.toast(`No results for "${q}"`);
  };
  const dark = teams.state.theme === "dark";
  return (
    <header className="titlebar">
      <div className="tb-left">
        <button className="tb-btn" title={appBarHidden ? "Show app bar (⌘\\)" : "Hide app bar (⌘\\)"} aria-label={appBarHidden ? "Show app bar" : "Hide app bar"} aria-pressed={!appBarHidden} onClick={toggleAppBar}>
          <I.PanelLeft />
        </button>
      </div>
      <div className="tb-mid">
        <span className="nav-arrows">
          <button className="tb-btn" aria-label="Back" onClick={teams.ui.back}><I.ChevLeft /></button>
          <button className="tb-btn" aria-label="Forward"><I.ChevRight /></button>
        </span>
        <label className="search">
          <I.Search />
          <input
            ref={search}
            placeholder="Search"
            aria-label="Search (⌘E)"
            autoComplete="off"
            onKeyDown={(e) => {
              if (e.key !== "Enter" || !e.currentTarget.value.trim()) return;
              find(e.currentTarget.value);
              e.currentTarget.value = "";
              e.currentTarget.blur();
            }}
          />
        </label>
      </div>
      <div className="tb-right">
        <span className="anchor">
          <button className={`tb-btn${menu === "settings" ? " open" : ""}`} aria-label="Settings and more" aria-expanded={menu === "settings"} onClick={() => setMenu(menu === "settings" ? null : "settings")}>
            <I.More />
          </button>
          {menu === "settings" ? (
            <div className="menu right" role="menu">
              <MenuItem icon={<I.Settings />} label="Settings" onClick={() => teams.toast("Settings")} />
              <div className="menu-zoom" role="presentation">
                <I.ZoomIn />
                <span>Zoom</span>
                <span className="grow" />
                <button aria-label="Zoom out">−</button>
                <span className="pct">100%</span>
                <button aria-label="Zoom in">+</button>
              </div>
              <MenuItem icon={<I.Keyboard />} label="Keyboard shortcuts" onClick={() => teams.toast("Keyboard shortcuts")} />
              <MenuItem icon={dark ? <I.Sun /> : <I.Moon />} label={dark ? "Light theme" : "Dark theme"} onClick={() => teams.ui.setTheme(dark ? "light" : "dark")} />
              <div className="menu-sep" />
              <MenuItem icon={<I.Help />} label="Help" onClick={() => teams.toast("Help")} />
              <MenuItem icon={<I.Download />} label="Download the mobile app" onClick={() => teams.toast("Download the mobile app")} />
            </div>
          ) : null}
        </span>
        <button className="me-btn" aria-label={`Your profile, ${me.name}`} onClick={() => teams.toast(`${me.name}${me.note ? ` · ${me.note}` : ""}`)}>
          <span className="avw">
            <Avatar id={teams.me} />
            <PresenceDot id={teams.me} />
          </span>
        </button>
      </div>
    </header>
  );
}

function MenuItem({ icon, label, onClick }: { icon: ReactNode; label: string; onClick: () => void }) {
  const { setMenu } = useUI();
  return (
    <button
      className="menu-item"
      role="menuitem"
      onClick={() => {
        setMenu(null);
        onClick();
      }}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

type Item = [TeamsView, string, () => ReactNode, () => ReactNode];

// Teams pins Activity, Chat, Calendar, Calls and OneDrive; channels live in Chat.
const APP_BAR: Item[] = [
  ["activity", "Activity", () => <I.Activity />, () => <I.ActivityFilled />],
  ["chat", "Chat", () => <I.Chat />, () => <I.ChatFilled />],
  ["calendar", "Calendar", () => <I.Calendar />, () => <I.CalendarFilled />],
  ["calls", "Calls", () => <I.Calls />, () => <I.CallsFilled />],
  ["onedrive", "OneDrive", () => <I.OneDrive />, () => <I.OneDriveFilled />],
];

// The "View more apps" list behind the app bar's "...".
const MORE_APPS: [string, string, string][] = [
  ["Word", "W", "#185abd"],
  ["PowerPoint", "P", "#c43e1c"],
  ["Planner", "P", "#31752f"],
  ["Lists", "L", "#c239b3"],
  ["Approvals", "A", "#0078d4"],
];

export function AppBar() {
  const { teams, menu, setMenu } = useUI();
  const { state } = teams;
  // Chat is where channels are too.
  const selected: TeamsView = state.view === "teams" ? "chat" : state.view;
  const counts: Partial<Record<TeamsView, number>> = {
    activity: state.feed.filter((a) => a.unread).length,
    chat: [...teams.chats.map((c) => c.key), ...teams.teams.flatMap((t) => t.channels.map((c) => c.key))].filter(
      (k) => state.conversations[k]?.unread && !(state.view === "chat" && state.chat === k) && !(state.view === "teams" && state.channel === k)
    ).length,
  };
  const button = (id: TeamsView, label: string, icon: () => ReactNode, filled: () => ReactNode) => (
    <button
      key={id}
      className={`app-btn${selected === id ? " active" : ""}${id === "onedrive" ? " extra" : ""}`}
      aria-current={selected === id ? "page" : undefined}
      aria-label={label}
      title={label}
      onClick={() => teams.show(id)}
    >
      {selected === id ? filled() : icon()}
      {counts[id] ? <span className="count">{counts[id]}</span> : null}
      <span className="lbl">{label}</span>
    </button>
  );
  return (
    <nav className="appbar" aria-label="Apps">
      {APP_BAR.map(([id, label, icon, filled]) => button(id, label, icon, filled))}
      <button className="app-btn extra" aria-label="Copilot" title="Copilot" onClick={() => teams.ui.emit({ type: "action", kind: "app", label: "Copilot" })}>
        <I.Copilot />
        <span className="lbl">Copilot</span>
      </button>
      <span className="anchor extra">
        <button className={`app-btn${menu === "apps" ? " open" : ""}`} aria-label="View more apps" title="View more apps" aria-expanded={menu === "apps"} onClick={() => setMenu(menu === "apps" ? null : "apps")}>
          <I.More />
          <span className="lbl">More</span>
        </button>
        {menu === "apps" ? (
          <div className="menu apps-menu" role="menu">
            {MORE_APPS.map(([name, letter, color]) => (
              <button
                key={name}
                className="menu-item"
                role="menuitem"
                onClick={() => {
                  setMenu(null);
                  teams.ui.emit({ type: "action", kind: "app", label: name });
                }}
              >
                <span className="app-tile" style={{ background: color }}>{letter}</span>
                <span>{name}</span>
              </button>
            ))}
          </div>
        ) : null}
      </span>
      {button("apps", "Apps", () => <I.Apps />, () => <I.AppsFilled />)}
    </nav>
  );
}

function Head({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="lp-head">
      <h1>{title}</h1>
      {children}
    </div>
  );
}

function HeadButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button className="tb-btn" title={label} aria-label={label} onClick={onClick}>
      {children}
    </button>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <>
      <button className={`lp-sec${collapsed ? " collapsed" : ""}`} aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}>
        <I.ChevDown />
        {title}
      </button>
      <div hidden={collapsed}>{children}</div>
    </>
  );
}

export function ListPane() {
  const { teams } = useUI();
  const view = teams.state.view;
  return (
    <aside className="listpane" aria-label={view === "teams" ? "chat" : view}>
      {view === "chat" || view === "teams" ? <ChatList /> : view === "activity" ? <ActivityList /> : view === "calls" ? <CallList /> : <SimpleList view={view} />}
    </aside>
  );
}

type Filter = "unread" | "channels" | "chats" | null;

/** Chats and channels in one list: quick views, favorites, chats, and teams with their channels. */
function ChatList() {
  const { teams } = useUI();
  const { state } = teams;
  const [filter, setFilter] = useState<Filter>(null);
  const [closed, setClosed] = useState<string[]>([]);
  const unread = (key: string, active: boolean) => !!state.conversations[key]?.unread && !active;
  const mentions = Object.values(state.conversations).filter((c) => c.mentions).length;
  const row = (c: Chat) => {
    const active = state.view === "chat" && state.chat === c.key;
    const isUnread = unread(c.key, active);
    if (filter === "unread" && !isUnread && !active) return null;
    return (
      <button
        key={c.key}
        className={`row${active ? " active" : ""}${isUnread ? " unread" : ""}`}
        aria-current={active ? "page" : undefined}
        title={lastLine(c, teams)}
        onClick={() => teams.open({ chat: c.id })}
      >
        <ChatAvatar chat={c} />
        <span className="name">{c.name}</span>
        {state.meetings[c.key] ? <span className="live" title="Call in progress"><I.Video /></span> : isUnread ? <span className="dot" /> : null}
      </button>
    );
  };
  const pinned = teams.chats.filter((c) => c.pinned);
  const recent = teams.chats.filter((c) => !c.pinned);
  const pill = (id: Exclude<Filter, null>, label: string) => (
    <button className={`pill${filter === id ? " on" : ""}`} aria-pressed={filter === id} onClick={() => setFilter(filter === id ? null : id)}>
      {label}
    </button>
  );
  return (
    <>
      <Head title="Chat">
        <HeadButton label="More options" onClick={() => teams.toast("View options")}><I.More /></HeadButton>
        <HeadButton label="Search chats and channels" onClick={() => teams.toast("Search chats and channels")}><I.Search /></HeadButton>
        <button className="tb-btn split-btn" title="New message" aria-label="New message" onClick={() => teams.toast("New message")}>
          <I.Pencil />
          <I.ChevDown className="chev-sm" />
        </button>
      </Head>
      <div className="lp-filters">
        {pill("unread", "Unread")}
        {pill("channels", "Channels")}
        {pill("chats", "Chats")}
        <span className="grow" />
        <button className="tb-btn sm" aria-label="Hide filters" title="Hide filters" onClick={() => setFilter(null)}><I.ChevDown /></button>
      </div>
      <div className="lp-scroll">
        {filter ? null : (
          <Section title="Quick views">
            <button className="row qv" onClick={() => teams.show("activity")}>
              <I.Mention />
              <span className="name">Mentions</span>
              {mentions ? <span className="num">{mentions}</span> : null}
            </button>
            <button className="row qv" onClick={() => teams.toast("Followed threads")}><I.FollowedThreads /><span className="name">Followed threads</span></button>
            <button className="row qv" onClick={() => teams.toast("Discover")}><I.Compass /><span className="name">Discover</span></button>
            <button className="row qv" onClick={() => teams.toast("Drafts")}><I.Drafts /><span className="name">Drafts</span></button>
          </Section>
        )}
        {filter !== "channels" && pinned.length ? <Section title="Favorites">{pinned.map(row)}</Section> : null}
        {filter !== "channels" && recent.length ? <Section title="Chats">{recent.map(row)}</Section> : null}
        {filter !== "chats" && teams.teams.length ? (
          <Section title="Teams and channels">
            {teams.teams.map((t) => {
              const shut = closed.includes(t.id);
              return (
                <div key={t.id} className={`team${shut ? " collapsed" : ""}`}>
                  <button className="row team-row" aria-expanded={!shut} onClick={() => setClosed(shut ? closed.filter((x) => x !== t.id) : [...closed, t.id])}>
                    <span className="chev"><I.ChevDown /></span>
                    <span className="team-av" style={{ background: t.color }}>{t.initials}</span>
                    <span className="name">{t.name}</span>
                  </button>
                  <div className="channels">
                    {t.channels.map((c) => {
                      const active = state.view === "teams" && state.channel === c.key;
                      const conv = state.conversations[c.key];
                      const isUnread = unread(c.key, active);
                      if (filter === "unread" && !isUnread && !active) return null;
                      return (
                        <button
                          key={c.key}
                          className={`row ch-row${active ? " active" : ""}${isUnread ? " unread" : ""}`}
                          aria-current={active ? "page" : undefined}
                          onClick={() => teams.open({ team: t.id, channel: c.id })}
                        >
                          <span className="name">{c.name}</span>
                          {state.meetings[c.key] ? <span className="live" title="Meeting in progress"><I.Video /></span> : null}
                          {conv?.mentions && !active ? <span className="mention-b" title="You were mentioned">@</span> : isUnread ? <span className="dot" /> : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </Section>
        ) : null}
      </div>
    </>
  );
}

function lastLine(chat: Chat, teams: ReturnType<typeof useUI>["teams"]) {
  const m = teams.state.conversations[chat.key]?.messages.at(-1);
  if (!m) return chat.name;
  if (m.call) return { missed: "Missed call", live: "Call in progress", noanswer: "No answer", ended: "Call ended" }[m.call.kind];
  return `${m.from === teams.me ? "You: " : ""}${m.text ?? ""}`.trim() || "Sent a file";
}

// The small badge on an Activity row's avatar.
const ACT_COLOR = { mention: "#c4314b", chat: "#5b5fc7", meeting: "#5b5fc7", like: "#c4314b", reply: "#5b5fc7" };
const ACT_GLYPH = { mention: "@", chat: "", meeting: "", like: "❤", reply: "↩" };

function activityTime(a: TeamsActivityItem, live: boolean) {
  if (a.type === "meeting" && live) return "Live";
  if (a.at === null) return "Earlier";
  return dayStart(a.at) === dayStart(Date.now()) ? clockTime(a.at) : dayLabel(a.at);
}

function ActivityList() {
  const { teams } = useUI();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [mentionsOnly, setMentionsOnly] = useState(false);
  const feed = teams.state.feed.filter((a) => (!unreadOnly || a.unread) && (!mentionsOnly || a.type === "mention"));
  return (
    <>
      <Head title="Activity">
        <HeadButton label="More options" onClick={() => teams.toast("Mark all as read")}><I.More /></HeadButton>
        <HeadButton label="Search activity" onClick={() => teams.toast("Search activity")}><I.Search /></HeadButton>
      </Head>
      <div className="lp-filters">
        <button className={`pill${unreadOnly ? " on" : ""}`} aria-pressed={unreadOnly} onClick={() => setUnreadOnly(!unreadOnly)}>Unread</button>
        <button className={`pill${mentionsOnly ? " on" : ""}`} aria-pressed={mentionsOnly} onClick={() => setMentionsOnly(!mentionsOnly)}>@Mentions</button>
      </div>
      <div className="lp-scroll">
        {feed.map((a) => (
          <button key={a.id} className={`act${a.unread ? " unread" : ""}${teams.state.activity === a.id ? " active" : ""}`} onClick={() => teams.ui.pickActivity(a.id)}>
            <span className="avw">
              <Avatar id={a.from} />
              <span className={`badge-ic ${a.type}`} style={{ color: ACT_COLOR[a.type] }}>
                {a.type === "chat" ? <I.Chat /> : a.type === "meeting" ? <I.Video /> : ACT_GLYPH[a.type]}
              </span>
            </span>
            <span className="body">
              <span className="l1">
                <span className="l2">{a.text}</span>
                <span className="t">{activityTime(a, !!a.go && !!teams.state.meetings[keyOf(a.go)])}</span>
              </span>
              <span className="l3">{a.preview}</span>
              <span className="l4">{a.where}</span>
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

function CallList() {
  const { teams } = useUI();
  const ids = teams.seed.speedDial ?? [];
  return (
    <>
      <Head title="Calls" />
      <div className="lp-scroll">
        <Section title="Speed dial">
          {ids.filter((id) => teams.people[id]).map((id) => (
            <div key={id} className="row person">
              <span className="avw"><Avatar id={id} /><PresenceDot id={id} /></span>
              <span className="body">
                <span className="name">{teams.people[id].name}</span>
                <span className="prev">{teams.people[id].note ?? teams.people[id].title}</span>
              </span>
              <CallButtons id={id} />
            </div>
          ))}
        </Section>
      </div>
    </>
  );
}

/** Video and audio call buttons for a person. */
export function CallButtons({ id }: { id: string }) {
  const { teams } = useUI();
  return (
    <>
      <button className="tb-btn" title="Video call" aria-label={`Video call ${teams.people[id]?.name}`} onClick={() => teams.ui.startMeeting({ chat: id }, { video: true })}><I.Video /></button>
      <button className="tb-btn" title="Audio call" aria-label={`Audio call ${teams.people[id]?.name}`} onClick={() => teams.ui.startMeeting({ chat: id })}><I.Calls /></button>
    </>
  );
}

const SIMPLE: Partial<Record<TeamsView, [string, string[]]>> = {
  onedrive: ["OneDrive", ["My files", "Shared", "Recent", "Favorites"]],
  apps: ["Apps", ["Discover", "Built for your org", "Manage your apps"]],
};

function SimpleList({ view }: { view: TeamsView }) {
  const { teams } = useUI();
  const [title, rows] = SIMPLE[view] ?? ["", []];
  return (
    <>
      <Head title={title} />
      <div className="lp-scroll">
        {rows.map((r, i) => (
          <button key={r} className={`row plain${i === 0 ? " active" : ""}`} onClick={() => teams.toast(r)}>
            <span className="name">{r}</span>
          </button>
        ))}
      </div>
    </>
  );
}
