import "./style.css";
import { CONFIG as C } from "./config.js";

const $ = (s, r = document) => r.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const videos = Array.from({ length: 8 }, (_, i) => [`v${i + 1}`, `UGC video sample ${i + 1}`]);

// brand + contact wiring
document.querySelectorAll("[data-name]").forEach(e => (e.textContent = C.name));
$("#yr").textContent = new Date().getFullYear();
const tel = "+" + C.whatsapp;
document.querySelectorAll("[data-tel]").forEach(a => { a.href = "tel:" + tel; a.textContent = C.phoneDisplay; });
document.querySelectorAll("[data-mail]").forEach(a => { a.href = "mailto:" + C.email; a.textContent = C.email; });
const wa = (msg = "Hi! I'd like to discuss a UGC project.") =>
  `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`;
document.querySelectorAll("[data-wa]").forEach(a => {
  a.href = wa(a.dataset.msg); a.target = "_blank"; a.rel = "noopener noreferrer";
});
$("#social").innerHTML = [["Instagram", C.instagram], ["TikTok", C.tiktok], ["Email", C.email && "mailto:" + C.email]]
  .filter(x => x[1]).map(([n, u]) => `<a href="${u}" rel="noopener">${n}</a>`).join("");

// video card
function card(id, label, n) {
  const el = document.createElement("div");
  el.className = "vid";
  el.innerHTML = `<video muted loop playsinline preload="none" poster="/videos/${id}.jpg" aria-label="${label}" data-src="/videos/${id}.mp4"></video>
  <button class="snd" type="button" aria-label="Unmute ${label}" aria-pressed="false">\u{1F507}</button>${n ? `<em>${n}</em>` : ""}`;
  const v = el.querySelector("video");
  v.muted = v.defaultMuted = true; v.loop = true; v.playsInline = true;
  v.setAttribute("webkit-playsinline", "");
  return el;
}
const grid = $("#grid");
videos.forEach(([id, l], i) => grid.appendChild(card(id, l, String(i + 1).padStart(2, "0"))));
["v8", "v1", "v3"].forEach(id => $("#stack").appendChild(card(id, "Featured UGC video")));

// lazy load + play only when visible, one sound at a time
const all = [...document.querySelectorAll(".vid video")];
const seen = new WeakSet();
const tryPlay = v => { if (!reduce && seen.has(v)) v.play().catch(() => {}); };
all.forEach(v => v.addEventListener("canplay", () => tryPlay(v)));
const io = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target;
  if (e.isIntersecting) {
    seen.add(v);
    if (!v.src) { v.src = v.dataset.src; v.load(); }
    tryPlay(v);
  } else { seen.delete(v); v.pause(); }
}), { threshold: 0.2, rootMargin: "200px 0px" });
all.forEach(v => io.observe(v));
// fallback: tap video to play/pause (iOS low-power mode blocks autoplay)
all.forEach(v => v.addEventListener("click", () => (v.paused ? v.play().catch(() => {}) : v.pause())));
document.addEventListener("click", e => {
  const b = e.target.closest(".snd"); if (!b) return;
  const v = b.previousElementSibling, on = v.muted;
  all.forEach(x => { x.muted = true; const k = x.nextElementSibling; k.setAttribute("aria-pressed", "false"); k.textContent = "\u{1F507}"; });
  v.muted = !on ? true : false;
  b.setAttribute("aria-pressed", String(on)); b.textContent = on ? "\u{1F50A}" : "\u{1F507}"; 
  if (!v.src) v.src = v.dataset.src; v.play().catch(() => {});
});

// form
const f = $("#form"), st = $("#status");
f.addEventListener("submit", async e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(f)); d._subject = "New UGC lead: " + (d.brand || d.name); d._template = "table";
  if (d._gotcha) return;
  if (!d.name.trim() || !/^\S+@\S+\.\S+$/.test(d.email) || !d.message.trim()) {
    st.textContent = "Please fill name, a valid email and message."; st.className = "err"; return;
  }
  st.className = ""; st.textContent = "Sending...";
  if (C.formEndpoint) {
    try {
      const r = await fetch(C.formEndpoint, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify(d) });
      if (!r.ok) throw 0;
      f.reset(); st.textContent = "Sent. I reply within 24 hours."; return;
    } catch { st.className = "err"; st.textContent = "Failed to send. Use WhatsApp instead."; return; }
  }
  location.href = `mailto:${C.email}?subject=${encodeURIComponent("UGC project: " + (d.brand || d.name))}&body=${encodeURIComponent(`${d.message}\n\n${d.name} (${d.email})`)}`;
  st.textContent = "Opening your email app...";
});
