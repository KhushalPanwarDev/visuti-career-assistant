(() => {
  const script = document.currentScript;
  if (!script || document.getElementById("visuti-widget")) return;
  const url = new URL("/widget", script.src);
  const host = document.createElement("div");
  host.id = "visuti-widget";
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>
    :host{position:fixed;right:16px;bottom:max(16px,env(safe-area-inset-bottom));z-index:2147483600;display:grid;justify-items:end;gap:10px}
    button{border:0;border-radius:28px;color:white;background:#0b615b;font:600 16px system-ui;padding:14px 22px;cursor:pointer;box-shadow:0 6px 22px #132e4630}
    button:focus-visible{outline:3px solid #f6ae36}
    iframe{width:min(410px,calc(100vw - 32px));height:min(710px,calc(100dvh - 110px));border:0;border-radius:18px;background:white;box-shadow:0 12px 50px #12304440}
    [hidden]{display:none}
  </style><iframe hidden title="Visuti counselling assistant" id="chat" referrerpolicy="no-referrer"></iframe>
  <button type="button" aria-controls="chat" aria-expanded="false">Chat with Visuti</button>`;
  const frame = root.querySelector("iframe");
  const button = root.querySelector("button");
  button.onclick = () => {
    if (!frame.hasAttribute("src")) frame.src = url.href;
    frame.hidden = !frame.hidden;
    button.textContent = frame.hidden ? "Chat with Visuti" : "Close chat";
    button.setAttribute("aria-expanded", String(!frame.hidden));
    if (!frame.hidden) frame.focus();
  };
  document.body.append(host);
})();
