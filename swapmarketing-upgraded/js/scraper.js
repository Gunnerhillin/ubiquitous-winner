// ═══════════════════════════════════════════════════════════════
// Newby Buick GMC — Inventory Scraper v5
// Uses predictable photo URL pattern: /inventoryphotos/18776/{vin}/ip/{n}.jpg
// ═══════════════════════════════════════════════════════════════
(function () {
  "use strict";

  var DEALER_ID = "18776";
  var PHOTO_BASE = "/inventoryphotos/" + DEALER_ID + "/";
  var MAX_IP = 25;
  var MAX_SP = 15;

  console.log("[GMC] v5 scraper loaded:", location.pathname);

  if (location.pathname.includes("search") || location.pathname.match(/\/(new|used)-/)) {
    injectScrapeButton();
  }

  chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
    if (msg.action === "getPageContext") {
      sendResponse({ url: location.href, isListPage: location.pathname.includes("search") });
    }
    return true;
  });

  // ── Generate photo URLs from VIN ──
  function buildThumbUrl(vin) {
    if (!vin) return "";
    return location.origin + PHOTO_BASE + vin.toLowerCase() + "/ip/1.jpg";
  }

  // ── Probe which photos actually exist via Image load ──
  function probePhotos(vin, callback) {
    if (!vin) { callback([]); return; }
    var v = vin.toLowerCase();
    var validPhotos = [];
    var ipDone = false, spDone = false;

    function trySequential(type, n, maxN) {
      var url = location.origin + PHOTO_BASE + v + "/" + type + "/" + n + ".jpg";
      var img = new Image();
      img.onload = function () {
        if (img.naturalWidth > 1 && img.naturalHeight > 1) {
          validPhotos.push({ url: url, type: type, n: n });
        }
        if (n < maxN) {
          trySequential(type, n + 1, maxN);
        } else {
          markDone(type);
        }
      };
      img.onerror = function () {
        markDone(type);
      };
      img.src = url;
    }

    function markDone(type) {
      if (type === "ip") ipDone = true;
      if (type === "sp") spDone = true;
      if (ipDone && spDone) {
        validPhotos.sort(function (a, b) {
          if (a.type !== b.type) return a.type === "ip" ? -1 : 1;
          return a.n - b.n;
        });
        callback(validPhotos.map(function (p) { return p.url; }));
      }
    }

    trySequential("ip", 1, MAX_IP);
    trySequential("sp", 1, MAX_SP);
  }

  // ── Inject scrape FAB ──
  function injectScrapeButton() {
    var btn = document.createElement("div");
    btn.id = "gmc-scrape-fab";
    btn.innerHTML = '<div class="gmc-fab"><span class="gmc-fab__icon">N</span><span class="gmc-fab__label">Scrape for FB</span></div>';
    document.body.appendChild(btn);

    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      console.log("[GMC] v5 Scrape clicked");

      var fab = btn.querySelector(".gmc-fab");
      fab.classList.add("gmc-fab--loading");
      fab.querySelector(".gmc-fab__label").textContent = "Scraping...";

      try {
        var isDetail = !!location.pathname.match(/\/(new|used)-.*-[A-HJ-NPR-Z0-9]{17}$/i);

        if (isDetail) {
          doScrapeDetail(function (result) {
            fab.classList.remove("gmc-fab--loading");
            fab.querySelector(".gmc-fab__label").textContent = "Scrape for FB";
            if (result && result.year) {
              chrome.runtime.sendMessage({ action: "addScrapedVehicle", data: result }, function (resp) {
                console.log("[GMC] bg response:", JSON.stringify(resp));
              });
              showOverlay("Scraped: " + result.year + " " + result.make + " " + result.model + " (" + result.photos.length + " photos)");
            } else {
              showOverlay("Could not parse vehicle from this page.", "warning");
            }
          });
        } else {
          var data = doScrapeList();
          fab.classList.remove("gmc-fab--loading");
          fab.querySelector(".gmc-fab__label").textContent = "Scrape for FB";
          if (data.length > 0) {
            chrome.runtime.sendMessage({ action: "addScrapedVehicles", data: data }, function (resp) {
              console.log("[GMC] bg response:", JSON.stringify(resp));
            });
            showOverlay("Found " + data.length + " vehicles!");
          } else {
            showOverlay("No vehicles found. Scroll down to load more.", "warning");
          }
        }
      } catch (err) {
        console.error("[GMC] ERROR:", err.message, err.stack);
        fab.classList.remove("gmc-fab--loading");
        fab.querySelector(".gmc-fab__label").textContent = "Scrape for FB";
        showOverlay("Error: " + err.message, "error");
      }
    });
  }

  // ── List page scraper ──
  function doScrapeList() {
    var vehicles = [];
    var seenVins = {};
    var links = document.querySelectorAll('a[href*="/new-"], a[href*="/used-"]');
    console.log("[GMC] Found", links.length, "candidate links");

    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      var href = link.getAttribute("href");
      var parsed = parseUrl(href);
      if (!parsed || !parsed.vin || seenVins[parsed.vin]) continue;
      seenVins[parsed.vin] = true;

      var container = link.closest("[class*='vehicle']") || link.closest("[class*='card']") || link.closest("div") || link.parentElement;
      var txt = container ? container.textContent : "";
      var pm = txt.match(/\$[\d,]+/);

      var thumbUrl = buildThumbUrl(parsed.vin);
      var vinLower = parsed.vin.toLowerCase();

      vehicles.push({
        condition: parsed.condition,
        year: parsed.year,
        make: parsed.make,
        model: parsed.model,
        trim: parsed.trim,
        vin: parsed.vin,
        photoUrl: thumbUrl,
        price: pm ? pm[0] : "",
        listingUrl: href.startsWith("http") ? href : location.origin + href,
        photos: [1, 2, 3, 4, 5].map(function (n) {
          return location.origin + PHOTO_BASE + vinLower + "/ip/" + n + ".jpg";
        }),
        scrapedAt: new Date().toISOString()
      });
    }
    return vehicles;
  }

  // ── Detail page scraper (async photo probing) ──
  function doScrapeDetail(callback) {
    var parsed = parseUrl(location.pathname) || {};
    if (!parsed.vin) { callback(null); return; }

    var body = document.body.innerText;

    // Prices
    var price = "", msrp = "", salePrice = "";
    var pm1 = body.match(/Price After All Offers[\s:]*\$?([\d,]+)/i);
    if (pm1) price = "$" + pm1[1];
    var pm2 = body.match(/MSRP[\s:]*\$?([\d,]+)/i);
    if (pm2) msrp = "$" + pm2[1];
    var pm3 = body.match(/Newby Price[\s:]*\$?([\d,]+)/i);
    if (pm3) salePrice = "$" + pm3[1];

    // Specs
    var engine = "", transmission = "", mpg = "", exteriorColor = "", bodyStyle = "";
    var em = body.match(/Engine\s+([\w\s.]+?(?:engine|turbo|ECOTEC|EcoTec|V6|V8|Duramax)[\w\s.]*)/i);
    if (em) engine = em[1].trim().substring(0, 60);
    var tm = body.match(/Transmission\s+(Automatic|Manual|CVT)/i);
    if (tm) transmission = tm[1].trim();
    var mm = body.match(/(\d+\/\d+)\s*MPG/i);
    if (mm) mpg = mm[1] + " MPG";
    var cm = body.match(/Exterior Color\s+([\w\s]+?)(?:\n|Interior)/i);
    if (cm) exteriorColor = cm[1].trim();
    var bm = body.match(/Body Style\s+([\w\s]+?)(?:\n|Exterior)/i);
    if (bm) bodyStyle = bm[1].trim();

    // Highlighted features from feature icons alt text
    var highlights = [];
    var featImgs = document.querySelectorAll('img[alt][src*="feature"]');
    for (var g = 0; g < featImgs.length && highlights.length < 8; g++) {
      var alt = featImgs[g].getAttribute("alt") || "";
      if (alt && alt.length > 2 && alt.length < 50 && highlights.indexOf(alt) === -1) {
        highlights.push(alt);
      }
    }

    // Probe photos
    probePhotos(parsed.vin, function (validPhotos) {
      console.log("[GMC] Probed", validPhotos.length, "valid photos for VIN", parsed.vin);
      callback({
        year: parsed.year || "",
        make: parsed.make || "GMC",
        model: parsed.model || "",
        trim: parsed.trim || "",
        vin: parsed.vin || "",
        price: price || salePrice || "",
        msrp: msrp,
        salePrice: salePrice || price || "",
        photos: validPhotos,
        photoUrl: validPhotos[0] || buildThumbUrl(parsed.vin),
        listingUrl: location.href,
        engine: engine,
        transmission: transmission,
        mpg: mpg,
        exteriorColor: exteriorColor,
        bodyStyle: bodyStyle,
        highlights: highlights,
        scrapedAt: new Date().toISOString()
      });
    });
  }

  // ── URL parser ──
  function parseUrl(href) {
    if (!href) return null;
    var m = href.match(/\/(new|used)-[\w+%]+?-(\d{4})-([\w]+)-([\w+%]+?)(?:-([\w+%]+?))?-([A-HJ-NPR-Z0-9]{17})/i);
    if (!m) return null;
    function d(s) { return decodeURIComponent((s || "").replace(/\+/g, " ")); }
    return { condition: m[1], year: m[2], make: d(m[3]), model: d(m[4]), trim: d(m[5] || ""), vin: m[6] };
  }

  // ── Notification overlay ──
  function showOverlay(text, type) {
    type = type || "success";
    console.log("[GMC] Notify:", type, text);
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
      setTimeout(function () { el.remove(); }, 400);
    }, 5000);
  }
})();
