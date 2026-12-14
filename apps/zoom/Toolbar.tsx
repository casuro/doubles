import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ALT, MH, MI, Sep, useUI, type ZoomUI } from "./context";
import * as I from "./icons";
import { FEEDBACK, type Feedback } from "./use-zoom";

// The bottom toolbar as Zoom Workplace 6.7+ draws it: Audio and Video on the
// left, Participants, Chat, React, Share, Host tools and More in the middle
// (dropping into More, lowest priority first, when they do not fit), End on
// the right. A tool in use that is not pinned (Record, Captions) shows on the
// bar while it is on, as Zoom does. Plus every menu those buttons open.

const MICS = ["Same as System (Built-in Microphone)", "Built-in Microphone", "USB Audio Device"];
const SPEAKERS = ["Same as System (Built-in Output)", "Built-in Output", "USB Headset"];
const CAMERAS = ["Built-in Camera", "USB Camera"];
const REACTIONS = ["👏", "👍", "❤️", "😂", "😮", "🎉"];

interface BarItem {
  k: string;
  /** Lower drops into More first; 90 and up never do. */
  pri: number;
  label: string;
  /** The accessible name, when it says more than the label. */
  name?: string;
  icon: ReactNode;
  extra?: ReactNode;
  cls?: string;
  on?: boolean;
  run: (anchor: HTMLElement) => void;
  /** The small caret beside the icon and what it opens. */
  caret?: { name: string; run: (anchor: HTMLElement) => void };
}

function barItems(ui: ZoomUI): BarItem[] {
  const { zoom, narrow, openMenu, openModal } = ui;
  const s = zoom.state;
  const mine = s.share?.by === zoom.me;
  const items: (BarItem | false)[] = [
    {
      k: "parts", pri: 99, label: "Participants", icon: <I.TbPeople />, extra: <span className="cnt">{s.people.length}</span>, on: !!s.panels.participants,
      run: () => zoom.ui.togglePanel("participants", narrow),
      caret: { name: "Participants options", run: (a) => openMenu(a, "parts-menu", () => <ParticipantsMenu />, { place: "top" }) },
    },
    {
      k: "chat", pri: 8, label: "Chat", icon: <I.TbChat />, extra: s.unread ? <span className="badge">{s.unread}</span> : null, on: !!s.panels.chat,
      run: () => zoom.ui.togglePanel("chat", narrow),
      caret: { name: "Chat options", run: (a) => openMenu(a, "chat-menu", () => <ChatMenu />, { place: "top" }) },
    },
    {
      k: "rx", pri: 7, label: "React", icon: <I.TbHeart />,
      run: (a) => openMenu(a, "reactions", () => <ReactionsTray />, { place: "top" }),
      caret: { name: "Reaction options", run: (a) => openMenu(a, "reactions", () => <ReactionsTray />, { place: "top" }) },
    },
    {
      k: "share", pri: 98, label: mine ? "Stop share" : "Share", name: mine ? "Stop Share" : "Share Screen", icon: <I.TbShare />, cls: mine ? "sharing" : "",
      run: () => (mine ? zoom.ui.stopShare() : openModal({ type: "share" })),
      caret: { name: "Share options", run: (a) => openMenu(a, "whiteboards", () => <WhiteboardMenu />, { place: "top" }) },
    },
    !!s.recording && {
      k: "rec", pri: 6, label: s.recording?.paused ? "Resume/Stop" : "Pause/Stop", name: s.recording?.paused ? "Resume/Stop" : "Pause/Stop Recording", icon: <I.RecordDot on />, cls: "rec-on",
      run: (a) => openMenu(a, "record", () => <RecordMenu />, { place: "top" }),
    },
    s.captions && { k: "cc", pri: 4, label: "Captions", name: "Hide Captions", icon: <I.CC />, on: true, run: zoom.ui.toggleCaptions },
    zoom.canManage && { k: "host", pri: 5, label: "Host tools", icon: <I.TbHostTools />, on: !!s.panels.host, run: () => zoom.ui.togglePanel("host", narrow) },
  ];
  return items.filter((i): i is BarItem => !!i);
}

/** What the More grid offers besides the buttons that did not fit. */
function moreItems(ui: ZoomUI): BarItem[] {
  const { zoom, narrow, openMenu, openModal } = ui;
  const s = zoom.state;
  const items: (BarItem | false)[] = [
    !s.recording && { k: "rec", pri: 0, label: "Record", icon: <I.RecordDot on={false} />, run: (a) => openMenu(a, "record", () => <RecordMenu />, { place: "top", align: "end" }) },
    !s.captions && { k: "cc", pri: 0, label: "Show captions", icon: <I.CC />, run: zoom.ui.toggleCaptions },
    { k: "wb", pri: 0, label: "Whiteboards", icon: <I.Whiteboard />, run: (a) => openMenu(a, "whiteboards", () => <WhiteboardMenu />, { place: "top", align: "end" }) },
    !!zoom.seed.apps?.length && { k: "apps", pri: 0, label: "Apps", icon: <I.Apps />, on: s.panels.apps, run: () => zoom.ui.togglePanel("apps", narrow) },
    { k: "invite", pri: 0, label: "Invite", icon: <I.PersonAdd />, run: () => inviteOrWarn(ui, openModal) },
    { k: "self", pri: 0, label: s.hideSelf ? "Show self view" : "Hide self view", icon: <I.Bg />, run: zoom.ui.toggleHideSelf },
    { k: "settings", pri: 0, label: "Settings", icon: <I.Gear />, on: !!s.panels.settings, run: () => zoom.ui.togglePanel("settings", narrow) },
  ];
  return items.filter((i): i is BarItem => !!i);
}

function BarButton({ i }: { i: BarItem }) {
  return (
    <div className={`ti${i.caret ? " split" : ""}`} data-k={i.k} data-pri={i.pri}>
      <button className={`tbtn${i.cls ? ` ${i.cls}` : ""}${i.on ? " on" : ""}`} aria-label={i.name ?? i.label} onClick={(e) => i.run(e.currentTarget)}>
        <span className="ico">{i.icon}{i.extra}</span>
        <span className="lbl">{i.label}</span>
      </button>
      {i.caret ? <button className="caret" aria-label={i.caret.name} onClick={(e) => i.caret!.run(e.currentTarget)}><I.TbCaret /></button> : null}
    </div>
  );
}

export function Toolbar() {
  const ui = useUI();
  const { zoom, overflow, openMenu } = ui;
  const s = zoom.state;
  const muted = s.muted.includes(zoom.me);
  const video = s.video.includes(zoom.me);
  const mid = useRef<HTMLDivElement>(null);
  const items = barItems(ui);

  // Drop the lowest-priority buttons into More until the rest fit.
  const fitBar = () => {
    const el = mid.current;
    if (!el) return;
    const tis = [...el.querySelectorAll<HTMLElement>(".ti[data-pri]")];
    tis.forEach((t) => (t.hidden = false));
    const order = tis.filter((t) => +t.dataset.pri! < 90).sort((a, b) => +a.dataset.pri! - +b.dataset.pri!);
    const hidden = new Set<string>();
    for (const t of order) {
      if (el.scrollWidth <= el.clientWidth + 1) break;
      t.hidden = true;
      hidden.add(t.dataset.k!);
    }
    overflow.current = hidden;
  };
  useLayoutEffect(fitBar);
  useLayoutEffect(() => {
    const ro = new ResizeObserver(() => fitBar());
    if (mid.current) ro.observe(mid.current);
    return () => ro.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const micName = !s.audio ? "Join Audio" : muted ? "Unmute" : "Mute";
  return (
    <div className="c-bar">
      <div className="side l">
        <div className="ti split">
          <button className="tbtn" aria-label={micName} onClick={zoom.ui.toggleMic}>
            <span className="ico">{!s.audio ? <I.TbHeadphones /> : <I.TbMic off={muted} />}</span>
            <span className="lbl">{s.audio ? "Audio" : "Join audio"}</span>
          </button>
          <button className="caret" aria-label="Audio settings" onClick={(e) => openMenu(e.currentTarget, "audio", () => <AudioMenu />, { place: "top", align: "start" })}><I.TbCaret /></button>
        </div>
        <div className="ti split">
          <button className="tbtn" aria-label={video ? "Stop Video" : "Start Video"} onClick={zoom.ui.toggleVideo}>
            <span className="ico"><I.TbVideo off={!video} /></span>
            <span className="lbl">Video</span>
          </button>
          <button className="caret" aria-label="Video settings" onClick={(e) => openMenu(e.currentTarget, "video", () => <VideoMenu />, { place: "top", align: "start" })}><I.TbCaret /></button>
        </div>
      </div>
      <div className="mid" ref={mid}>
        {items.map((i) => <BarButton key={i.k} i={i} />)}
        <div className="ti" data-k="more" data-pri={100}>
          <button className="tbtn" aria-label="More" onClick={(e) => openMoreMenu(ui, e.currentTarget)}>
            <span className="ico"><I.TbMore /></span>
            <span className="lbl">More</span>
          </button>
        </div>
      </div>
      <div className="side r">
        <EndButton />
      </div>
    </div>
  );
}

export function EndButton({ top = false }: { top?: boolean }) {
  const { zoom, openMenu, narrow } = useUI();
  const label = zoom.canManage ? "End" : "Leave";
  const open = (a: HTMLElement) => openMenu(a, "end", () => <EndMenu />, { place: narrow ? "bottom" : "top", align: "end" });
  if (top) return <button className="end-btn c-end-top" onClick={(e) => open(e.currentTarget)}>{label}</button>;
  return (
    <div className="ti">
      <button className="tbtn end" aria-label={label} onClick={(e) => open(e.currentTarget)}>
        <span className="ico">{zoom.canManage ? <I.TbEnd /> : <I.TbLeave />}</span>
        <span className="lbl">{label}</span>
      </button>
    </div>
  );
}

/** More: Zoom's grid of tools, with the toolbar buttons that did not fit (or that sharing hides) first. */
export function openMoreMenu(ui: ZoomUI, anchor: HTMLElement, sharing = false) {
  ui.openMenu(anchor, "more", () => <MoreMenu anchor={anchor} sharing={sharing} />, { place: "top", align: "end" });
}

function MoreMenu({ anchor, sharing }: { anchor: HTMLElement; sharing: boolean }) {
  const ui = useUI();
  const { zoom, closeMenu } = ui;
  const hidden = barItems(ui).filter((i) => ui.overflow.current.has(i.k) || (sharing && ["rx", "rec", "cc", "host"].includes(i.k)));
  const extra = moreItems(ui).filter((m) => !hidden.some((h) => h.k === m.k));
  return (
    <div className="more">
      <div className="more-grid">
        {[...hidden, ...extra].map((i) => (
          <button key={i.k} className={`more-it${i.on ? " on" : ""}`} aria-label={i.name ?? i.label} onClick={() => { closeMenu(); i.run(anchor); }}>
            <span className="mi-ico">{i.icon}</span>
            <span className="mi-l">{i.label}</span>
          </button>
        ))}
      </div>
      <div className="more-foot">
        <span>Drag to pin or remove from toolbar</span>
        <button onClick={() => { closeMenu(); zoom.toast("Toolbar reset to default"); }}>Reset</button>
      </div>
    </div>
  );
}

export function inviteOrWarn(ui: ZoomUI, openModal: ZoomUI["openModal"]) {
  if (ui.zoom.state.security.locked) ui.zoom.toast("This meeting is locked. Unlock it to invite people.");
  else openModal({ type: "invite" });
}

function ParticipantsMenu() {
  const ui = useUI();
  const { zoom, openModal } = ui;
  return (
    <>
      <MI label="Invite" icon={<I.PersonAdd />} onClick={() => inviteOrWarn(ui, openModal)} />
      {zoom.canManage ? (
        <MI
          label="Mute all"
          icon={<I.MicOff />}
          onClick={() => openModal({ type: "confirm", title: "Mute all current and new participants", body: "Everyone except hosts and co-hosts will be muted.", ok: "Yes", cancel: "No", checkbox: "Allow participants to unmute themselves", onOk: zoom.ui.muteAll })}
        />
      ) : null}
    </>
  );
}

function ChatMenu() {
  const { zoom, narrow } = useUI();
  const s = zoom.state;
  return (
    <>
      <MI label={s.panels.chat ? "Close chat" : "Open chat"} icon={<I.Chat />} onClick={() => zoom.ui.togglePanel("chat", narrow)} />
      {zoom.canManage ? (
        <>
          <Sep />
          <MI label="Allow participants to chat" ck={s.security.chat} onClick={() => zoom.ui.security("chat")} />
        </>
      ) : null}
    </>
  );
}

function AudioMenu() {
  const { zoom, prefs, setPrefs } = useUI();
  return (
    <>
      <MH>Select a Microphone</MH>
      {MICS.map((d, i) => <MI key={d} label={d} ck={prefs.mic === i} onClick={() => { setPrefs({ mic: i }); zoom.toast("Microphone changed"); }} />)}
      <Sep />
      <MH>Select a Speaker</MH>
      {SPEAKERS.map((d, i) => <MI key={d} label={d} ck={prefs.speaker === i} onClick={() => { setPrefs({ speaker: i }); zoom.toast("Speaker changed"); }} />)}
      <Sep />
      <MI label="Test Speaker & Microphone..." onClick={() => { zoom.ui.chime(true); zoom.toast("Playing a test sound. Can you hear it?"); }} />
      <MI label="Switch to Phone Audio..." onClick={() => zoom.toast(`Dial in and enter meeting ID ${zoom.seed.meeting.id} followed by #`)} />
      {zoom.state.audio ? <MI label="Leave Computer Audio" onClick={zoom.ui.leaveAudio} /> : null}
    </>
  );
}

function VideoMenu() {
  const { zoom, prefs, setPrefs } = useUI();
  return (
    <>
      <MH>Select a Camera</MH>
      {CAMERAS.map((d, i) => <MI key={d} label={d} ck={prefs.camera === i} onClick={() => { setPrefs({ camera: i }); zoom.toast("Camera changed"); }} />)}
      <Sep />
      <MI label="Blur My Background" ck={prefs.blur} onClick={() => setPrefs({ blur: !prefs.blur })} />
    </>
  );
}

function RecordMenu() {
  const { zoom } = useUI();
  const r = zoom.state.recording;
  if (r)
    return (
      <>
        <MI label={r.paused ? "Resume Recording" : "Pause Recording"} icon={r.paused ? <I.Play /> : <I.Pause />} onClick={() => zoom.ui.record("pause")} />
        <MI label="Stop Recording" icon={<I.Stop />} onClick={() => zoom.ui.record("stop")} />
      </>
    );
  if (!zoom.canManage) return <MI label="Request permission to record" icon={<I.Info />} onClick={() => zoom.ui.record("ask")} />;
  return (
    <>
      <MI label="Record on this Computer" icon={<I.Computer />} onClick={() => zoom.ui.record("start", "local")} />
      <MI label="Record to the Cloud" icon={<I.Cloud />} onClick={() => zoom.ui.record("start", "cloud")} />
    </>
  );
}

function ReactionsTray() {
  const { zoom, closeMenu } = useUI();
  const hand = !!zoom.state.hands[zoom.me];
  const fb = zoom.state.feedback[zoom.me];
  const then = (fn: () => void) => () => { closeMenu(); fn(); };
  return (
    <div className="rx">
      <div className="rx-emo">
        {REACTIONS.map((e) => <button key={e} aria-label={`React ${e}`} onClick={then(() => zoom.ui.reactMine(e))}>{e}</button>)}
      </div>
      <button className={`rx-hand${hand ? " on" : ""}`} onClick={then(zoom.ui.toggleHand)}>
        <span>✋</span>{hand ? "Lower Hand" : "Raise Hand"}<kbd>{ALT}Y</kbd>
      </button>
      <div className="rx-fb">
        {(Object.keys(FEEDBACK) as Feedback[]).map((k) => (
          <button key={k} className={fb === k ? "on" : ""} onClick={then(() => zoom.ui.setFeedback(k))}>
            <span>{FEEDBACK[k].emoji}</span>{FEEDBACK[k].label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function WhiteboardMenu() {
  const { zoom } = useUI();
  const recent = zoom.seed.whiteboards ?? [];
  return (
    <>
      <MI label="New Whiteboard" icon={<I.Plus />} onClick={() => zoom.ui.startWhiteboard({ title: "Untitled whiteboard" })} />
      {recent.length ? (
        <>
          <Sep />
          <MH>Recent</MH>
          {recent.map((b) => <MI key={b.title} label={b.title} icon={<I.Whiteboard />} onClick={() => zoom.ui.startWhiteboard(b)} />)}
        </>
      ) : null}
    </>
  );
}

function EndMenu() {
  const { zoom, closeMenu } = useUI();
  const host = zoom.canManage;
  return (
    <div className="end-menu">
      {host ? <button className="btn btn-danger" onClick={() => { closeMenu(); zoom.ui.hangUp(true); }}>End meeting for all</button> : null}
      <button className={`btn ${host ? "m-sec" : "btn-danger"}`} onClick={() => { closeMenu(); zoom.ui.hangUp(false); }}>Leave meeting</button>
    </div>
  );
}
