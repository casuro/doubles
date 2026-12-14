import { useEffect } from "react";
import { Composer, Pickers } from "./Composer";
import { MOD } from "./format";
import { useUI } from "./context";
import * as I from "./icons";

// The new-session screen: the greeting, the prompt box, and under it the
// environment, folder and branch, the permission mode and the model;
// describe the task (or pick a suggestion), and start.

export function NewSession() {
  const { app, openMenu, menuAnchor, composer, setDrawer } = useUI();
  const n = app.state.draft;
  const first = app.seed.me.name.trim().split(/\s+/)[0];
  const repo = app.seed.repos[n.repo];
  const isOpen = (kind: string) => !!menuAnchor && menuAnchor.dataset.picker === kind;

  // Ready to type, on a device with a pointer (a phone keyboard would cover the screen).
  useEffect(() => {
    if (matchMedia("(hover: hover)").matches) composer.current?.focus({ preventScroll: true });
  }, [composer, n.repo, n.branch, n.env]);

  const pickRepo = (btn: HTMLElement) =>
    openMenu(
      btn,
      [{ header: "Repository" }, ...Object.keys(app.seed.repos).map((r) => ({ label: r, icon: <I.Repo />, checked: n.repo === r, run: () => app.ui.setChoice({ repo: r }) }))],
      { width: 240 }
    );
  const pickBranch = (btn: HTMLElement) =>
    openMenu(
      btn,
      [{ header: "Base branch" }, ...(repo?.branches ?? ["main"]).map((b) => ({ label: b, icon: <I.Branch />, checked: n.branch === b, run: () => app.ui.setChoice({ branch: b }) }))],
      { width: 260 }
    );

  const pickEnv = (btn: HTMLElement) =>
    openMenu(
      btn,
      [
        { header: "Environment" },
        { label: "This Mac", icon: <I.Monitor />, desc: "Works in a folder on this computer", kbd: `${MOD} ⌥ 1`, checked: n.env === "local", run: () => app.ui.setChoice({ env: "local" }) },
        { label: "Cloud", icon: <I.Cloud />, desc: "Runs in an isolated environment and pushes a branch", kbd: `${MOD} ⌥ 2`, checked: n.env === "cloud", run: () => app.ui.setChoice({ env: "cloud" }) },
      ],
      { width: 300 }
    );
  const hour = new Date().getHours();
  const greeting = hour < 5 || hour >= 18 ? "Good evening" : hour < 12 ? "Good morning" : "Good afternoon";
  const chat = app.state.tab === "chat";

  return (
    <div className="ns scroll-thin">
      <div className="top-bar">
        <button className="icon-btn menu-btn" aria-label="Open sessions" onClick={() => setDrawer(true)}><I.Menu /></button>
        {chat ? null : <span className="top-title">New session</span>}
        <span className="grow" />
        {chat ? (
          <button className="icon-btn" data-tip="Incognito chat" aria-label="Incognito chat" onClick={() => app.ui.emit({ type: "action", label: "Incognito chat" })}><I.Ghost /></button>
        ) : null}
      </div>
      <div className="ns-inner">
        <div className="ns-hero">
          {chat ? <I.ClaudeMark /> : null}
          <h1>{chat ? `${greeting}, ${first}` : `What’s up next, ${first}?`}</h1>
        </div>
        <div className="ns-box">
        {chat ? null : <I.Mascot className="mascot" />}
        <Composer
          big
          textarea={composer}
          value={n.text}
          placeholder={chat ? "How can I help you today?" : "Describe a task or ask a question"}
          model={n.model}
          mode={n.mode}
          attachments={n.attachments}
          onSend={app.ui.start}
        />
        </div>
        <div>
          {chat ? (
            <div className="ns-under">
              <button className="pill" aria-label="Project" onClick={() => app.ui.emit({ type: "action", label: "Project" })}>
                <span className="v">Project</span>
                <I.ChevD className="chev" />
              </button>
              <Pickers model={n.model} mode={n.mode} above={false} chat />
            </div>
          ) : (
          <div className="ns-under">
            <button className={`pill${isOpen("repo") ? " open" : ""}`} data-picker="repo" aria-label="Repository" onClick={(e) => pickRepo(e.currentTarget)}>
              <I.Repo />
              <span className="v">{n.repo.split("/").pop()}</span>
              <I.ChevD className="chev" />
            </button>
            <button className={`pill${isOpen("env") ? " open" : ""}`} data-picker="env" aria-label={`Environment: ${n.env === "cloud" ? "Cloud" : "This Mac"}`} onClick={(e) => pickEnv(e.currentTarget)}>
              {n.env === "cloud" ? <I.Cloud /> : <I.Monitor />}
              <span className="v">{n.env === "cloud" ? "Cloud" : "This Mac"}</span>
              <I.ChevD className="chev" />
            </button>
            <button className={`pill${isOpen("branch") ? " open" : ""}`} data-picker="branch" aria-label="Branch" onClick={(e) => pickBranch(e.currentTarget)}>
              <I.Branch />
              <span className="v">{n.branch}</span>
              <I.ChevD className="chev" />
            </button>
            <Pickers model={n.model} mode={n.mode} above={false} />
          </div>
          )}
          {!chat && app.seed.examples?.length ? (
            <div className="ns-chips">
              {app.seed.examples.map((ex) => (
                <button
                  key={ex.text}
                  className="chip"
                  onClick={() => {
                    app.ui.setChoice({ repo: ex.repo, text: ex.text });
                    requestAnimationFrame(() => {
                      const ta = composer.current;
                      if (!ta) return;
                      ta.focus();
                      ta.setSelectionRange(ta.value.length, ta.value.length);
                    });
                  }}
                >
                  <I.Sparkle />
                  <span>{ex.text}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
