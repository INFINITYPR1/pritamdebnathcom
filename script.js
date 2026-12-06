(() => {
  // Live time in Kiel
  const timeEl = document.getElementById("kielTime");
  if (timeEl) {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Berlin",
      hour: "2-digit",
      minute: "2-digit",
    });
    const tick = () => {
      const now = new Date();
      timeEl.textContent = fmt.format(now);
      timeEl.dateTime = now.toISOString();
    };
    tick();
    setInterval(tick, 15000);
  }

  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Email is assembled here so simple spam bots can't read it from the HTML
  const mail = document.getElementById("mailLink");
  if (mail) {
    const address = `${mail.dataset.user}@${mail.dataset.domain}`;
    mail.href = `mailto:${address}`;
    mail.textContent = address;
  }

  // X-ray mode: label structural elements with their tag, id and class
  const LABELLED = "header, nav, main, section, article, figure, footer, h1, h2, h3, dl, ul";
  const buttons = document.querySelectorAll("[data-xray-toggle]");
  let labelled = false;

  function labelElements() {
    document.querySelectorAll(LABELLED).forEach((el) => {
      let label = el.tagName.toLowerCase();
      if (el.id) label += `#${el.id}`;
      const cls = [...el.classList].filter((c) => c !== "wrap")[0];
      if (cls) label += `.${cls}`;
      el.dataset.x = `<${label}>`;
    });
    labelled = true;
  }

  function setXray(on) {
    if (on && !labelled) labelElements();
    document.documentElement.classList.toggle("xray", on);
    buttons.forEach((b) => {
      b.setAttribute("aria-pressed", String(on));
      b.textContent = on ? "Back to normal" : "See how this page is built";
    });
  }

  buttons.forEach((b) => {
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () =>
      setXray(!document.documentElement.classList.contains("xray"))
    );
  });

  document.addEventListener("keydown", (e) => {
    const typing = /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable;
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "x" || e.key === "X") {
      setXray(!document.documentElement.classList.contains("xray"));
    }
  });
})();