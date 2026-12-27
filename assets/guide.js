// The guide works without scripts. Search stays on the page and never includes ledger data.
(() => {
  const field = document.querySelector("#keywords");
  if (!field) return;

  const normalize = text => text.normalize("NFKC").toLowerCase().replace(/[\s，。、？！“”‘’]/g, "");
  const search = document.querySelector(".search");
  const clear = search.querySelector(".clear");
  const status = document.querySelector(".status");
  const empty = document.querySelector(".empty");
  const topics = document.querySelector(".topics");
  const sections = [...document.querySelectorAll(".questions section")];
  const questions = [...document.querySelectorAll("details")].map(item => ({
    item,
    text: normalize([item.querySelector("summary").textContent, item.dataset.tags, item.textContent].join(" ")),
  }));

  function filter() {
    const keys = field.value.normalize("NFKC").trim().split(/\s+/).map(normalize).filter(Boolean);
    const active = keys.length > 0;
    let count = 0;
    for (const question of questions) {
      const matches = keys.every(key => question.text.includes(key));
      question.item.hidden = !matches;
      if (matches) count++;
    }
    sections.forEach(section => {
      section.hidden = !section.querySelector("details:not([hidden])");
    });
    clear.hidden = field.value.length === 0;
    topics.hidden = active;
    empty.hidden = count !== 0;
    status.classList.toggle("sr-only", count === 0);
    status.textContent = !active ? "" : count ? "找到 " + count + " 个相关问题" : "没有匹配的结果";
  }

  function reset() {
    field.value = "";
    filter();
    field.focus();
  }

  function reveal(id, focus) {
    const anchor = document.getElementById(id);
    if (!anchor) return;
    field.value = "";
    filter();
    const parent = anchor.closest("section");
    topics.querySelectorAll("a").forEach(link => {
      if (parent && link.hash === "#" + parent.id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    if (anchor.matches("details")) {
      anchor.open = true;
      if (focus) anchor.querySelector("summary").focus({preventScroll: true});
    }
    anchor.scrollIntoView({block: "start"});
  }

  field.addEventListener("input", event => { if (!event.isComposing) filter(); });
  field.addEventListener("compositionend", filter);
  field.addEventListener("keydown", event => {
    if (event.isComposing) return;
    if (event.key === "Escape") reset();
    if (event.key === "Enter") {
      // Moving focus to a summary must not also activate its native toggle.
      event.preventDefault();
      const result = document.querySelector("details:not([hidden])");
      if (result) {
        result.open = true;
        result.querySelector("summary").focus();
      }
    }
  });
  clear.addEventListener("click", reset);
  empty.querySelector("button").addEventListener("click", reset);
  document.addEventListener("click", event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.hash === location.hash) reveal(link.hash.slice(1), true);
  });
  window.addEventListener("hashchange", () => reveal(location.hash.slice(1), true));
  search.hidden = false;
  filter();
  if (location.hash) reveal(location.hash.slice(1), false);
})();
