// ═══════════════════════════════════════════════════════════════
// Newby Buick GMC — Dashboard Controller v2.1
// All-in-one consolidated build — fixes class/action mismatches
// ═══════════════════════════════════════════════════════════════

const send = (msg) => new Promise((r) => chrome.runtime.sendMessage(msg, r));

function toast(text, type = "success") {
  const el = document.getElementById("toast");
  el.textContent = text;
  el.className = `toast toast--${type}`;
  requestAnimationFrame(() => el.classList.add("toast--visible"));
  setTimeout(() => el.classList.remove("toast--visible"), 3200);
}

const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";
const fmtDT = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" }) +
      " at " +
      new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "—";

// ── Tab Navigation ──

function switchTab(name) {
  document.querySelectorAll(".tab-content").forEach((t) => t.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach((n) => n.classList.remove("active"));
  const tab = document.getElementById(`tab-${name}`);
  const nav = document.querySelector(`.nav-item[data-tab="${name}"]`);
  if (tab) tab.classList.add("active");
  if (nav) nav.classList.add("active");
  location.hash = name;
  loaders[name]?.();
}
window.switchTab = switchTab;

const loaders = {
  dashboard: loadDash,
  leads: loadLeads,
  inventory: loadInv,
  create: loadCreate,
  content: loadContent,
  schedule: loadSched,
  analytics: loadAnalytics,
  settings: loadSettings
};

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".nav-item").forEach((n) =>
    n.addEventListener("click", (e) => {
      e.preventDefault();
      switchTab(n.dataset.tab);
    })
  );

  switchTab(location.hash.replace("#", "") || "dashboard");

  document.getElementById("btn-open-new").onclick = () =>
    chrome.tabs.create({ url: "https://www.newbybuick.com/searchnew.aspx" });
  document.getElementById("btn-open-used").onclick = () =>
    chrome.tabs.create({ url: "https://www.newbybuick.com/searchused.aspx" });
  document.getElementById("btn-add-manual").onclick = addManual;
  document.getElementById("btn-generate").onclick = generateAIPostUI;
  document.getElementById("btn-generate-template")?.addEventListener("click", generateTemplatePost);
  document.getElementById("btn-regenerate").onclick = generateAIPostUI;
  document.getElementById("btn-copy").onclick = copyPost;
  document.getElementById("btn-paste-fb").onclick = pasteFB;
  document.getElementById("btn-schedule").onclick = schedulePost;
  document.getElementById("btn-post-now").onclick = () =>
    chrome.tabs.create({ url: "https://www.facebook.com/" });
  document.getElementById("btn-save").onclick = saveSettings;
  document.getElementById("btn-test-ai")?.addEventListener("click", testAIConnection);
  document.getElementById("btn-clear-inv")?.addEventListener("click", async () => {
    if (!confirm("Clear ALL inventory? This cannot be undone.")) return;
    await send({ action: "clearInventory" });
    toast("Inventory cleared");
    loadInv();
  });

  // Lead Finder bindings
  document.getElementById("btn-scan-group")?.addEventListener("click", scanGroup);
  document.getElementById("btn-auto-scan")?.addEventListener("click", startAutoScan);
  document.getElementById("btn-stop-scan")?.addEventListener("click", stopAutoScan);
  document.getElementById("btn-save-keywords")?.addEventListener("click", saveKeywords);
  document.getElementById("btn-reset-keywords")?.addEventListener("click", resetKeywords);
  document.getElementById("btn-clear-dismissed")?.addEventListener("click", clearDismissed);
  document.getElementById("lead-filter")?.addEventListener("change", () => renderLeads());

  // Group Manager bindings (Leads tab)
  document.getElementById("btn-save-lead-groups")?.addEventListener("click", saveLeadGroups);
  document.getElementById("btn-load-lead-groups")?.addEventListener("click", loadLeadGroupsUI);

  // Content Hub bindings — auto-generate on click (no form needed)
  document.getElementById("btn-gen-just-sold")?.addEventListener("click", () => autoGenerate("just_sold"));
  document.getElementById("btn-gen-market-tip")?.addEventListener("click", () => autoGenerate("market_tip"));
  document.getElementById("btn-gen-website")?.addEventListener("click", () => autoGenerate("website_promo"));
  document.getElementById("btn-gen-review")?.addEventListener("click", () => autoGenerate("review_spotlight"));
  document.getElementById("btn-gen-walkaround")?.addEventListener("click", () => autoGenerate("walkaround_script"));

  document.getElementById("btn-submit-just-sold")?.addEventListener("click", () => submitContent("just_sold"));
  document.getElementById("btn-submit-market-tip")?.addEventListener("click", () => submitContent("market_tip"));
  document.getElementById("btn-submit-website")?.addEventListener("click", () => submitContent("website_promo"));
  document.getElementById("btn-submit-review")?.addEventListener("click", () => submitContent("review_spotlight"));
  document.getElementById("btn-submit-walkaround")?.addEventListener("click", () => submitContent("walkaround_script"));

  document.querySelectorAll(".btn-cancel-form")?.forEach(btn => {
    btn.addEventListener("click", hideContentForms);
  });

  document.getElementById("btn-content-copy")?.addEventListener("click", copyContentPost);
  document.getElementById("btn-content-paste-fb")?.addEventListener("click", pasteContentFB);

  document.getElementById("btn-save-groups")?.addEventListener("click", saveContentGroups);
  document.getElementById("btn-load-groups")?.addEventListener("click", loadContentGroupsUI);
});

// ═══════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════
async function loadDash() {
  const [inv, sched, hist, analytics, leadStats] = await Promise.all([
    send({ action: "getInventory" }),
    send({ action: "getScheduledPosts" }),
    send({ action: "getHistory" }),
    send({ action: "getAnalytics" }),
    send({ action: "getLeadStats" })
  ]);

  document.getElementById("kpi-dash").innerHTML = [
    kpi("📋", "red", (inv || []).length, "Inventory"),
    kpi("🎯", "gold", leadStats?.new || 0, "New Leads"),
    kpi("📅", "blue", (sched || []).length, "Scheduled"),
    kpi("📝", "green", (hist || []).length, "Posted")
  ].join("");

  const activity = [
    ...(hist || []).map((h) => ({ icon: "📝", text: `Posted: ${h.vehicleName}`, date: h.postedAt })),
    ...(inv || []).map((i) => ({ icon: "🚗", text: `${i.year} ${i.make} ${i.model}`, date: i.addedAt }))
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  document.getElementById("dash-activity").innerHTML =
    activity.length === 0
      ? '<div class="empty-state"><div class="empty-state__icon">🚀</div><div class="empty-state__text">Get started by scraping inventory from newbybuick.com!</div></div>'
      : activity.map((a) => itemRow(a.icon, a.text, fmtDate(a.date))).join("");

  const upcoming = (sched || [])
    .sort((a, b) => new Date(a.scheduledTime) - new Date(b.scheduledTime))
    .slice(0, 4);

  document.getElementById("dash-upcoming").innerHTML =
    upcoming.length === 0
      ? '<div class="empty-state"><div class="empty-state__icon">📅</div><div class="empty-state__text">No posts scheduled</div></div>'
      : upcoming
          .map((p) =>
            itemRow(
              p.status === "ready" ? "✅" : "⏰",
              p.vehicleName || "Post",
              `${fmtDT(p.scheduledTime)} · <span class="badge badge--${p.status === "ready" ? "green" : "gold"}">${p.status}</span>`
            )
          )
          .join("");
}

// ═══════════════════════════════════════
// INVENTORY
// ═══════════════════════════════════════
async function loadInv() {
  const inv = (await send({ action: "getInventory" })) || [];
  document.getElementById("inv-count").textContent = inv.length;
  const el = document.getElementById("inv-list");

  if (inv.length === 0) {
    el.innerHTML =
      '<div class="empty-state"><div class="empty-state__icon">🚗</div><div class="empty-state__text">No vehicles yet — scrape from the website or add manually</div></div>';
    return;
  }

  el.innerHTML = inv
    .map(
      (v) => `
    <div class="item-row">
      <div class="item-row__thumb">${v.photoUrl ? `<img src="${v.photoUrl}" alt="">` : "🚗"}</div>
      <div class="item-row__info">
        <div class="item-row__title">${v.year} ${v.make} ${v.model} ${v.trim ? "— " + v.trim : ""}</div>
        <div class="item-row__meta">${v.price || ""} ${v.vin ? "· VIN: ..." + v.vin.slice(-6) : ""} · ${fmtDate(v.addedAt)} ${v.photos && v.photos.length > 0 ? "· " + v.photos.length + " photos" : ""}</div>
      </div>
      <div class="item-row__actions">
        <button class="btn btn--sm" onclick="quickPost('${v.id}')">Create Post</button>
        <button class="btn btn--sm btn--danger" onclick="removeVehicle('${v.id}')">✕</button>
      </div>
    </div>`
    )
    .join("");
}

async function addManual() {
  const year = document.getElementById("m-year").value;
  const make = document.getElementById("m-make").value;
  const model = document.getElementById("m-model").value;
  if (!year || !model) return toast("Enter at least year and model", "error");

  await send({
    action: "addManualVehicle",
    data: {
      year,
      make,
      model,
      trim: document.getElementById("m-trim").value,
      listingUrl: document.getElementById("m-url").value,
      photoUrl: document.getElementById("m-photo").value
    }
  });

  document.getElementById("m-year").value = "";
  document.getElementById("m-model").value = "";
  document.getElementById("m-trim").value = "";
  document.getElementById("m-url").value = "";
  document.getElementById("m-photo").value = "";
  toast("Vehicle added!");
  loadInv();
}

window.removeVehicle = async (id) => {
  if (!confirm("Remove this vehicle?")) return;
  await send({ action: "removeVehicle", data: { id } });
  toast("Removed");
  loadInv();
};

window.quickPost = (id) => {
  switchTab("create");
  setTimeout(() => {
    document.getElementById("c-vehicle").value = id;
  }, 200);
};

// ═══════════════════════════════════════
// CREATE POST
// ═══════════════════════════════════════
let currentPost = null;

async function loadCreate() {
  const [inv, templates] = await Promise.all([
    send({ action: "getInventory" }),
    send({ action: "getTemplates" })
  ]);

  const vSel = document.getElementById("c-vehicle");
  const val = vSel.value;
  vSel.innerHTML = '<option value="">— Select from inventory —</option>';
  (inv || []).forEach((v) => {
    const opt = document.createElement("option");
    opt.value = v.id;
    opt.textContent = `${v.year} ${v.make} ${v.model} ${v.trim || ""}`.trim();
    vSel.appendChild(opt);
  });
  if (val) vSel.value = val;

  const tSel = document.getElementById("c-template");
  tSel.innerHTML = "";
  Object.values(templates || {}).forEach((t) => {
    const opt = document.createElement("option");
    opt.value = t.id;
    opt.textContent = `${t.emoji} ${t.name}`;
    tSel.appendChild(opt);
  });

  // Default schedule time: next hour
  const now = new Date();
  now.setHours(now.getHours() + 1, 0, 0, 0);
  document.getElementById("c-time").value = now.toISOString().slice(0, 16);
}

// ── AI-powered post generation ──
async function generateAIPostUI() {
  const vehicleId = document.getElementById("c-vehicle").value;
  const tone = document.getElementById("c-tone")?.value || "luxury";
  if (!vehicleId) return toast("Select a vehicle first", "error");

  const statusEl = document.getElementById("ai-status");
  const btn = document.getElementById("btn-generate");
  btn.disabled = true;
  btn.textContent = "⏳ Generating...";
  statusEl.textContent = "Calling OpenAI...";
  statusEl.style.color = "var(--muted)";

  const result = await send({ action: "generateAIPost", data: { vehicleId, tone } });

  btn.disabled = false;
  btn.textContent = "✨ Generate with AI";

  if (result.error) {
    statusEl.innerHTML = `<span style="color:var(--accent);">⚠ ${result.error}</span> — <a href="#" onclick="generateTemplatePost();return false;" style="color:var(--gold);">Use template instead</a>`;
    // Auto-fallback to template
    return;
  }

  statusEl.innerHTML = `<span style="color:var(--green);">✓ Generated with ${result.model || "AI"}</span>`;
  displayPost(result);
}

// ── Template fallback ──
async function generateTemplatePost() {
  const vehicleId = document.getElementById("c-vehicle").value;
  const templateId = document.getElementById("c-template").value;
  if (!vehicleId) return toast("Select a vehicle first", "error");

  const result = await send({ action: "generatePost", data: { vehicleId, templateId } });
  if (result.error) return toast(result.error, "error");

  const statusEl = document.getElementById("ai-status");
  if (statusEl) statusEl.innerHTML = `<span style="color:var(--muted);">Used template: ${result.templateName}</span>`;
  displayPost(result);
}
window.generateTemplatePost = generateTemplatePost;

// ── Shared post display ──
function displayPost(result) {
  currentPost = result;
  document.getElementById("preview").textContent = result.body;
  document.getElementById("btn-copy").disabled = false;
  document.getElementById("btn-paste-fb").disabled = false;
  document.getElementById("post-actions").style.display = "flex";
  document.getElementById("btn-regenerate").style.display = "block";

  // Photo strip
  const strip = document.getElementById("photo-strip");
  if (result.photos && result.photos.length > 0) {
    strip.style.display = "block";
    const heroPhoto = result.photos[0];
    const thumbs = result.photos.slice(0, 10);
    strip.innerHTML = `
      <div class="photo-hero">
        <img src="${heroPhoto}" alt="Vehicle main photo" onerror="this.style.display='none'">
        <div class="photo-hero__badge">${result.photos.length} photo${result.photos.length > 1 ? "s" : ""}</div>
      </div>
      <div class="photo-thumbs">${thumbs.map((p, i) =>
        `<img src="${p}" alt="Photo ${i + 1}" class="${i === 0 ? 'photo-thumbs__active' : ''}" onclick="this.closest('.photo-strip').querySelector('.photo-hero img').src=this.src" onerror="this.remove()">`
      ).join("")}</div>`;
  } else {
    strip.style.display = "none";
  }

  toast(`Generated ${result.templateName} post for ${result.vehicleName}`);
}

function copyPost() {
  if (!currentPost) return;
  navigator.clipboard.writeText(currentPost.body).then(() => toast("Copied to clipboard!"));
}

function pasteFB() {
  if (!currentPost) return;
  chrome.tabs.query({ url: "*://*.facebook.com/*" }, (tabs) => {
    if (tabs.length > 0) {
      chrome.tabs.sendMessage(tabs[0].id, { action: "pastePost", data: { body: currentPost.body } });
      toast("Pasted to Facebook tab!", "info");
    } else {
      toast("No Facebook tab open — click 'Open Facebook' first", "error");
    }
  });
}

async function schedulePost() {
  if (!currentPost) return;
  const time = document.getElementById("c-time").value;
  if (!time) return toast("Pick a date and time", "error");

  await send({
    action: "schedulePost",
    data: {
      body: currentPost.body,
      vehicleName: currentPost.vehicleName,
      photos: currentPost.photos,
      scheduledTime: new Date(time).toISOString()
    }
  });

  toast(`Scheduled for ${fmtDT(new Date(time).toISOString())}!`);
  currentPost = null;
  document.getElementById("preview").innerHTML =
    '<div class="empty-state"><div class="empty-state__icon">✅</div><div class="empty-state__text">Scheduled! Generate another post or check the Schedule tab.</div></div>';
  document.getElementById("post-actions").style.display = "none";
  document.getElementById("photo-strip").style.display = "none";
}

// ═══════════════════════════════════════
// SCHEDULE
// ═══════════════════════════════════════
async function loadSched() {
  const [settings, sched] = await Promise.all([
    send({ action: "getSettings" }),
    send({ action: "getScheduledPosts" })
  ]);

  const slots = settings?.scheduleSlots || [];
  document.getElementById("slots").innerHTML = `<div class="slot-grid">${slots
    .map(
      (s) => `
    <div class="slot-item ${s.enabled ? "slot-item--active" : ""}">
      <div>
        <div class="slot-item__day">${s.day}</div>
        <div class="slot-item__time">${s.time}</div>
      </div>
      <span class="badge ${s.enabled ? "badge--green" : ""}">${s.enabled ? "Active" : "Off"}</span>
    </div>`
    )
    .join("")}</div>`;

  const el = document.getElementById("sched-list");
  if (!sched || sched.length === 0) {
    el.innerHTML =
      '<div class="empty-state"><div class="empty-state__icon">📅</div><div class="empty-state__text">Nothing scheduled yet</div></div>';
    return;
  }

  el.innerHTML = sched
    .sort((a, b) => new Date(a.scheduledTime) - new Date(b.scheduledTime))
    .map(
      (p) => `
    <div class="item-row">
      <div class="item-row__thumb">${p.status === "ready" ? "✅" : "⏰"}</div>
      <div class="item-row__info">
        <div class="item-row__title">${p.vehicleName || "Post"}</div>
        <div class="item-row__meta">${fmtDT(p.scheduledTime)} · <span class="badge badge--${p.status === "ready" ? "green" : "gold"}">${p.status}</span></div>
      </div>
      <div class="item-row__actions">
        ${p.status === "ready" ? `<button class="btn btn--sm btn--primary" onclick="markPosted('${p.id}')">Mark Posted</button>` : ""}
        <button class="btn btn--sm btn--danger" onclick="cancelPost('${p.id}')">Cancel</button>
      </div>
    </div>`
    )
    .join("");
}

window.cancelPost = async (id) => {
  if (!confirm("Cancel?")) return;
  await send({ action: "cancelPost", data: { id } });
  toast("Cancelled");
  loadSched();
};
window.markPosted = async (id) => {
  await send({ action: "markPosted", data: { id } });
  toast("Marked as posted!");
  loadSched();
};

// ═══════════════════════════════════════
// ANALYTICS
// ═══════════════════════════════════════
async function loadAnalytics() {
  const [analytics, hist] = await Promise.all([
    send({ action: "getAnalytics" }),
    send({ action: "getHistory" })
  ]);

  document.getElementById("kpi-analytics").innerHTML = [
    kpi("📝", "blue", analytics?.totalPosts || 0, "Total Posts"),
    kpi("❤️", "green", analytics?.totalEngagement || 0, "Engagement"),
    kpi("📅", "gold", analytics?.weeklyPosts || 0, "This Week")
  ].join("");

  drawChart(hist || []);

  const el = document.getElementById("history-list");
  if (!hist || hist.length === 0) {
    el.innerHTML =
      '<div class="empty-state"><div class="empty-state__icon">📜</div><div class="empty-state__text">No posts published yet</div></div>';
    return;
  }
  el.innerHTML = hist
    .sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt))
    .map((p) => itemRow("📝", p.vehicleName || "Post", `Posted ${fmtDate(p.postedAt)}`))
    .join("");
}

function drawChart(hist) {
  const canvas = document.getElementById("chart");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  canvas.width = canvas.offsetWidth * dpr;
  canvas.height = 220 * dpr;
  ctx.scale(dpr, dpr);
  const w = canvas.offsetWidth,
    h = 220;
  const pad = { t: 16, r: 16, b: 34, l: 42 };

  const days = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      count: hist.filter((p) => p.postedAt?.slice(0, 10) === key).length
    });
  }

  const max = Math.max(1, ...days.map((d) => d.count));
  const cw = w - pad.l - pad.r,
    ch = h - pad.t - pad.b;
  const bw = cw / days.length;

  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "#1c2536";
  ctx.lineWidth = 0.5;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + (ch / 4) * i;
    ctx.beginPath();
    ctx.moveTo(pad.l, y);
    ctx.lineTo(w - pad.r, y);
    ctx.stroke();
  }

  days.forEach((d, i) => {
    const bh = (d.count / max) * ch;
    const x = pad.l + i * bw + bw * 0.2,
      bww = bw * 0.6;
    const y = pad.t + ch - bh;
    const g = ctx.createLinearGradient(x, y, x, pad.t + ch);
    g.addColorStop(0, "#c5382a");
    g.addColorStop(1, "rgba(197,56,42,.12)");
    ctx.fillStyle = g;
    const r = Math.min(3, bww / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + bww - r, y);
    ctx.quadraticCurveTo(x + bww, y, x + bww, y + r);
    ctx.lineTo(x + bww, pad.t + ch);
    ctx.lineTo(x, pad.t + ch);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.fill();

    ctx.fillStyle = "#5c6b82";
    ctx.font = "9px 'DM Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(d.label, pad.l + i * bw + bw / 2, h - 8);
  });

  ctx.fillStyle = "#5c6b82";
  ctx.font = "10px 'DM Sans', sans-serif";
  ctx.textAlign = "right";
  for (let i = 0; i <= 4; i++) {
    ctx.fillText(Math.round((max / 4) * (4 - i)), pad.l - 6, pad.t + (ch / 4) * i + 4);
  }
}

// ═══════════════════════════════════════
// SETTINGS
// ═══════════════════════════════════════
async function loadSettings() {
  const [settings, templates] = await Promise.all([
    send({ action: "getSettings" }),
    send({ action: "getTemplates" })
  ]);

  if (settings) {
    document.getElementById("s-name").value = settings.dealershipName || "";
    document.getElementById("s-web").value = settings.websiteUrl || "";
    document.getElementById("s-phone").value = settings.phone || "";
    document.getElementById("s-addr").value = settings.address || "";
    document.getElementById("s-contact-name").value = settings.contactName || "";
    document.getElementById("s-contact-title").value = settings.contactTitle || "";
    document.getElementById("s-contact-phone").value = settings.contactPhone || "";
    document.getElementById("s-contact-email").value = settings.contactEmail || "";
    document.getElementById("s-openai-key").value = settings.openaiKey || "";
    document.getElementById("s-openai-model").value = settings.openaiModel || "gpt-4o-mini";

    // Update AI badge
    const aiBadge = document.getElementById("ai-key-badge");
    if (settings.openaiKey) {
      aiBadge.textContent = "✓ Key saved";
      aiBadge.className = "badge badge--green";
    } else {
      aiBadge.textContent = "Not configured";
      aiBadge.className = "badge";
    }
  }

  const el = document.getElementById("tmpl-list");
  el.innerHTML = Object.values(templates || {})
    .map(
      (t) => `
    <div class="template-item">
      <div class="template-item__header">
        <div class="template-item__name">${t.emoji} ${t.name}</div>
        <span class="badge">${t.variants ? t.variants.length : 1} variant${(t.variants?.length || 1) > 1 ? "s" : ""}</span>
      </div>
      <div class="template-item__body">${(t.variants ? t.variants[0] : "").substring(0, 200)}...</div>
    </div>`
    )
    .join("");
}

async function saveSettings() {
  const current = await send({ action: "getSettings" });
  await send({
    action: "saveSettings",
    data: {
      ...current,
      dealershipName: document.getElementById("s-name").value,
      websiteUrl: document.getElementById("s-web").value,
      phone: document.getElementById("s-phone").value,
      address: document.getElementById("s-addr").value,
      contactName: document.getElementById("s-contact-name").value,
      contactTitle: document.getElementById("s-contact-title").value,
      contactPhone: document.getElementById("s-contact-phone").value,
      contactEmail: document.getElementById("s-contact-email").value,
      openaiKey: document.getElementById("s-openai-key").value.trim(),
      openaiModel: document.getElementById("s-openai-model").value
    }
  });
  toast("Settings saved!");
  // Refresh the AI badge
  loadSettings();
}

async function testAIConnection() {
  const key = document.getElementById("s-openai-key").value.trim();
  const model = document.getElementById("s-openai-model").value;
  const resultEl = document.getElementById("ai-test-result");

  if (!key) {
    resultEl.innerHTML = '<span style="color:var(--accent);">Enter an API key first</span>';
    return;
  }

  resultEl.innerHTML = '<span style="color:var(--muted);">Testing...</span>';
  const resp = await send({ action: "testOpenAI", data: { key, model } });

  if (resp.success) {
    resultEl.innerHTML = `<span style="color:var(--green);">✓ Connected! (${resp.model})</span>`;
  } else {
    resultEl.innerHTML = `<span style="color:var(--accent);">✕ ${resp.error}</span>`;
  }
}

// ═══════════════════════════════════════
// LEAD FINDER
// ═══════════════════════════════════════
let cachedLeads = [];
let autoScanActive = false;

async function loadLeads() {
  const [stats, keywords, responses] = await Promise.all([
    send({ action: "getLeadStats" }),
    send({ action: "getLeadKeywords" }),
    send({ action: "getLeadResponses" })
  ]);

  // KPIs
  document.getElementById("kpi-leads").innerHTML = [
    kpi("🎯", "red", stats?.new || 0, "New Leads"),
    kpi("💬", "green", stats?.responded || 0, "Responded"),
    kpi("📊", "blue", stats?.total || 0, "Total Found"),
    kpi("📅", "gold", stats?.thisWeek || 0, "This Week")
  ].join("");

  // Keywords editor
  const kwEditor = document.getElementById("keywords-editor");
  if (kwEditor && !kwEditor.dataset.loaded) {
    kwEditor.value = (keywords || []).join("\n");
    kwEditor.dataset.loaded = "1";
  }

  // Response templates — show preview with contact info filled in
  const settings = await send({ action: "getSettings" });
  const tmplEl = document.getElementById("response-templates");

  const hasContact = settings?.contactName;
  const contactNote = hasContact
    ? `<div style="color:var(--green);font-size:11px;margin-bottom:12px;">✓ Your contact info (${settings.contactName}) will be added to responses</div>`
    : `<div style="color:var(--gold);font-size:11px;margin-bottom:12px;">⚠ Set your contact info in <a href="#" onclick="switchTab('settings');return false;" style="color:var(--accent);">Settings</a> to auto-add it to responses</div>`;

  tmplEl.innerHTML = contactNote + (responses || [])
    .map((r) => {
      let preview = r.body
        .replace(/{vehicle_type}/g, '<span style="color:var(--gold)">[vehicle type]</span>')
        .replace(/{contact_signature}/g, hasContact ? '<span style="color:var(--green)">\n\n— ' + escHtml(settings.contactName) + (settings.contactTitle ? ', ' + escHtml(settings.contactTitle) : '') + (settings.contactPhone ? '\n📱 ' + escHtml(settings.contactPhone) : '') + (settings.contactEmail ? '\n✉️ ' + escHtml(settings.contactEmail) : '') + '</span>' : '')
        .replace(/{[a-z_]+}/g, '');
      return `
      <div class="template-item">
        <div class="template-item__header">
          <div class="template-item__name">${r.emoji} ${r.name}</div>
          <button class="btn btn--sm" onclick="copyResponse('${r.id}')">Copy</button>
        </div>
        <div class="template-item__body">${preview}</div>
      </div>`;
    })
    .join("");

  // Load and render leads
  await renderLeads();
}

async function renderLeads() {
  const leads = (await send({ action: "getLeads" })) || [];
  cachedLeads = leads;

  const filter = document.getElementById("lead-filter")?.value || "new";
  let filtered = leads;
  if (filter === "new") filtered = leads.filter((l) => l.status === "new");
  else if (filter === "responded") filtered = leads.filter((l) => l.status === "responded");
  else if (filter === "dismissed") filtered = leads.filter((l) => l.status === "dismissed");

  const el = document.getElementById("leads-list");
  if (filtered.length === 0) {
    el.innerHTML = `<div class="empty-state"><div class="empty-state__icon">🎯</div><div class="empty-state__text">${
      filter === "new"
        ? "No new leads — scan a Facebook group to find some!"
        : "No " + filter + " leads"
    }</div></div>`;
    return;
  }

  el.innerHTML = filtered
    .map(
      (l) => `
    <div class="lead-card lead-card--${l.status}">
      <div class="lead-card__header">
        <div class="lead-card__author">${escHtml(l.author)}</div>
        <div class="lead-card__meta">
          <span class="badge badge--${l.vehicleType === "trucks" ? "red" : l.vehicleType === "SUVs" ? "gold" : "green"}">${escHtml(l.vehicleType)}</span>
          <span style="color:var(--dim);font-size:10px;">${fmtDate(l.foundAt)}</span>
        </div>
      </div>
      <div class="lead-card__snippet">${escHtml(l.snippet)}</div>
      <div class="lead-card__keyword">Matched: <strong>${escHtml(l.matchedKeyword)}</strong> · ${escHtml(l.groupName)}</div>
      <div class="lead-card__actions">
        ${l.postUrl ? `<a href="${l.postUrl}" target="_blank" class="btn btn--sm btn--primary">Open Post ↗</a>` : `<a href="${l.groupUrl || "#"}" target="_blank" class="btn btn--sm btn--primary">Open Group ↗</a>`}
        <button class="btn btn--sm" onclick="showResponsePicker('${l.id}', '${escAttr(l.vehicleType)}')">💬 Respond</button>
        <button class="btn btn--sm" onclick="generateAIResponseUI('${l.id}')">🤖 AI</button>
        ${l.status === "new" ? `<button class="btn btn--sm btn--outline" onclick="markLeadStatus('${l.id}','responded')">✓ Responded</button>` : ""}
        ${l.status !== "dismissed" ? `<button class="btn btn--sm btn--danger" onclick="markLeadStatus('${l.id}','dismissed')">✕</button>` : ""}
      </div>
      <div class="lead-card__response-picker" id="picker-${l.id}" style="display:none;"></div>
    </div>`
    )
    .join("");
}

// Scan the active Facebook group tab
async function scanGroup() {
  const keywords = await send({ action: "getLeadKeywords" });
  const resultEl = document.getElementById("scan-result");
  resultEl.textContent = "Scanning...";

  chrome.tabs.query({ url: "*://*.facebook.com/groups/*" }, (tabs) => {
    if (tabs.length === 0) {
      toast("No Facebook group tab open. Open a group first!", "error");
      resultEl.textContent = "No Facebook group tab found.";
      return;
    }
    chrome.tabs.sendMessage(tabs[0].id, { action: "scanGroupForLeads", data: { keywords } }, (resp) => {
      if (chrome.runtime.lastError) {
        toast("Could not reach Facebook tab. Try refreshing the group page.", "error");
        resultEl.textContent = "Error: " + chrome.runtime.lastError.message;
        return;
      }
      if (resp && resp.leads && resp.leads.length > 0) {
        send({ action: "addLeads", data: resp.leads }).then((r) => {
          toast(`Found ${r.added} new lead${r.added > 1 ? "s" : ""}!`);
          resultEl.innerHTML = `<span style="color:var(--green)">✓ Found ${resp.leads.length} matching posts, ${r.added} new leads saved.</span>`;
          renderLeads();
          loadLeads(); // refresh KPIs
        });
      } else {
        toast("No matching posts found. Try scrolling down to load more posts.", "info");
        resultEl.textContent = "No matches found in visible posts. Scroll down in the group and try again.";
      }
    });
  });
}

async function startAutoScan() {
  const keywords = await send({ action: "getLeadKeywords" });

  chrome.tabs.query({ url: "*://*.facebook.com/groups/*" }, (tabs) => {
    if (tabs.length === 0) {
      toast("No Facebook group tab open!", "error");
      return;
    }
    chrome.tabs.sendMessage(tabs[0].id, { action: "startGroupScan", data: { keywords } }, () => {
      autoScanActive = true;
      document.getElementById("btn-auto-scan").style.display = "none";
      document.getElementById("btn-stop-scan").style.display = "";
      document.getElementById("scan-status").style.display = "";
      toast("Auto-scan started! Scanning every 30 seconds.");
    });
  });
}

function stopAutoScan() {
  chrome.tabs.query({ url: "*://*.facebook.com/groups/*" }, (tabs) => {
    if (tabs.length > 0) {
      chrome.tabs.sendMessage(tabs[0].id, { action: "stopGroupScan" });
    }
    autoScanActive = false;
    document.getElementById("btn-auto-scan").style.display = "";
    document.getElementById("btn-stop-scan").style.display = "none";
    document.getElementById("scan-status").style.display = "none";
    toast("Auto-scan stopped.");
  });
}

window.markLeadStatus = async (id, status) => {
  await send({ action: "updateLeadStatus", data: { id, status } });
  toast(status === "responded" ? "Marked as responded!" : "Dismissed");
  renderLeads();
  loadLeads();
};

window.showResponsePicker = async (leadId, vehicleType) => {
  const picker = document.getElementById("picker-" + leadId);
  if (!picker) return;
  if (picker.style.display !== "none") {
    picker.style.display = "none";
    return;
  }
  const [responses, settings] = await Promise.all([
    send({ action: "getLeadResponses" }),
    send({ action: "getSettings" })
  ]);
  picker.style.display = "block";
  picker.innerHTML = (responses || [])
    .map((r) => {
      const filled = fillContactPlaceholders(r.body, vehicleType || "vehicles", settings);
      return `
      <div class="response-option" onclick="copyResponseText(this, '${leadId}')">
        <div class="response-option__name">${r.emoji} ${r.name}</div>
        <div class="response-option__body">${escHtml(filled)}</div>
        <input type="hidden" value="${escAttr(filled)}">
      </div>`;
    })
    .join("");
};

window.copyResponseText = (el, leadId) => {
  const text = el.querySelector("input[type=hidden]").value;
  navigator.clipboard.writeText(text).then(() => {
    toast("Response copied! Paste it as a comment on the Facebook post.");
    send({ action: "updateLeadStatus", data: { id: leadId, status: "responded" } }).then(() => {
      renderLeads();
      loadLeads();
    });
  });
};

window.copyResponse = async (id) => {
  const [responses, settings] = await Promise.all([
    send({ action: "getLeadResponses" }),
    send({ action: "getSettings" })
  ]);
  const r = (responses || []).find((x) => x.id === id);
  if (r) {
    const filled = fillContactPlaceholders(r.body, "vehicles", settings);
    navigator.clipboard.writeText(filled).then(() => {
      toast("Response template copied!");
    });
  }
};

// Fill all contact + dealership placeholders in a response template
function fillContactPlaceholders(body, vehicleType, settings) {
  const s = settings || {};
  let text = body
    .replace(/{vehicle_type}/g, vehicleType || "vehicles")
    .replace(/{contact_name}/g, s.contactName || "")
    .replace(/{contact_phone}/g, s.contactPhone || s.phone || "435-673-1100")
    .replace(/{contact_title}/g, s.contactTitle || "")
    .replace(/{contact_email}/g, s.contactEmail || "")
    .replace(/{dealership}/g, s.dealershipName || "Newby Buick GMC")
    .replace(/{phone}/g, s.phone || "435-673-1100")
    .replace(/{address}/g, s.address || "")
    .replace(/{website}/g, s.websiteUrl || "newbybuick.com");

  // Build a contact signature line if contact info exists
  let sig = "";
  if (s.contactName) {
    sig += "\n\n— " + s.contactName;
    if (s.contactTitle) sig += ", " + s.contactTitle;
    if (s.contactPhone) sig += "\n📱 " + s.contactPhone;
    if (s.contactEmail) sig += "\n✉️ " + s.contactEmail;
  }
  text = text.replace(/{contact_signature}/g, sig);

  // Clean up empty placeholders that weren't filled
  text = text.replace(/\n*{[a-z_]+}\n*/g, "");
  return text.replace(/\n{3,}/g, "\n\n").trim();
}

async function saveKeywords() {
  const text = document.getElementById("keywords-editor").value;
  const keywords = text
    .split("\n")
    .map((k) => k.trim().toLowerCase())
    .filter((k) => k.length > 0);
  await send({ action: "saveLeadKeywords", data: keywords });
  toast(`Saved ${keywords.length} keywords!`);
}

async function resetKeywords() {
  if (!confirm("Reset keywords to defaults?")) return;
  await send({ action: "saveLeadKeywords", data: null });
  // Reload from defaults
  const kw = await send({ action: "getLeadKeywords" });
  document.getElementById("keywords-editor").value = (kw || []).join("\n");
  toast("Keywords reset to defaults");
}

async function clearDismissed() {
  await send({ action: "clearDismissedLeads" });
  toast("Dismissed leads cleared");
  renderLeads();
  loadLeads();
}

function escHtml(s) {
  if (!s) return "";
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function escAttr(s) {
  if (!s) return "";
  return s.replace(/'/g, "&#39;").replace(/"/g, "&quot;").replace(/\\/g, "\\\\");
}

// ═══════════════════════════════════════
// CONTENT HUB
// ═══════════════════════════════════════
let currentContentPost = null;

// ── Auto-Generate: instant content with smart defaults ──

const SMART_DEFAULTS = {
  market_tip: [
    { tip_topic: "Trade-In Timing", tip_content: "Spring is one of the best times to trade in your vehicle — demand for trucks and SUVs goes up, which means your trade-in value does too. If you've been thinking about upgrading, now's the time." },
    { tip_topic: "Credit Score Tips", tip_content: "Before you start shopping for a new vehicle, check your credit score for free at annualcreditreport.com. Even a small bump in your score can save you hundreds on your monthly payment." },
    { tip_topic: "Pre-Approval Advantage", tip_content: "Getting pre-approved for financing BEFORE you visit the dealership puts you in the driver's seat. You'll know your budget, and you can focus on finding the right vehicle instead of worrying about numbers." },
    { tip_topic: "Tire Safety", tip_content: "With summer road trips coming up, check your tire tread depth with a penny — if you can see all of Lincoln's head, it's time for new tires. Your safety (and gas mileage) depends on it." },
    { tip_topic: "New vs Used", tip_content: "A certified pre-owned vehicle can save you thousands while still giving you warranty coverage and peace of mind. Don't overlook CPO options when shopping — they're often the smartest buy on the lot." },
    { tip_topic: "Test Drive Tips", tip_content: "When test driving, bring it on the highway AND through a parking lot. Highway tells you about comfort and noise. Parking lot tells you about turning radius and visibility. Both matter." },
    { tip_topic: "Maintenance Schedules", tip_content: "Following your vehicle's maintenance schedule isn't just about keeping it running — it protects your resale value. A well-documented service history can add thousands to your trade-in." },
    { tip_topic: "Fuel Economy", tip_content: "Keeping your tires properly inflated can improve your gas mileage by up to 3%. Check them monthly — it takes 2 minutes and saves you real money over time." }
  ],
  review_spotlight: [
    { reviewer_name: "Recent Customer", review_text: "Gunner made the whole process easy and stress-free. No pressure, just honest help finding the right vehicle for my family. Highly recommend!" },
    { reviewer_name: "Happy Truck Buyer", review_text: "Best car buying experience I've ever had. Gunner listened to what I needed and found me the perfect Sierra. Will definitely be back." },
    { reviewer_name: "Satisfied Customer", review_text: "From start to finish, Gunner was professional and genuinely helpful. He went above and beyond to make sure I was happy with my purchase." },
    { reviewer_name: "Local Family", review_text: "We drove from Cedar City to work with Gunner at Newby Buick GMC and it was worth every mile. Great selection, fair prices, and a salesperson who actually cares." }
  ]
};

async function autoGenerate(contentType) {
  // Disable the clicked button and show loading state
  const btnMap = {
    just_sold: "btn-gen-just-sold",
    market_tip: "btn-gen-market-tip",
    website_promo: "btn-gen-website",
    review_spotlight: "btn-gen-review",
    walkaround_script: "btn-gen-walkaround"
  };
  const btn = document.getElementById(btnMap[contentType]);
  if (btn) { btn.disabled = true; btn.textContent = "Generating..."; }

  let customData = {};
  let vehicleId = "";

  // Pick a random vehicle from inventory if available
  const inv = await send({ action: "getInventory" }) || [];
  if (inv.length > 0 && ["just_sold", "walkaround_script"].includes(contentType)) {
    const randomVehicle = inv[Math.floor(Math.random() * inv.length)];
    vehicleId = randomVehicle.id;
  }

  // Use smart defaults for types that need custom data
  if (contentType === "market_tip") {
    const tips = SMART_DEFAULTS.market_tip;
    const pick = tips[Math.floor(Math.random() * tips.length)];
    customData = { tip_topic: pick.tip_topic, tip_content: pick.tip_content };
  } else if (contentType === "review_spotlight") {
    const reviews = SMART_DEFAULTS.review_spotlight;
    const pick = reviews[Math.floor(Math.random() * reviews.length)];
    customData = { reviewer_name: pick.reviewer_name, review_text: pick.review_text };
  } else if (contentType === "just_sold" && inv.length > 0) {
    customData.customer_name = "";
  }

  const result = await send({ action: "generateContentPost", data: { contentType, vehicleId, customData } });

  // Restore button
  const emojiMap = {
    just_sold: "🎉 Just Sold",
    market_tip: "💡 Market Tip",
    website_promo: "🌐 Website Promo",
    review_spotlight: "⭐ Review Spotlight",
    walkaround_script: "🎥 Walkaround Script"
  };
  if (btn) { btn.disabled = false; btn.textContent = emojiMap[contentType] || contentType; }

  if (result?.error) {
    toast(result.error, "error");
    return;
  }

  currentContentPost = result;
  displayContentPost(result);
  hideContentForms();
}

async function loadContent() {
  const inv = await send({ action: "getInventory" });

  // Populate vehicle selects
  document.getElementById("form-vehicle-just-sold").innerHTML = '<option value="">— Select vehicle —</option>' +
    (inv || []).map(v => `<option value="${v.id}">${v.year} ${v.make} ${v.model}</option>`).join("");

  document.getElementById("form-vehicle-walkaround").innerHTML = '<option value="">— Select vehicle —</option>' +
    (inv || []).map(v => `<option value="${v.id}">${v.year} ${v.make} ${v.model}</option>`).join("");

  // Load saved groups
  loadContentGroupsUI();
  loadLeadGroupsUI();
}

function showContentForm(contentType) {
  hideContentForms();
  // Map contentType to actual HTML form IDs (they use different naming)
  const formIdMap = {
    "just_sold": "form-just-sold",
    "market_tip": "form-market-tip",
    "review_spotlight": "form-review",
    "walkaround_script": "form-walkaround",
    "website_promo": "form-website"
  };
  const formId = formIdMap[contentType] || `form-${contentType}`;
  const formEl = document.getElementById(formId);
  const formsContainer = document.getElementById("content-forms");
  console.log("[Content Hub] showContentForm:", contentType, "->", formId, "found:", !!formEl, "container:", !!formsContainer);
  if (formsContainer) {
    formsContainer.style.display = "block";
    if (formEl) {
      formEl.style.display = "block";
    }
  }
  // For website_promo, auto-submit since no extra input needed
  if (contentType === "website_promo" && formEl) {
    // Form is visible with just a Generate button, user clicks it
  }
}

function hideContentForms() {
  const formsContainer = document.getElementById("content-forms");
  if (formsContainer) {
    formsContainer.style.display = "none";
    document.querySelectorAll(".content-form").forEach(f => f.style.display = "none");
  }
}

async function submitContent(contentType) {
  let customData = {};
  let vehicleId = "";

  if (contentType === "just_sold") {
    vehicleId = document.getElementById("form-vehicle-just-sold")?.value || "";
    customData.customer_name = document.getElementById("form-customer-name")?.value || "";
  } else if (contentType === "market_tip") {
    customData.tip_topic = document.getElementById("form-tip-topic")?.value || "";
    customData.tip_content = document.getElementById("form-tip-content")?.value || "";
  } else if (contentType === "review_spotlight") {
    customData.reviewer_name = document.getElementById("form-reviewer-name")?.value || "";
    customData.review_text = document.getElementById("form-review-text")?.value || "";
  } else if (contentType === "walkaround_script") {
    vehicleId = document.getElementById("form-vehicle-walkaround")?.value || "";
  }

  const result = await send({ action: "generateContentPost", data: { contentType, vehicleId, customData } });

  if (result.error) {
    toast(result.error, "error");
    return;
  }

  currentContentPost = result;
  displayContentPost(result);
  hideContentForms();
}

function displayContentPost(result) {
  document.getElementById("content-preview").textContent = result.body;
  document.getElementById("btn-content-copy").disabled = false;
  document.getElementById("btn-content-paste-fb").disabled = false;
  toast(`Generated ${result.templateName}!`);
}

function copyContentPost() {
  if (!currentContentPost) return;
  navigator.clipboard.writeText(currentContentPost.body).then(() => toast("Copied to clipboard!"));
}

function pasteContentFB() {
  if (!currentContentPost) return;
  chrome.tabs.query({ url: "*://*.facebook.com/*" }, (tabs) => {
    if (tabs.length > 0) {
      chrome.tabs.sendMessage(tabs[0].id, { action: "pastePost", data: { body: currentContentPost.body } });
      toast("Pasted to Facebook tab!", "info");
    } else {
      toast("No Facebook tab open", "error");
    }
  });
}

async function saveContentGroups() {
  const urls = document.getElementById("group-urls")?.value || "";
  const groups = urls.split("\n").map(u => u.trim()).filter(u => u.length > 0);
  await chrome.storage.local.set({ contentGroups: groups });
  toast("Groups saved!");
  loadContentGroupsUI();
}

async function loadContentGroupsUI() {
  const groups = (await chrome.storage.local.get("contentGroups")).contentGroups || [];
  const textarea = document.getElementById("group-urls");
  if (textarea) textarea.value = groups.join("\n");

  const linksEl = document.getElementById("group-links");
  if (linksEl) {
    linksEl.innerHTML = groups.map((url, i) =>
      `<a href="${url}" target="_blank" class="btn btn--sm btn--outline">Group ${i+1} ↗</a>`
    ).join("");
  }
}

async function saveLeadGroups() {
  const urls = document.getElementById("lead-group-urls")?.value || "";
  const groups = urls.split("\n").map(u => u.trim()).filter(u => u.length > 0);
  await chrome.storage.local.set({ leadGroupUrls: groups });
  toast("Groups saved!");
  loadLeadGroupsUI();
}

async function loadLeadGroupsUI() {
  const groups = (await chrome.storage.local.get("leadGroupUrls")).leadGroupUrls || [];
  const textarea = document.getElementById("lead-group-urls");
  if (textarea) textarea.value = groups.join("\n");

  const linksEl = document.getElementById("lead-group-links");
  if (linksEl) {
    linksEl.innerHTML = groups.map((url, i) =>
      `<a href="${url}" target="_blank" class="btn btn--sm btn--outline">Open Group ↗</a>`
    ).join("");
  }
}

// ── AI Lead Response Generation ──
window.generateAIResponseUI = async (leadId) => {
  const leads = await send({ action: "getLeads" });
  const lead = leads?.find(l => l.id === leadId);
  if (!lead) {
    toast("Lead not found", "error");
    return;
  }

  const btn = event.target;
  btn.disabled = true;
  btn.textContent = "⏳ Generating...";

  const result = await send({ action: "generateAILeadResponse", data: { lead } });

  btn.disabled = false;
  btn.textContent = "🤖 AI Response";

  if (result.error) {
    toast(result.error, "error");
    return;
  }

  // Show the response in a modal-like experience
  const picker = document.getElementById("picker-" + leadId);
  if (!picker) return;

  picker.style.display = "block";
  picker.innerHTML = `
    <div class="response-option" style="background:var(--input);padding:12px;border-radius:8px;margin-bottom:10px;">
      <div class="response-option__name">🤖 AI Generated Response</div>
      <div class="response-option__body">${escHtml(result.response)}</div>
      <div style="margin-top:10px;display:flex;gap:8px;">
        <button class="btn btn--sm btn--primary" onclick="copyAIResponse('${leadId}', '${escAttr(result.response)}')">Copy</button>
        <button class="btn btn--sm btn--outline" onclick="dismissAIResponse('${leadId}')">Dismiss</button>
      </div>
      <input type="hidden" value="${escAttr(result.response)}">
    </div>`;
};

window.copyAIResponse = (leadId, text) => {
  navigator.clipboard.writeText(text).then(() => {
    toast("Response copied! Paste it as a comment on the Facebook post.");
    send({ action: "updateLeadStatus", data: { id: leadId, status: "responded" } }).then(() => {
      renderLeads();
      loadLeads();
    });
  });
};

window.dismissAIResponse = (leadId) => {
  const picker = document.getElementById("picker-" + leadId);
  if (picker) picker.style.display = "none";
};

// ═══════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════
function kpi(icon, color, value, label) {
  return `<div class="kpi-card">
    <div class="kpi-card__icon kpi-card__icon--${color}">${icon}</div>
    <div>
      <div class="kpi-card__value">${value}</div>
      <div class="kpi-card__label">${label}</div>
    </div>
  </div>`;
}

function itemRow(icon, title, meta) {
  return `<div class="item-row">
    <div class="item-row__thumb">${icon}</div>
    <div class="item-row__info">
      <div class="item-row__title">${title}</div>
      <div class="item-row__meta">${meta}</div>
    </div>
  </div>`;
}
