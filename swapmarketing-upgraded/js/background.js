// ═══════════════════════════════════════════════════════════════
// Newby Buick GMC — Facebook Marketing Autopilot (Background)
// v2.2.0 — With Lead Finder
// ═══════════════════════════════════════════════════════════════

const DEFAULT_LEAD_KEYWORDS = [
  "looking for a truck", "looking for truck", "need a truck", "want a truck", "buying a truck",
  "looking for a sierra", "looking for sierra", "need a sierra",
  "looking for a canyon", "looking for canyon",
  "looking for a yukon", "looking for yukon",
  "looking for an suv", "looking for suv", "need an suv", "need suv", "buying an suv",
  "looking for a car", "looking for car", "need a car", "buying a car",
  "looking for a vehicle", "need a vehicle", "buying a vehicle",
  "looking for a buick", "looking for buick",
  "looking for a gmc", "looking for gmc",
  "truck recommendation", "truck recommendations", "recommend a truck",
  "suv recommendation", "suv recommendations", "recommend an suv",
  "best truck", "best suv", "best dealership",
  "dealership recommendation", "dealership recommendations",
  "where to buy a truck", "where to buy a car",
  "looking for a used truck", "used truck", "used suv",
  "new truck", "new suv",
  "anyone selling a truck", "anyone selling truck",
  "looking for a denali", "looking for denali",
  "looking for a terrain", "looking for terrain",
  "looking for an acadia", "looking for acadia",
  "looking for an enclave", "looking for enclave",
  "looking for an envision", "looking for envision",
  "st george dealership", "st george truck", "st george car",
  "southern utah truck", "southern utah car", "southern utah dealership"
];

const DEFAULT_LEAD_RESPONSES = [
  {
    id: "friendly_intro",
    name: "Friendly Introduction",
    emoji: "👋",
    body: `Hi! I'm Gunner with Newby Buick GMC here in St. George — we have a great selection of {vehicle_type} right now. Happy to help you find the right fit. Feel free to DM me or give me a call. You can browse what we have at gunnerhillin.com{contact_signature}`
  },
  {
    id: "specific_match",
    name: "Specific Vehicle Match",
    emoji: "🎯",
    body: `Hey! Saw you're looking for a {vehicle_type} — we actually have some solid options at Newby Buick GMC in St. George. I'd love to help you find the right one. Check out gunnerhillin.com or DM me and I can send you some specifics!{contact_signature}`
  },
  {
    id: "value_offer",
    name: "Value Proposition",
    emoji: "💰",
    body: `If you're in the market for a {vehicle_type}, come check out Newby Buick GMC. We're Southern Utah's trusted GMC and Buick dealer — competitive pricing and we do trade-ins. Happy to chat about options! gunnerhillin.com | 435-633-0213{contact_signature}`
  },
  {
    id: "local_expert",
    name: "Local Expert",
    emoji: "📍",
    body: `Just wanted to throw our name in — Newby Buick GMC on Convention Center Drive in St. George. We've been helping folks in Southern Utah find the right vehicle for years. If you want to look at some {vehicle_type}, swing by or check out gunnerhillin.com. No pressure, just good people.{contact_signature}`
  },
  {
    id: "casual_recommendation",
    name: "Casual Recommendation",
    emoji: "💬",
    body: `I'd definitely recommend Newby Buick GMC in St. George. Great selection of {vehicle_type} and the team is really helpful. Visit gunnerhillin.com or call me directly.{contact_signature}`
  }
];

const DEFAULT_SETTINGS = {
  dealershipName: "Newby Buick GMC",
  websiteUrl: "https://www.newbybuick.com",
  inventoryUrl: "https://www.newbybuick.com/searchnew.aspx",
  facebookPageId: "",
  location: "St. George, UT",
  phone: "435-673-1100",
  address: "1629 S Convention Center Drive, St. George, UT 84790",
  contactName: "Gunner Hillin",
  contactTitle: "Client Advisor",
  contactPhone: "435-633-0213",
  contactEmail: "gunnerhillin@outlook.com",
  personalWebsite: "https://gunnerhillin.com",
  postTemplates: [
    {
      id: "luxury_arrival",
      name: "Luxury New Arrival",
      emoji: "✦",
      variants: [
        `The {year} {make} {model} just hit our showroom and it's a head-turner.\n\n{highlights}\n\n{price_line}\n\nCome see it in person at {dealership} in St. George — {address}. Give us a call at {phone} or browse the details at {link}\n\n{contact_signature}`,
        `We just got this {year} {make} {model} in and it speaks for itself.\n\n{highlights}\n\n{price_line}\n\nStop by {dealership} at {address} or check it out online at {link}. Questions? Call {phone}\n\n{contact_signature}`,
        `This {year} {make} {model} is something special. If you've been waiting for the right one, this might be it.\n\n{highlights}\n\n{price_line}\n\n{dealership} — {address}\n{phone} | {link}\n\n{contact_signature}`
      ]
    },
    {
      id: "professional_feature",
      name: "Professional Feature",
      emoji: "◆",
      variants: [
        `{year} {make} {model} — here's what makes this one stand out:\n\n{specs_line}\n\n{highlights}\n\nSouthern Utah's trusted {make} dealer. {price_line}\n\nSchedule a viewing at {dealership}: {phone}\nMore info: {link}\n\n{contact_signature}`,
        `Just wanted to spotlight this {year} {make} {model} we have on the lot.\n\n{specs_line}\n\n{highlights}\n\n{price_line}\n\nWe're at {address} in St. George. Call {phone} or visit {link}\n\n{contact_signature}`
      ]
    },
    {
      id: "weekend_exclusive",
      name: "Weekend Special",
      emoji: "◈",
      variants: [
        `Weekend plans? Come check out this {year} {make} {model} at {dealership}.\n\n{specs_line}\n\n{highlights}\n\nWe're offering great trade-in values right now. {price_line}\n\n{dealership} — {address}\n{phone} | {link}\n\n{contact_signature}`,
        `Swinging by St. George this weekend? Stop in and take a look at the {year} {make} {model}.\n\n{highlights}\n\n{price_line}\n\n{dealership}, {address}\nCall us: {phone}\n{link}\n\n{contact_signature}`
      ]
    },
    {
      id: "truck_power",
      name: "Truck Showcase",
      emoji: "◆",
      variants: [
        `This {year} {make} {model} is built for everything Southern Utah throws at you — trails near Zion, hauling through red rock country, or just looking great on the road.\n\n{specs_line}\n\n{highlights}\n\n{price_line}\n\nCome take it for a spin at {dealership}: {address}\n{phone} | {link}\n\n{contact_signature}`,
        `If you're in the market for a truck that works as hard as you do, take a look at this {year} {make} {model}.\n\n{specs_line}\n\n{highlights}\n\n{price_line}\n\n{dealership} — {address}\n{phone} | {link}\n\n{contact_signature}`
      ]
    },
    {
      id: "suv_family",
      name: "SUV & Family",
      emoji: "◈",
      variants: [
        `The {year} {make} {model} — perfect for family road trips to Zion, school runs, and everything in between.\n\n{highlights}\n\n{specs_line}\n\n{price_line}\n\nSee why Southern Utah families love {dealership}: {address}\n{phone} | {link}\n\n{contact_signature}`,
        `Looking for the right family ride? This {year} {make} {model} has the space, comfort, and tech to keep everyone happy.\n\n{highlights}\n\n{specs_line}\n\n{price_line}\n\n{dealership}, {address}\n{phone} | {link}\n\n{contact_signature}`
      ]
    },
    {
      id: "just_sold",
      name: "Just Sold Celebration",
      emoji: "🎉",
      variants: [
        `Another happy customer driving off the lot! Just helped someone find their perfect {year} {make} {model}. If you're looking for your next ride, let's talk.\n\nNewby Buick GMC · {address}\n{phone} | gunnerhillin.com\n\n{contact_signature}`,
        `Love seeing this — another set of keys handed over! This {year} {make} {model} found its new home today. Who's next?\n\nSchedule a test drive at gunnerhillin.com or call me at {contact_phone}\n\n{contact_signature}`
      ]
    },
    {
      id: "market_tip",
      name: "Market Tip / Expert Advice",
      emoji: "💡",
      variants: [
        `Quick tip from your car guy: {tip_content}\n\nGot questions about buying, trading in, or financing? I'm always happy to help — no sales pitch, just real answers.\n\ngunnerhillin.com | {contact_phone}\n\n{contact_signature}`,
        `Something a lot of people don't know about {tip_topic}: {tip_content}\n\nIf you want honest advice on your next vehicle purchase, reach out anytime.\n\n{contact_signature}`
      ]
    },
    {
      id: "website_promo",
      name: "Website / Personal Brand",
      emoji: "🌐",
      variants: [
        `I built a spot where you can browse GMC and Buick inventory, read real customer reviews, and schedule a test drive — all in one place.\n\nNo pressure. No gimmicks. Just your car guy making it easy.\n\ngunnerhillin.com\n\n{contact_signature}`,
        `Looking for a truck or SUV in Southern Utah? I made it easy — check out my site, browse what's on the lot, and schedule a test drive whenever works for you.\n\ngunnerhillin.com\nOr just text me: {contact_phone}\n\n{contact_signature}`
      ]
    },
    {
      id: "review_spotlight",
      name: "Review Spotlight",
      emoji: "⭐",
      variants: [
        `This kind of feedback is why I do what I do:\n\n\"{review_text}\"\n— {reviewer_name}\n\nIf you're in the market, I'd love to give you the same experience.\n\ngunnerhillin.com | {contact_phone}\n\n{contact_signature}`
      ]
    },
    {
      id: "walkaround_script",
      name: "Walkaround Script",
      emoji: "🎥",
      variants: [
        `🎥 WALKAROUND: {year} {make} {model}\n\nHey everyone — Gunner here at Newby Buick GMC in St. George. Let me walk you around this {year} {make} {model}.\n\n🔑 KEY HIGHLIGHTS:\n{highlights}\n\nThis one's sitting on the lot right now and ready for a test drive. Come see it in person or check it out at gunnerhillin.com\n\nDM me or call {contact_phone} — let's get you behind the wheel.\n\n{contact_signature}`,
        `Check out this {year} {make} {model} I'm walking around today at Newby Buick GMC.\n\n{highlights}\n\nWant to see it in person? We're at {address} in St. George. Or browse the details at gunnerhillin.com\n\n{contact_signature}`
      ]
    }
  ],
  scheduleSlots: [
    { day: "Monday", time: "10:00", enabled: true },
    { day: "Tuesday", time: "12:00", enabled: false },
    { day: "Wednesday", time: "11:00", enabled: true },
    { day: "Thursday", time: "14:00", enabled: false },
    { day: "Friday", time: "15:00", enabled: true },
    { day: "Saturday", time: "09:00", enabled: true },
    { day: "Sunday", time: "10:00", enabled: false }
  ],
  autoHashtags: true,
  includePhotos: true,
  includeLink: true
};

// ── Initialization ──

chrome.runtime.onInstalled.addListener(async () => {
  const e = await chrome.storage.local.get("settings");
  if (!e.settings) {
    await chrome.storage.local.set({ settings: DEFAULT_SETTINGS });
  } else {
    // Migrate: merge any new default templates into existing settings
    const existing = e.settings;
    const existingIds = (existing.postTemplates || []).map(t => t.id);
    const newTemplates = DEFAULT_SETTINGS.postTemplates.filter(t => !existingIds.includes(t.id));
    if (newTemplates.length > 0) {
      existing.postTemplates = [...(existing.postTemplates || []), ...newTemplates];
      // Also update contact info if not set
      if (!existing.contactName) existing.contactName = DEFAULT_SETTINGS.contactName;
      if (!existing.contactPhone) existing.contactPhone = DEFAULT_SETTINGS.contactPhone;
      if (!existing.contactEmail) existing.contactEmail = DEFAULT_SETTINGS.contactEmail;
      if (!existing.personalWebsite) existing.personalWebsite = DEFAULT_SETTINGS.personalWebsite;
      await chrome.storage.local.set({ settings: existing });
    }
  }

  const s = await chrome.storage.local.get(["inventory", "scheduledPosts", "postedHistory", "analytics", "scrapedVehicles", "leads", "leadGroups", "leadKeywords", "leadResponses"]);
  if (!s.inventory) await chrome.storage.local.set({ inventory: [] });
  if (!s.scheduledPosts) await chrome.storage.local.set({ scheduledPosts: [] });
  if (!s.postedHistory) await chrome.storage.local.set({ postedHistory: [] });
  if (!s.scrapedVehicles) await chrome.storage.local.set({ scrapedVehicles: [] });
  if (!s.leads) await chrome.storage.local.set({ leads: [] });
  if (!s.leadGroups) await chrome.storage.local.set({ leadGroups: [] });
  if (!s.leadKeywords) await chrome.storage.local.set({ leadKeywords: DEFAULT_LEAD_KEYWORDS });
  if (!s.leadResponses) await chrome.storage.local.set({ leadResponses: DEFAULT_LEAD_RESPONSES });
  if (!s.analytics) await chrome.storage.local.set({ analytics: { totalPosts: 0, totalEngagement: 0, weeklyPosts: [], topPosts: [] } });

  chrome.alarms.create("check-scheduled-posts", { periodInMinutes: 15 });
  chrome.alarms.create("refresh-analytics", { periodInMinutes: 60 });
});

// ── Alarms ──

chrome.alarms.onAlarm.addListener(async (a) => {
  if (a.name === "check-scheduled-posts") await processScheduledPosts();
  if (a.name === "refresh-analytics") await refreshAnalytics();
});

async function processScheduledPosts() {
  const { scheduledPosts } = await chrome.storage.local.get("scheduledPosts");
  if (!scheduledPosts) return;
  const now = new Date();
  let changed = false;
  for (const p of scheduledPosts) {
    if (new Date(p.scheduledTime) <= now && p.status === "scheduled") {
      p.status = "ready";
      changed = true;
      chrome.notifications.create(`post-${p.id}`, {
        type: "basic",
        iconUrl: "icons/icon128.png",
        title: "Newby GMC — Post Ready!",
        message: `Post for ${p.vehicleName} is ready to publish.`
      });
    }
  }
  if (changed) await chrome.storage.local.set({ scheduledPosts });
}

async function refreshAnalytics() {
  const { postedHistory } = await chrome.storage.local.get("postedHistory");
  if (!postedHistory?.length) return;
  const wa = new Date(Date.now() - 7 * 864e5);
  const wp = postedHistory.filter((p) => new Date(p.postedAt) >= wa);
  const te = postedHistory.reduce((s, p) => s + (p.likes || 0) + (p.comments || 0) + (p.shares || 0), 0);
  const tp = [...postedHistory]
    .sort((a, b) => ((b.likes || 0) + (b.comments || 0) + (b.shares || 0)) - ((a.likes || 0) + (a.comments || 0) + (a.shares || 0)))
    .slice(0, 5);
  await chrome.storage.local.set({
    analytics: { totalPosts: postedHistory.length, totalEngagement: te, weeklyPosts: wp.length, topPosts: tp, lastRefresh: new Date().toISOString() }
  });
}

// ── Message Router ──

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  handleMessage(msg, sender).then(sendResponse);
  return true;
});

async function handleMessage(msg, sender) {
  switch (msg.action) {
    // Settings
    case "getSettings":
      return (await chrome.storage.local.get("settings")).settings || DEFAULT_SETTINGS;
    case "saveSettings":
      await chrome.storage.local.set({ settings: msg.data });
      return { success: true };

    // Templates (derived from settings)
    case "getTemplates": {
      const { settings } = await chrome.storage.local.get("settings");
      const templates = {};
      for (const t of (settings || DEFAULT_SETTINGS).postTemplates) {
        templates[t.id] = t;
      }
      return templates;
    }

    // Inventory
    case "getInventory":
      return (await chrome.storage.local.get("inventory")).inventory || [];
    case "addInventoryItem":
    case "addManualVehicle": {
      const { inventory } = await chrome.storage.local.get("inventory");
      const inv = inventory || [];
      const n = { ...msg.data, id: `inv_${Date.now()}`, addedAt: new Date().toISOString() };
      inv.push(n);
      await chrome.storage.local.set({ inventory: inv });
      return { success: true, item: n };
    }
    case "addMultipleInventory": {
      const inv = (await chrome.storage.local.get("inventory")).inventory || [];
      const items = msg.data.vehicles.map((v, i) => ({ ...v, id: `inv_${Date.now()}_${i}`, addedAt: new Date().toISOString() }));
      inv.push(...items);
      await chrome.storage.local.set({ inventory: inv });
      return { success: true, added: items.length };
    }
    case "removeInventoryItem":
    case "removeVehicle": {
      const inv = (await chrome.storage.local.get("inventory")).inventory || [];
      await chrome.storage.local.set({ inventory: inv.filter((i) => i.id !== msg.data.id) });
      return { success: true };
    }
    case "clearInventory":
      await chrome.storage.local.set({ inventory: [] });
      return { success: true };

    // Post Generation
    case "generatePost":
      return generatePost(msg.data);
    case "generatePostForVehicle":
      return generatePostForVehicle(msg.data);

    // Scheduling
    case "schedulePost": {
      const sp = (await chrome.storage.local.get("scheduledPosts")).scheduledPosts || [];
      const n = { ...msg.data, id: `post_${Date.now()}`, status: "scheduled", createdAt: new Date().toISOString() };
      sp.push(n);
      await chrome.storage.local.set({ scheduledPosts: sp });
      return { success: true, post: n };
    }
    case "getScheduledPosts":
      return (await chrome.storage.local.get("scheduledPosts")).scheduledPosts || [];
    case "cancelPost": {
      const p = (await chrome.storage.local.get("scheduledPosts")).scheduledPosts || [];
      await chrome.storage.local.set({ scheduledPosts: p.filter((x) => x.id !== msg.data.id) });
      return { success: true };
    }
    case "markPosted": {
      const s = (await chrome.storage.local.get("scheduledPosts")).scheduledPosts || [];
      const h = (await chrome.storage.local.get("postedHistory")).postedHistory || [];
      const p = s.find((x) => x.id === msg.data.id);
      if (p) {
        p.status = "posted";
        p.postedAt = new Date().toISOString();
        h.push(p);
        await chrome.storage.local.set({
          scheduledPosts: s.filter((x) => x.id !== msg.data.id),
          postedHistory: h
        });
      }
      return { success: true };
    }

    // Analytics & History
    case "getAnalytics":
      return (await chrome.storage.local.get("analytics")).analytics || {};
    case "getHistory":
      return (await chrome.storage.local.get("postedHistory")).postedHistory || [];

    // Scraped vehicles (from content script)
    case "addScrapedVehicle": {
      const inv = (await chrome.storage.local.get("inventory")).inventory || [];
      const v = { ...msg.data, id: `inv_${Date.now()}`, addedAt: new Date().toISOString() };
      inv.push(v);
      await chrome.storage.local.set({ inventory: inv });
      return { success: true, item: v };
    }
    case "addScrapedVehicles": {
      const inv = (await chrome.storage.local.get("inventory")).inventory || [];
      const vehicles = (msg.data || []).map((v, i) => ({ ...v, id: `inv_${Date.now()}_${i}`, addedAt: new Date().toISOString() }));
      inv.push(...vehicles);
      await chrome.storage.local.set({ inventory: inv });
      return { success: true, added: vehicles.length };
    }
    case "saveScrapedVehicles":
      await chrome.storage.local.set({ scrapedVehicles: msg.data.vehicles });
      return { success: true };
    case "getScrapedVehicles":
      return (await chrome.storage.local.get("scrapedVehicles")).scrapedVehicles || [];

    // ── Lead Finder ──
    case "getLeadGroups":
      return (await chrome.storage.local.get("leadGroups")).leadGroups || [];
    case "saveLeadGroups":
      await chrome.storage.local.set({ leadGroups: msg.data });
      return { success: true };
    case "getLeadKeywords":
      return (await chrome.storage.local.get("leadKeywords")).leadKeywords || DEFAULT_LEAD_KEYWORDS;
    case "saveLeadKeywords":
      await chrome.storage.local.set({ leadKeywords: msg.data || DEFAULT_LEAD_KEYWORDS });
      return { success: true };
    case "getLeads":
      return (await chrome.storage.local.get("leads")).leads || [];
    case "addLead": {
      const leads = (await chrome.storage.local.get("leads")).leads || [];
      const lead = { ...msg.data, id: `lead_${Date.now()}`, foundAt: new Date().toISOString(), status: "new" };
      leads.unshift(lead);
      // Keep max 500 leads
      if (leads.length > 500) leads.length = 500;
      await chrome.storage.local.set({ leads });
      return { success: true, lead };
    }
    case "addLeads": {
      const leads = (await chrome.storage.local.get("leads")).leads || [];
      const newLeads = (msg.data || []).map((l, i) => ({
        ...l,
        id: `lead_${Date.now()}_${i}`,
        foundAt: new Date().toISOString(),
        status: "new"
      }));
      leads.unshift(...newLeads);
      if (leads.length > 500) leads.length = 500;
      await chrome.storage.local.set({ leads });
      // Notify
      if (newLeads.length > 0) {
        chrome.notifications.create(`leads-${Date.now()}`, {
          type: "basic",
          iconUrl: "icons/icon128.png",
          title: "Newby GMC — New Leads Found!",
          message: `${newLeads.length} potential lead${newLeads.length > 1 ? "s" : ""} found in Facebook groups.`
        });
      }
      return { success: true, added: newLeads.length };
    }
    case "updateLeadStatus": {
      const leads = (await chrome.storage.local.get("leads")).leads || [];
      const lead = leads.find(l => l.id === msg.data.id);
      if (lead) {
        lead.status = msg.data.status;
        if (msg.data.status === "responded") lead.respondedAt = new Date().toISOString();
        if (msg.data.status === "dismissed") lead.dismissedAt = new Date().toISOString();
        await chrome.storage.local.set({ leads });
      }
      return { success: true };
    }
    case "clearDismissedLeads": {
      const leads = (await chrome.storage.local.get("leads")).leads || [];
      await chrome.storage.local.set({ leads: leads.filter(l => l.status !== "dismissed") });
      return { success: true };
    }
    case "getLeadResponses":
      return (await chrome.storage.local.get("leadResponses")).leadResponses || DEFAULT_LEAD_RESPONSES;
    case "saveLeadResponses":
      await chrome.storage.local.set({ leadResponses: msg.data });
      return { success: true };
    case "getLeadStats": {
      const allLeads = (await chrome.storage.local.get("leads")).leads || [];
      const week = new Date(Date.now() - 7 * 864e5);
      return {
        total: allLeads.length,
        new: allLeads.filter(l => l.status === "new").length,
        responded: allLeads.filter(l => l.status === "responded").length,
        dismissed: allLeads.filter(l => l.status === "dismissed").length,
        thisWeek: allLeads.filter(l => new Date(l.foundAt) >= week).length
      };
    }

    // ── AI Generation ──
    case "generateAIPost":
      return generateAIPost(msg.data);
    case "generateContentPost":
      return generateContentPost(msg.data);
    case "generateAILeadResponse":
      return generateAILeadResponse(msg.data);
    case "testOpenAI":
      return testOpenAIConnection(msg.data);

    default:
      return { error: "Unknown action: " + msg.action };
  }
}

// ── AI Post Generation via OpenAI ──

async function generateAIPost(data) {
  const { settings } = await chrome.storage.local.get("settings");
  const s = settings || DEFAULT_SETTINGS;

  if (!s.openaiKey) return { error: "No OpenAI API key configured. Add it in Settings." };

  // Look up vehicle
  let vehicle = data;
  if (data.vehicleId) {
    const inv = (await chrome.storage.local.get("inventory")).inventory || [];
    vehicle = inv.find(v => v.id === data.vehicleId);
    if (!vehicle) return { error: "Vehicle not found in inventory" };
  }

  const tone = data.tone || "luxury";
  const toneDescriptions = {
    luxury: "Luxury, premium, and aspirational. Emphasize sophistication, elegance, and exclusivity.",
    professional: "Professional and feature-focused. Emphasize specs, capabilities, and engineering.",
    casual: "Casual, friendly, and conversational. Like a helpful friend recommending a vehicle.",
    urgency: "Urgency and excitement. Weekend deal energy, limited-time, act now.",
    family: "Family-friendly and lifestyle-focused. Safety, space, comfort, adventures together.",
    rugged: "Rugged, adventurous, and capable. Off-road trails, towing, outdoor lifestyle in Southern Utah."
  };

  // Build vehicle context
  const vehicleInfo = [
    `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
    vehicle.trim ? `Trim: ${vehicle.trim}` : "",
    vehicle.price ? `Price: ${vehicle.price}` : "",
    vehicle.msrp ? `MSRP: ${vehicle.msrp}` : "",
    vehicle.salePrice ? `Sale Price: ${vehicle.salePrice}` : "",
    vehicle.engine ? `Engine: ${vehicle.engine}` : "",
    vehicle.transmission ? `Transmission: ${vehicle.transmission}` : "",
    vehicle.mpg ? `Fuel Economy: ${vehicle.mpg}` : "",
    vehicle.exteriorColor ? `Exterior Color: ${vehicle.exteriorColor}` : "",
    vehicle.bodyStyle ? `Body Style: ${vehicle.bodyStyle}` : "",
    vehicle.highlights?.length ? `Key Features: ${vehicle.highlights.join(", ")}` : "",
    vehicle.condition ? `Condition: ${vehicle.condition}` : ""
  ].filter(Boolean).join("\n");

  // Build contact signature
  let contactSig = "";
  if (s.contactName) {
    contactSig = `\n\nSalesperson: ${s.contactName}`;
    if (s.contactTitle) contactSig += `, ${s.contactTitle}`;
    if (s.contactPhone) contactSig += `\nDirect: ${s.contactPhone}`;
    if (s.contactEmail) contactSig += `\nEmail: ${s.contactEmail}`;
  }

  const prompt = `Write a Facebook post for this vehicle at ${s.dealershipName} in ${s.location || "St. George, UT"}.

VEHICLE DETAILS:
${vehicleInfo}

DEALERSHIP INFO:
Name: ${s.dealershipName}
Address: ${s.address}
Phone: ${s.phone}
Website: ${s.websiteUrl}${contactSig}

TONE: ${toneDescriptions[tone] || toneDescriptions.luxury}

CRITICAL RULES — the post MUST be boostable on Facebook Ads:
- Write ONLY the post text, no intro or explanation
- Keep it 80-150 words — concise and punchy
- Write like a real person, NOT like a marketing template or bot
- NO heavy emoji spam — use at most 1-2 emojis in the entire post, and only if natural
- NO hashtag blocks — use at most 2 hashtags, woven naturally into the text or at the very end
- NO ALL CAPS lines or words (except the vehicle name if needed)
- NO bullet point lists of features — weave specs into natural sentences
- DO NOT use 📍📞🔗📱✉️ emoji labels — just write the info naturally
- Include the dealership name, city, phone number, and website URL naturally in the text
- If salesperson contact info is provided, include a casual personal sign-off (like "Ask for Jake — 435-555-1234")
- The post should feel like something a real salesperson would write on their personal Facebook, not a corporate ad
- Reference the local area (Southern Utah, St. George, Zion, red rock country) when it fits
- Make it unique — never start with "Introducing" or "Now available"
- DO NOT include [Photo] or image placeholders`;

  try {
    const model = s.openaiModel || "gpt-4o-mini";
    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${s.openaiKey}`
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: "system", content: "You are an expert automotive social media marketer for a Buick/GMC dealership in Southern Utah. You write compelling, unique Facebook posts that generate engagement and leads." },
          { role: "user", content: prompt }
        ],
        max_tokens: 500,
        temperature: 0.85
      })
    });

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      return { error: `OpenAI API error (${resp.status}): ${err.error?.message || "Unknown error"}` };
    }

    const result = await resp.json();
    const aiBody = result.choices?.[0]?.message?.content?.trim();
    if (!aiBody) return { error: "OpenAI returned an empty response" };

    // Build photos
    let photos = vehicle.photos || [];
    if ((!photos || photos.length === 0) && vehicle.photoUrl) photos = [vehicle.photoUrl];
    if ((!photos || photos.length === 0) && vehicle.vin) {
      const vin = vehicle.vin.toLowerCase();
      const base = "https://www.newbybuick.com/inventoryphotos/18776/" + vin;
      photos = [];
      for (let i = 1; i <= 10; i++) photos.push(base + "/ip/" + i + ".jpg");
      for (let i = 1; i <= 5; i++) photos.push(base + "/sp/" + i + ".jpg");
    }

    return {
      body: aiBody,
      templateName: "✨ AI Generated (" + tone + ")",
      vehicleName: `${vehicle.year || ""} ${vehicle.make || "GMC"} ${vehicle.model || ""}`.trim(),
      photos: photos,
      aiGenerated: true,
      model: model
    };
  } catch (err) {
    return { error: `Network error: ${err.message}. Check your API key and internet connection.` };
  }
}

async function testOpenAIConnection(data) {
  const { settings } = await chrome.storage.local.get("settings");
  const key = data?.key || settings?.openaiKey;
  if (!key) return { error: "No API key provided" };

  try {
    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${key}` },
      body: JSON.stringify({
        model: data?.model || settings?.openaiModel || "gpt-4o-mini",
        messages: [{ role: "user", content: "Say 'Connected!' in one word." }],
        max_tokens: 10
      })
    });
    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      return { success: false, error: `API error (${resp.status}): ${err.error?.message || "Unknown"}` };
    }
    const result = await resp.json();
    return { success: true, message: result.choices?.[0]?.message?.content?.trim() || "OK", model: data?.model || settings?.openaiModel || "gpt-4o-mini" };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

async function generatePost(data) {
  const { settings } = await chrome.storage.local.get("settings");
  const s = settings || DEFAULT_SETTINGS;

  // If vehicleId is provided, look up from inventory
  let vehicleData = data;
  if (data.vehicleId && data.inventory) {
    const vehicle = data.inventory.find((v) => v.id === data.vehicleId);
    if (!vehicle) return { error: "Vehicle not found in inventory" };
    vehicleData = vehicle;
  } else if (data.vehicleId) {
    const inv = (await chrome.storage.local.get("inventory")).inventory || [];
    const vehicle = inv.find((v) => v.id === data.vehicleId);
    if (!vehicle) return { error: "Vehicle not found in inventory" };
    vehicleData = vehicle;
  }

  const t = data.templateId
    ? s.postTemplates.find((x) => x.id === data.templateId)
    : autoSelectTemplate(vehicleData, s);
  const template = t || s.postTemplates[0];

  // Pick a random variant
  const variants = template.variants || [template.body || ""];
  const body = variants[Math.floor(Math.random() * variants.length)];

  // Build photos array — use existing photos, or generate from VIN
  let photos = vehicleData.photos || [];
  if ((!photos || photos.length === 0) && vehicleData.photoUrl) {
    photos = [vehicleData.photoUrl];
  }
  if ((!photos || photos.length === 0) && vehicleData.vin) {
    // Generate predictable photo URLs from VIN
    const vin = vehicleData.vin.toLowerCase();
    const base = "https://www.newbybuick.com/inventoryphotos/18776/" + vin;
    photos = [];
    for (let i = 1; i <= 10; i++) photos.push(base + "/ip/" + i + ".jpg");
    for (let i = 1; i <= 5; i++) photos.push(base + "/sp/" + i + ".jpg");
  }

  return {
    body: fillTemplate(body, vehicleData, s),
    templateName: `${template.emoji} ${template.name}`,
    vehicleName: `${vehicleData.year || ""} ${vehicleData.make || "GMC"} ${vehicleData.model || ""}`.trim(),
    photos: photos
  };
}

async function generatePostForVehicle(data) {
  return generatePost(data);
}

function autoSelectTemplate(data, settings) {
  const m = (data.model || "").toLowerCase();
  const b = (data.bodyStyle || "").toLowerCase();
  if (m.includes("sierra") || m.includes("canyon") || b.includes("truck") || b.includes("cab")) {
    return settings.postTemplates.find((t) => t.id === "truck_power");
  }
  if (m.includes("yukon") || m.includes("acadia") || m.includes("terrain") || m.includes("enclave") || m.includes("envision") || b.includes("suv")) {
    return settings.postTemplates.find((t) => t.id === "suv_family");
  }
  return settings.postTemplates.find((t) => t.id === "luxury_arrival");
}

function fillTemplate(body, data, settings) {
  const hl = (data.highlights || []).slice(0, 6);
  const hlStr = hl.length > 0 ? hl.map((h) => `✦ ${h}`).join("\n") : "";
  const sp = [];
  if (data.engine) sp.push(data.engine);
  if (data.transmission) sp.push(data.transmission);
  if (data.mpg) sp.push(data.mpg);
  if (data.exteriorColor) sp.push(data.exteriorColor);
  const specsLine = sp.join(" · ");

  let priceLine = "";
  if (data.salePrice && data.msrp && data.salePrice !== data.msrp) {
    priceLine = `MSRP ${data.msrp} → ${data.salePrice}`;
  } else if (data.price) {
    priceLine = `Starting at ${data.price}`;
  } else {
    priceLine = "Contact us for exclusive pricing";
  }

  const modelTag = (data.model || "").replace(/\s+/g, "").replace(/[^a-zA-Z0-9]/g, "");

  let r = body
    .replace(/{year}/g, data.year || "")
    .replace(/{make}/g, data.make || "GMC")
    .replace(/{model}/g, data.model || "")
    .replace(/{trim}/g, data.trim || "")
    .replace(/{model_tag}/g, modelTag)
    .replace(/{dealership}/g, settings.dealershipName)
    .replace(/{link}/g, data.detailUrl || data.listingUrl || data.link || settings.websiteUrl)
    .replace(/{price}/g, data.price || "Contact for pricing")
    .replace(/{price_line}/g, priceLine)
    .replace(/{highlights}/g, hlStr)
    .replace(/{specs_line}/g, specsLine)
    .replace(/{address}/g, settings.address || "")
    .replace(/{phone}/g, settings.phone || "")
    .replace(/{location}/g, settings.location || "")
    .replace(/{contact_name}/g, settings.contactName || "")
    .replace(/{contact_phone}/g, settings.contactPhone || settings.phone || "")
    .replace(/{contact_title}/g, settings.contactTitle || "")
    .replace(/{contact_email}/g, settings.contactEmail || "");

  // Build contact signature if contact info exists
  let sig = "";
  if (settings.contactName) {
    sig += "\n\n— " + settings.contactName;
    if (settings.contactTitle) sig += ", " + settings.contactTitle;
    if (settings.contactPhone) sig += "\n📱 " + settings.contactPhone;
    if (settings.contactEmail) sig += "\n✉️ " + settings.contactEmail;
  }
  r = r.replace(/{contact_signature}/g, sig);

  // Clean up any unfilled placeholders
  r = r.replace(/{[a-z_]+}/g, "");

  return r.replace(/\n{3,}/g, "\n\n").trim();
}

// ── Content Hub - Generate content by type (AI-powered) ──

async function generateContentPost(data) {
  const { settings } = await chrome.storage.local.get("settings");
  const s = settings || DEFAULT_SETTINGS;
  const { contentType, vehicleId, customData } = data;

  const validTypes = ["just_sold", "review_spotlight", "market_tip", "website_promo", "walkaround_script"];
  if (!validTypes.includes(contentType)) {
    return { error: `Unknown content type: ${contentType}` };
  }

  // Look up vehicle if provided
  let vehicle = null;
  if (vehicleId) {
    const inv = (await chrome.storage.local.get("inventory")).inventory || [];
    vehicle = inv.find(v => v.id === vehicleId);
  }

  // If OpenAI key is configured, use AI generation
  if (s.openaiKey) {
    return generateContentPostAI(contentType, vehicle, s, customData || {});
  }

  // Fallback to template-based generation
  return generateContentPostFromTemplate(contentType, vehicle, s, customData || {});
}

// ── AI-Powered Content Generation ──

async function generateContentPostAI(contentType, vehicle, settings, customData) {
  const dealerInfo = `Dealership: ${settings.dealershipName || "Newby Buick GMC"}
Location: ${settings.location || "St. George, UT"}
Address: ${settings.address || ""}
Phone: ${settings.phone || ""}
Website: ${settings.personalWebsite || settings.websiteUrl || "gunnerhillin.com"}
Salesperson: ${settings.contactName || "Gunner Hillin"}, ${settings.contactTitle || "Client Advisor"}
Direct Phone: ${settings.contactPhone || ""}
Email: ${settings.contactEmail || ""}`;

  const vehicleInfo = vehicle ? `
Vehicle: ${vehicle.year || ""} ${vehicle.make || ""} ${vehicle.model || ""} ${vehicle.trim || ""}
${vehicle.price ? "Price: " + vehicle.price : ""}
${vehicle.engine ? "Engine: " + vehicle.engine : ""}
${vehicle.exteriorColor ? "Color: " + vehicle.exteriorColor : ""}
${vehicle.highlights?.length ? "Features: " + vehicle.highlights.join(", ") : ""}`.trim() : "No specific vehicle — write generically about the dealership's selection.";

  const typePrompts = {
    just_sold: `Write a "Just Sold" celebration Facebook post. A customer just drove off the lot with their new vehicle. Make it feel like a genuine, exciting moment — congratulate the buyer, mention the vehicle if provided, and subtly invite others to come find theirs. Keep it warm and personal, not corporate.
${vehicle ? "Vehicle sold: " + vehicleInfo : "Write about a general recent sale — don't mention a specific model."}
${customData.customer_name ? "Customer first name: " + customData.customer_name : "Don't mention a customer name."}`,

    market_tip: `Write a helpful "car guy tip" Facebook post — the kind of useful advice that makes people trust you and think of you when they're ready to buy. Pick a RANDOM automotive topic from this variety: ${getRandomTipTopics()}. Be genuinely helpful, not salesy. End with a soft call-to-action.
${customData.tip_topic ? "Focus on this topic: " + customData.tip_topic : ""}
${customData.tip_content ? "Key point to make: " + customData.tip_content : ""}`,

    website_promo: `Write a Facebook post promoting my personal website (gunnerhillin.com). Make it sound natural — like I'm telling friends about a tool I built to make car shopping easier. Highlight that they can browse inventory, read real reviews, and schedule test drives. Don't make it sound like an ad — make it sound like a helpful resource.`,

    review_spotlight: `Write a Facebook post spotlighting a great customer review/experience. Make it feel authentic and grateful — like you're genuinely moved by the feedback. Use it as social proof to show others what the buying experience is like.
${customData.review_text ? 'The review says: "' + customData.review_text + '"' : "Make up a realistic, specific, positive review about the car buying experience."}
${customData.reviewer_name ? "From: " + customData.reviewer_name : "Don't attribute it to a specific name — say 'a recent customer' or similar."}`,

    walkaround_script: `Write a short video walkaround script for a Facebook video post. This is for a casual, phone-recorded walkaround video at the dealership. Include a brief intro ("Hey everyone, Gunner here..."), 3-4 talking points about the vehicle, and a close with call-to-action. Keep it conversational — like talking to a friend, not reading a teleprompter.
${vehicle ? vehicleInfo : "Write a generic walkaround intro that works for any truck or SUV on the lot."}`
  };

  const prompt = `${typePrompts[contentType]}

DEALERSHIP INFO:
${dealerInfo}

RULES:
- Write ONLY the post text, nothing else
- 60-120 words (keep it punchy)
- Sound like a real person, NOT a marketing bot
- Maximum 1-2 emojis, only where natural
- NO hashtag blocks (0-2 hashtags max, at the end if any)
- NO bullet point lists — use natural sentences
- NO ALL CAPS words
- Include your name, phone number, and website naturally
- Reference Southern Utah / St. George when it fits naturally
- Make it UNIQUE every time — never start with the same opening
- End with a personal sign-off like "— Gunner" or "Ask for Gunner"
- Do NOT include [Photo] or image placeholders`;

  try {
    const model = settings.openaiModel || "gpt-4o-mini";
    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${settings.openaiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content: "You are Gunner Hillin, a Client Advisor at Newby Buick GMC in St. George, Utah. You write authentic, engaging Facebook posts that sound like a real person — never corporate or robotic. You're known for being helpful, approachable, and knowledgeable about vehicles. You love Southern Utah and your community."
          },
          { role: "user", content: prompt }
        ],
        max_tokens: 400,
        temperature: 0.95
      })
    });

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      return { error: `OpenAI error: ${err.error?.message || resp.statusText}` };
    }

    const json = await resp.json();
    const body = json.choices?.[0]?.message?.content?.trim();
    if (!body) return { error: "AI returned empty response" };

    const emojiMap = {
      just_sold: "🎉", market_tip: "💡", website_promo: "🌐",
      review_spotlight: "⭐", walkaround_script: "🎥"
    };
    const nameMap = {
      just_sold: "Just Sold", market_tip: "Market Tip", website_promo: "Website Promo",
      review_spotlight: "Review Spotlight", walkaround_script: "Walkaround Script"
    };

    return {
      body,
      templateName: `${emojiMap[contentType]} ${nameMap[contentType]} (AI)`,
      vehicleName: vehicle ? `${vehicle.year || ""} ${vehicle.make || ""} ${vehicle.model || ""}`.trim() : nameMap[contentType],
      photos: vehicle?.photos || [],
      contentType
    };

  } catch (err) {
    return { error: `AI generation failed: ${err.message}` };
  }
}

function getRandomTipTopics() {
  const allTopics = [
    "best time to trade in", "how to boost your credit score before buying",
    "new vs certified pre-owned pros and cons", "what to look for on a test drive",
    "tire maintenance and safety", "how to get the best financing rate",
    "why maintenance history matters for resale", "winter driving tips for Utah",
    "towing capacity basics for first-time truck buyers", "how to choose between an SUV and a truck",
    "fuel economy tips that actually work", "what GAP insurance is and who needs it",
    "how trade-in values are calculated", "best time of year to buy a new vehicle",
    "why you should get pre-approved before shopping", "extended warranty: worth it or not?",
    "how to read a window sticker", "what APR really means for your monthly payment",
    "road trip prep checklist", "when to replace your brakes"
  ];
  // Return 5 random topics for variety
  const shuffled = allTopics.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 5).join(", ");
}

function generateContentPostFromTemplate(contentType, vehicle, settings, customData) {
  const template = settings.postTemplates?.find(t => t.id === contentType);
  if (!template) return { error: `Template not found for ${contentType}` };

  const variants = template.variants || [];
  if (variants.length === 0) return { error: "No variants for this template" };

  const body = variants[Math.floor(Math.random() * variants.length)];

  let filled = body
    .replace(/{year}/g, vehicle?.year || "")
    .replace(/{make}/g, vehicle?.make || "GMC")
    .replace(/{model}/g, vehicle?.model || "")
    .replace(/{trim}/g, vehicle?.trim || "")
    .replace(/{dealership}/g, settings.dealershipName || "Newby Buick GMC")
    .replace(/{phone}/g, settings.phone || "")
    .replace(/{address}/g, settings.address || "")
    .replace(/{link}/g, vehicle?.detailUrl || vehicle?.listingUrl || settings.websiteUrl || "")
    .replace(/{contact_phone}/g, settings.contactPhone || settings.phone || "")
    .replace(/{contact_name}/g, settings.contactName || "")
    .replace(/{contact_title}/g, settings.contactTitle || "")
    .replace(/{contact_email}/g, settings.contactEmail || "")
    .replace(/{contact_signature}/g, buildContactSignature(settings));

  // Fill custom data placeholders
  if (customData) {
    Object.keys(customData).forEach(key => {
      filled = filled.replace(new RegExp(`{${key}}`, 'g'), customData[key]);
    });
  }

  // Clean up remaining placeholders
  filled = filled.replace(/{[a-z_]+}/g, "").replace(/\n{3,}/g, "\n\n").trim();

  const photos = vehicle?.photos || [];
  if (!vehicle?.photos && vehicle?.vin) {
    const vin = vehicle.vin.toLowerCase();
    const base = "https://www.newbybuick.com/inventoryphotos/18776/" + vin;
    for (let i = 1; i <= 10; i++) photos.push(base + "/ip/" + i + ".jpg");
    for (let i = 1; i <= 5; i++) photos.push(base + "/sp/" + i + ".jpg");
  }

  return {
    body: filled,
    templateName: `${template.emoji} ${template.name}`,
    vehicleName: vehicle ? `${vehicle.year || ""} ${vehicle.make || ""} ${vehicle.model || ""}`.trim() : template.name,
    photos: photos,
    contentType: contentType
  };
}

function buildContactSignature(settings) {
  if (!settings.contactName) return "";
  let sig = "\n\n— " + settings.contactName;
  if (settings.contactTitle) sig += ", " + settings.contactTitle;
  if (settings.contactPhone) sig += "\n📱 " + settings.contactPhone;
  if (settings.contactEmail) sig += "\n✉️ " + settings.contactEmail;
  return sig;
}

// ── AI Lead Response Generation ──

async function generateAILeadResponse(data) {
  const { settings } = await chrome.storage.local.get("settings");
  const s = settings || DEFAULT_SETTINGS;

  if (!s.openaiKey) return { error: "No OpenAI API key configured" };
  if (!data.lead) return { error: "No lead data provided" };

  const lead = data.lead;
  const snippet = lead.snippet || "";
  const vehicleType = lead.vehicleType || "vehicle";

  const prompt = `Write a brief, personalized Facebook response to someone who is looking for a ${vehicleType}. This is their original post/comment:

"${snippet}"

The response should:
- Be casual and helpful, not salesy
- Mention Gunner by name
- Reference what they're looking for
- Include the website: gunnerhillin.com
- Keep it under 80 words
- End with a call-to-action (call, text, or DM)
- Feel genuine, like a real salesperson

Write ONLY the response text, no intro or explanation.`;

  try {
    const model = s.openaiModel || "gpt-4o-mini";
    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${s.openaiKey}`
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: "system", content: "You are Gunner, a friendly and helpful car salesman at Newby Buick GMC in Southern Utah. You respond to leads naturally and conversationally." },
          { role: "user", content: prompt }
        ],
        max_tokens: 150,
        temperature: 0.8
      })
    });

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      return { error: `OpenAI API error (${resp.status}): ${err.error?.message || "Unknown"}` };
    }

    const result = await resp.json();
    const responseText = result.choices?.[0]?.message?.content?.trim();
    if (!responseText) return { error: "OpenAI returned empty response" };

    return {
      response: responseText,
      leadId: lead.id,
      success: true
    };
  } catch (err) {
    return { error: `Network error: ${err.message}` };
  }
}
