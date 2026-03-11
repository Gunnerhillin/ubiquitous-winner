// ═══════════════════════════════════════════════════════════════
// Newby Buick GMC — Facebook Content Script v3.0
// Handles: paste-to-composer, group lead scanning, marketplace
// Fixed: Updated selectors for Facebook's 2025/2026 DOM structure
// ═══════════════════════════════════════════════════════════════
(function () {
  "use strict";

  console.log("[GMC] Facebook content script v3.0 loaded:", location.href);

  var scanInterval = null;
  var scannedPostIds = {};

  chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
    try {
      if (!msg || !msg.action) { sendResponse({ error: "no action" }); return true; }

      switch (msg.action) {
        case "pastePost":
          handlePaste(msg, sendResponse);
          break;
        case "getPageInfo":
          sendResponse({ url: location.href, isFacebook: true, isGroup: isGroupPage(), groupName: getGroupName() });
          break;
        case "scanGroupForLeads":
          handleScan(msg, sendResponse);
          break;
        case "startGroupScan":
          handleStartAutoScan(msg, sendResponse);
          break;
        case "stopGroupScan":
          handleStopAutoScan(sendResponse);
          break;
        case "fillMarketplaceListing":
          handleFillMarketplaceListing(msg, sendResponse);
          break;
        default:
          sendResponse({ error: "unknown action" });
      }
    } catch (err) {
      console.error("[GMC] FB script error:", err);
      sendResponse({ error: err.message });
    }
    return true;
  });

  // ── Paste post into Facebook composer ──
  function handlePaste(msg, sendResponse) {
    var body = (msg.data && msg.data.body) || "";
    if (!body) { notify("No post content to paste.", "warning"); sendResponse({ success: false }); return; }

    // Try multiple composer selectors (Facebook changes these frequently)
    var composer = document.querySelector('[role="textbox"][contenteditable="true"]')
      || document.querySelector('[contenteditable="true"][data-lexical-editor]')
      || document.querySelector('[contenteditable="true"][data-lexical-editor="true"]')
      || document.querySelector('div[role="presentation"] [contenteditable="true"]')
      || document.querySelector('form [contenteditable="true"]')
      || document.querySelector('div[contenteditable="true"]');

    if (composer) {
      composer.focus();
      setTimeout(function () {
        document.execCommand("insertText", false, body);
        notify("Post pasted! Review and publish.");
        sendResponse({ success: true });
      }, 300);
    } else {
      notify("Click 'Create post' or open the post composer first, then try again.", "warning");
      sendResponse({ success: false, error: "No composer found" });
    }
  }

  // ── Single scan ──
  function handleScan(msg, sendResponse) {
    var keywords = (msg.data && msg.data.keywords) || [];
    console.log("[GMC] Scanning group for leads with", keywords.length, "keywords");
    var leads = scanCurrentPage(keywords);
    console.log("[GMC] Found", leads.length, "leads from scan");
    sendResponse({ success: true, leads: leads });
  }

  // ── Auto scan start ──
  function handleStartAutoScan(msg, sendResponse) {
    var keywords = (msg.data && msg.data.keywords) || [];
    stopAutoScanInternal();
    notify("Lead scanning started for this group.", "success");

    // Immediate first scan
    var initialLeads = scanCurrentPage(keywords);
    if (initialLeads.length > 0) {
      chrome.runtime.sendMessage({ action: "addLeads", data: initialLeads });
      notify(initialLeads.length + " lead" + (initialLeads.length > 1 ? "s" : "") + " found!", "success");
    }

    // Continue every 30s
    scanInterval = setInterval(function () {
      var leads = scanCurrentPage(keywords);
      if (leads.length > 0) {
        chrome.runtime.sendMessage({ action: "addLeads", data: leads }, function (resp) {
          if (resp && resp.added > 0) {
            notify(resp.added + " new lead" + (resp.added > 1 ? "s" : "") + " found!", "success");
          }
        });
      }
    }, 30000);

    sendResponse({ success: true });
  }

  // ── Auto scan stop ──
  function handleStopAutoScan(sendResponse) {
    stopAutoScanInternal();
    sendResponse({ success: true });
  }

  function stopAutoScanInternal() {
    if (scanInterval) {
      clearInterval(scanInterval);
      scanInterval = null;
      notify("Lead scanning stopped.", "info");
    }
  }

  // ── Is this a group page? ──
  function isGroupPage() {
    return location.pathname.startsWith("/groups/");
  }

  // ── Get group name ──
  function getGroupName() {
    if (!isGroupPage()) return "";
    // Try multiple selectors for group name — Facebook changes these
    var selectors = [
      'h1 a[href*="/groups/"]',
      'h1 span a',
      'h1 span',
      'h1',
      '[role="banner"] h1',
      'a[aria-label][href*="/groups/"]'
    ];
    for (var i = 0; i < selectors.length; i++) {
      var el = document.querySelector(selectors[i]);
      if (el && el.textContent.trim().length > 0 && el.textContent.trim().length < 200) {
        return el.textContent.trim();
      }
    }
    return document.title.replace(/ \| Facebook$/, "").replace(/ - Facebook$/, "").trim();
  }

  // ═══════════════════════════════════════════════════════════════
  // IMPROVED POST SCANNING — Multiple strategies for finding posts
  // ═══════════════════════════════════════════════════════════════

  function scanCurrentPage(keywords) {
    var leads = [];
    if (!keywords || keywords.length === 0) {
      console.log("[GMC] No keywords provided");
      return leads;
    }

    // Strategy 1: role="article" (classic Facebook)
    var posts = document.querySelectorAll('[role="article"]');
    console.log("[GMC] Strategy 1 (role=article): found", posts.length, "elements");

    // Strategy 2: data-pagelet feed units
    if (posts.length === 0) {
      posts = document.querySelectorAll('div[data-pagelet*="FeedUnit"], div[data-pagelet*="GroupFeed"]');
      console.log("[GMC] Strategy 2 (data-pagelet): found", posts.length, "elements");
    }

    // Strategy 3: Facebook's feed story containers — look for divs with specific structure
    if (posts.length === 0) {
      posts = document.querySelectorAll('[data-ad-preview], [data-testid*="post"], [data-testid*="story"]');
      console.log("[GMC] Strategy 3 (data-testid): found", posts.length, "elements");
    }

    // Strategy 4: Walk the feed container — find the main scrollable feed area
    if (posts.length === 0) {
      var feedContainer = document.querySelector('[role="feed"]')
        || document.querySelector('[role="main"] [data-pagelet="GroupFeed"]')
        || document.querySelector('[role="main"]');

      if (feedContainer) {
        // Get direct children or one level deep that look like post containers
        // Facebook wraps each post in a div with specific attributes
        var candidates = feedContainer.querySelectorAll(':scope > div > div > div');
        console.log("[GMC] Strategy 4 (feed walk): found", candidates.length, "candidate divs");

        // Filter to only divs that contain enough text to be a post
        var postLike = [];
        for (var c = 0; c < candidates.length; c++) {
          var txt = candidates[c].innerText || "";
          // A real post typically has between 30 and 8000 chars
          if (txt.length >= 30 && txt.length <= 8000) {
            // Check it has some kind of interactive element (like, comment, share)
            var hasInteraction = candidates[c].querySelector('[aria-label*="Like"], [aria-label*="like"], [aria-label*="Comment"], [aria-label*="comment"], [aria-label*="Share"], [aria-label*="share"]');
            if (hasInteraction) {
              postLike.push(candidates[c]);
            }
          }
        }
        if (postLike.length > 0) {
          posts = postLike;
          console.log("[GMC] Strategy 4 filtered: found", posts.length, "post-like elements");
        }
      }
    }

    // Strategy 5: Broadest approach — find all elements that contain engagement buttons
    if (posts.length === 0) {
      var likeButtons = document.querySelectorAll('[aria-label*="Like"], [aria-label*="like"]');
      console.log("[GMC] Strategy 5 (like buttons): found", likeButtons.length, "like buttons");
      var seenParents = new Set();
      var fromButtons = [];
      for (var lb = 0; lb < likeButtons.length; lb++) {
        // Walk up to find the post container (usually 4-8 levels up)
        var parent = likeButtons[lb];
        for (var up = 0; up < 10; up++) {
          if (!parent.parentElement) break;
          parent = parent.parentElement;
          var parentText = parent.innerText || "";
          if (parentText.length >= 50 && parentText.length <= 10000) {
            var parentKey = parentText.substring(0, 50);
            if (!seenParents.has(parentKey)) {
              seenParents.add(parentKey);
              fromButtons.push(parent);
            }
            break;
          }
        }
      }
      if (fromButtons.length > 0) {
        posts = fromButtons;
        console.log("[GMC] Strategy 5 filtered: found", posts.length, "post containers");
      }
    }

    console.log("[GMC] Total posts to scan:", posts.length);

    var kwLower = keywords.map(function (k) { return k.toLowerCase().trim(); }).filter(function (k) { return k.length > 0; });

    for (var i = 0; i < posts.length; i++) {
      var post = posts[i];
      var text = "";
      try {
        text = post.innerText || post.textContent || "";
      } catch (e) {
        continue;
      }
      var textLower = text.toLowerCase();

      // Skip very short text (probably UI chrome) or absurdly long (probably grabbed too much)
      if (text.length < 15 || text.length > 10000) continue;

      // Skip posts that are likely ads or suggested
      if (textLower.indexOf("sponsored") !== -1 && textLower.indexOf("sponsored") < 100) continue;
      if (textLower.indexOf("suggested for you") !== -1) continue;

      // Check for keyword matches
      var matchedKeyword = "";
      var matchedKeywords = [];
      for (var j = 0; j < kwLower.length; j++) {
        if (textLower.indexOf(kwLower[j]) !== -1) {
          if (!matchedKeyword) matchedKeyword = keywords[j];
          matchedKeywords.push(keywords[j]);
        }
      }
      if (!matchedKeyword) continue;

      // Extract post snippet — get the actual post text, not UI elements
      var snippet = extractPostText(post, text);

      // Extract author
      var author = extractAuthor(post);

      // Extract post URL
      var postUrl = extractPostUrl(post);

      // Generate unique ID for dedup
      var postId = generatePostId(author, snippet);
      if (scannedPostIds[postId]) continue;
      scannedPostIds[postId] = true;

      // Detect vehicle type
      var vehicleType = detectVehicleType(textLower);

      leads.push({
        author: author,
        snippet: snippet,
        matchedKeyword: matchedKeyword,
        matchedKeywords: matchedKeywords,
        vehicleType: vehicleType,
        postUrl: postUrl,
        groupName: getGroupName(),
        groupUrl: location.href.split("?")[0],
        pageTitle: document.title
      });
    }

    console.log("[GMC] Final leads found:", leads.length);
    return leads;
  }

  // ── Extract the actual post text (not UI elements like buttons) ──
  function extractPostText(postEl, fullText) {
    // Try to find the actual post content div
    var contentSelectors = [
      '[data-ad-preview="message"]',
      '[data-ad-comet-preview="message"]',
      'div[dir="auto"]',
      'div[data-testid="post_message"]',
      'span[dir="auto"]'
    ];

    for (var i = 0; i < contentSelectors.length; i++) {
      var contentEl = postEl.querySelector(contentSelectors[i]);
      if (contentEl) {
        var ct = contentEl.innerText || contentEl.textContent || "";
        if (ct.length >= 15 && ct.length <= 3000) {
          return ct.substring(0, 400).replace(/\s+/g, " ").trim();
        }
      }
    }

    // Fallback: use the first ~400 chars of the full text, skipping common UI prefixes
    var cleaned = fullText
      .replace(/^[\s\S]*?(All|Top)\s+comments?\s*/i, "") // Remove "All comments" header
      .replace(/Like\s*Comment\s*Share/gi, "")
      .replace(/\d+\s*(comments?|likes?|shares?)/gi, "")
      .substring(0, 400)
      .replace(/\s+/g, " ")
      .trim();

    return cleaned || fullText.substring(0, 300).replace(/\s+/g, " ").trim();
  }

  // ── Extract author name from a post ──
  function extractAuthor(postEl) {
    // Strategy 1: strong tag inside a link (classic)
    var selectors = [
      'a[role="link"] strong',
      'a[role="link"] span[dir="auto"]',
      'h2 a span',
      'h3 a span',
      'h2 a',
      'h3 a',
      'h2 span a',
      'a strong span',
      'strong a',
      'a[tabindex="0"] strong',
      // Facebook 2025/2026 patterns
      'span[class] > a[role="link"] > strong > span',
      'span > a[role="link"] > strong',
      'h3 strong span',
      'h2 strong span',
      '[data-testid="story-subtitle"] a'
    ];

    for (var i = 0; i < selectors.length; i++) {
      try {
        var el = postEl.querySelector(selectors[i]);
        if (el) {
          var name = el.textContent.trim();
          // Filter out non-name text (too short, too long, or looks like UI)
          if (name.length >= 2 && name.length <= 60 && !isUIText(name)) {
            return name;
          }
        }
      } catch (e) { continue; }
    }

    // Strategy 2: Look for the first link that's likely a profile link
    var allLinks = postEl.querySelectorAll('a[href]');
    for (var j = 0; j < Math.min(allLinks.length, 10); j++) {
      var href = allLinks[j].getAttribute("href") || "";
      var linkText = allLinks[j].textContent.trim();
      // Profile links typically go to /user/ or just a username path
      if ((href.indexOf("/user/") !== -1 || href.match(/^https:\/\/(www\.)?facebook\.com\/[a-zA-Z0-9.]+\/?$/)) &&
          linkText.length >= 2 && linkText.length <= 60 && !isUIText(linkText)) {
        return linkText;
      }
    }

    return "Unknown";
  }

  function isUIText(text) {
    var uiPhrases = ["like", "comment", "share", "reply", "see more", "see less", "write a comment",
                     "most relevant", "all comments", "newest first", "view more", "load more",
                     "suggested for you", "sponsored", "group", "admin", "moderator"];
    var lower = text.toLowerCase();
    for (var i = 0; i < uiPhrases.length; i++) {
      if (lower === uiPhrases[i]) return true;
    }
    return false;
  }

  // ── Extract post URL ──
  function extractPostUrl(postEl) {
    // Strategy 1: Direct post link
    var linkSelectors = [
      'a[href*="/groups/"][href*="/posts/"]',
      'a[href*="/groups/"][href*="/permalink/"]',
      'a[href*="permalink"]',
      'a[href*="/posts/"]',
      // Timestamp links often contain the post permalink
      'a[href*="__cft__"]',
      'a[aria-label*="ago"]',
      'a[aria-label*="hour"]',
      'a[aria-label*="minute"]',
      'a[aria-label*="yesterday"]',
      'abbr[data-utime]'
    ];

    for (var i = 0; i < linkSelectors.length; i++) {
      try {
        var el = postEl.querySelector(linkSelectors[i]);
        if (el) {
          if (el.tagName === "ABBR") {
            // abbr is inside a link
            var parent = el.closest("a");
            if (parent && parent.href) return parent.href;
          }
          if (el.href) return el.href;
        }
      } catch (e) { continue; }
    }

    // Strategy 2: Find any link with a timestamp-like aria-label
    var allLinks = postEl.querySelectorAll('a[href]');
    for (var j = 0; j < allLinks.length; j++) {
      var href = allLinks[j].getAttribute("href") || "";
      var ariaLabel = (allLinks[j].getAttribute("aria-label") || "").toLowerCase();
      // Timestamp links usually have aria-labels like "2 hours ago" or "March 5"
      if (href.indexOf("/groups/") !== -1 &&
          (ariaLabel.match(/ago|hour|minute|second|yesterday|today|january|february|march|april|may|june|july|august|september|october|november|december/))) {
        return allLinks[j].href;
      }
    }

    return "";
  }

  // ── Generate unique post ID for deduplication ──
  function generatePostId(author, snippet) {
    // Use author + first 80 chars of snippet for dedup
    var key = (author + "|" + snippet.substring(0, 80)).replace(/\s+/g, "_").toLowerCase();
    return key;
  }

  // ── Detect what type of vehicle they want ──
  function detectVehicleType(text) {
    // Specific models first
    if (text.indexOf("sierra") !== -1) return "Sierra";
    if (text.indexOf("canyon") !== -1) return "Canyon";
    if (text.indexOf("yukon") !== -1) return "Yukon";
    if (text.indexOf("acadia") !== -1) return "Acadia";
    if (text.indexOf("terrain") !== -1) return "Terrain";
    if (text.indexOf("denali") !== -1) return "Denali";
    if (text.indexOf("hummer") !== -1) return "HUMMER EV";
    if (text.indexOf("enclave") !== -1) return "Enclave";
    if (text.indexOf("envision") !== -1) return "Envision";
    if (text.indexOf("encore") !== -1) return "Encore GX";
    if (text.indexOf("envista") !== -1) return "Envista";
    // Other popular makes people search for
    if (text.indexOf("silverado") !== -1) return "trucks";
    if (text.indexOf("tahoe") !== -1) return "SUVs";
    if (text.indexOf("suburban") !== -1) return "SUVs";
    if (text.indexOf("4runner") !== -1 || text.indexOf("4 runner") !== -1) return "SUVs";
    if (text.indexOf("f-150") !== -1 || text.indexOf("f150") !== -1) return "trucks";
    if (text.indexOf("ram ") !== -1 || text.indexOf("ram 1500") !== -1) return "trucks";
    if (text.indexOf("tundra") !== -1) return "trucks";
    if (text.indexOf("tacoma") !== -1) return "trucks";
    // Generic types
    if (text.indexOf("pickup") !== -1 || text.indexOf("pick up") !== -1 || text.indexOf("pick-up") !== -1) return "trucks";
    if (text.indexOf("truck") !== -1) return "trucks";
    if (text.indexOf("suv") !== -1) return "SUVs";
    if (text.indexOf("minivan") !== -1 || text.indexOf("van") !== -1) return "vehicles";
    if (text.indexOf("sedan") !== -1) return "vehicles";
    if (text.indexOf("crossover") !== -1) return "SUVs";
    return "vehicles";
  }

  // ── Marketplace listing auto-fill ──
  function handleFillMarketplaceListing(msg, sendResponse) {
    if (!msg.data || !msg.data.vehicle) {
      notify("No vehicle data provided", "warning");
      sendResponse({ success: false });
      return;
    }

    var vehicle = msg.data.vehicle;
    var title = buildMarketplaceTitle(vehicle);
    var description = buildMarketplaceDescription(vehicle);

    // Try to find and fill title field
    var titleField = document.querySelector('input[aria-label*="Title"], input[placeholder*="Title"], label[aria-label*="Title"] input');
    if (titleField) {
      setNativeValue(titleField, title);
    }

    // Try to find and fill description field
    var descField = document.querySelector('[data-testid="description"]')
      || document.querySelector('textarea[placeholder*="Description"]')
      || document.querySelector('textarea[placeholder*="description"]')
      || document.querySelector('textarea[aria-label*="Description"]')
      || document.querySelector('label[aria-label*="Description"] textarea');
    if (descField) {
      setNativeValue(descField, description);
    }

    // Try to fill price
    if (vehicle.price || vehicle.salePrice) {
      var priceField = document.querySelector('input[aria-label*="Price"], input[placeholder*="Price"], label[aria-label*="Price"] input');
      if (priceField) {
        var priceVal = (vehicle.salePrice || vehicle.price || "").replace(/[^0-9]/g, "");
        setNativeValue(priceField, priceVal);
      }
    }

    notify("Marketplace listing pre-filled!", "success");
    sendResponse({ success: true });
  }

  // ── Set value on React-controlled inputs ──
  function setNativeValue(element, value) {
    // React overrides the value setter, so we need to use the native setter
    var nativeSetter = Object.getOwnPropertyDescriptor(
      element.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
      "value"
    ).set;
    if (nativeSetter) {
      nativeSetter.call(element, value);
    } else {
      element.value = value;
    }
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
    element.dispatchEvent(new Event("blur", { bubbles: true }));
  }

  function buildMarketplaceTitle(vehicle) {
    return ((vehicle.year || "") + " " + (vehicle.make || "GMC") + " " + (vehicle.model || "") +
           (vehicle.trim ? " " + vehicle.trim : "")).trim();
  }

  function buildMarketplaceDescription(vehicle) {
    var lines = [];
    lines.push(buildMarketplaceTitle(vehicle));
    if (vehicle.condition) lines.push("Condition: " + vehicle.condition);
    if (vehicle.mileage) lines.push("Mileage: " + vehicle.mileage + " miles");
    if (vehicle.bodyStyle) lines.push("Body Style: " + vehicle.bodyStyle);
    if (vehicle.transmission) lines.push("Transmission: " + vehicle.transmission);
    if (vehicle.engine) lines.push("Engine: " + vehicle.engine);
    if (vehicle.mpg) lines.push("Fuel Economy: " + vehicle.mpg);

    if (vehicle.highlights && vehicle.highlights.length > 0) {
      lines.push("\nKey Features:");
      vehicle.highlights.slice(0, 5).forEach(function(h) {
        lines.push("• " + h);
      });
    }

    lines.push("\nInterested? Contact Gunner at Newby Buick GMC");
    lines.push("Call/text: 435-633-0213");
    lines.push("Browse inventory: gunnerhillin.com");

    return lines.join("\n");
  }

  // ── Notification overlay ──
  function notify(text, type) {
    type = type || "success";
    var old = document.getElementById("gmc-autopilot-notification");
    if (old) old.remove();
    var el = document.createElement("div");
    el.id = "gmc-autopilot-notification";
    el.className = "gmc-notification gmc-notification--" + type;
    el.textContent = text;
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("gmc-notification--visible"); });
    setTimeout(function () {
      el.classList.remove("gmc-notification--visible");
      setTimeout(function () { el.remove(); }, 300);
    }, 4000);
  }
})();
