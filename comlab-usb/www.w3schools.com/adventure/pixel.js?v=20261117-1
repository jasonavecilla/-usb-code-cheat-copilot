(function () {
  "use strict";

  var KEY = "quest-pixel-in";
  var CELL = 32;
  var SHARP_TO_BLOCKY = [4, 8, 12, 16, 24, 32];
  var STEP_MS = 60;
  var WIPE_MS = 400;
  var SLOW_FRAME_MS = 150;

  function splitTest() {
    var arm;
    if (/(^|\s)quest-signed-in(\s|$)/.test(document.documentElement.className)) {
      return;
    }
    try {
      arm = localStorage.getItem("w3s.advtest");
      if (arm !== "demo" && arm !== "index") {
        arm = Math.random() < 0.5 ? "demo" : "index";
        localStorage.setItem("w3s.advtest", arm);
      }
    } catch (e) {
      arm = Math.random() < 0.5 ? "demo" : "index";
    }
    var entries = document.querySelectorAll("a.quest-entry");
    for (var i = 0; i < entries.length; i++) {
      var href = arm === "index" ? "/adventure/index.php" : entries[i].getAttribute("href").split("?")[0];
      entries[i].setAttribute("href", href + "?ab=" + arm);
      entries[i].className += " ga-advtest-" + arm;
      if (arm === "index") {
        entries[i].setAttribute("target", "_blank");
        entries[i].setAttribute("rel", "noopener");
      }
    }
  }
  splitTest();

  var root = document.documentElement;
  var svg = null;
  var cover = null;
  var busy = false;
  var slow = /AppleWebKit/.test(navigator.userAgent) && !/(Chrome|Chromium|Edg)\//.test(navigator.userAgent);

  function reducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function addStyles() {
    var style = document.createElement("style");
    style.textContent =
      ".quest-pixel-cover{position:fixed;top:0;left:0;right:0;bottom:0;z-index:9999;pointer-events:none}" +
      ".quest-pixel-cover i{position:absolute;width:" + CELL + "px;height:" + CELL + "px;background-color:#292524;visibility:hidden}" +
      ".quest-pixel-cover.is-full i{visibility:visible}";
    document.getElementsByTagName("head")[0].appendChild(style);
  }

  function pixelate(size) {
    if (!size) {
      root.style.filter = "";
      return;
    }
    if (!svg) {
      var holder = document.createElement("div");
      holder.innerHTML =
        '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">' +
        '<filter id="quest-pixelate" filterUnits="userSpaceOnUse" x="0" y="0">' +
        '<feGaussianBlur in="SourceGraphic" result="blur"/>' +
        '<feFlood width="2" height="2"/><feComposite/><feTile result="grid"/>' +
        '<feComposite in="blur" in2="grid" operator="in"/><feMorphology operator="dilate"/>' +
        "</filter></svg>";
      svg = holder.firstChild;
      document.body.appendChild(svg);
    }
    var filter = svg.getElementsByTagName("filter")[0];
    filter.setAttribute("width", Math.max(root.scrollWidth, window.innerWidth));
    filter.setAttribute("height", Math.max(root.scrollHeight, window.pageYOffset + window.innerHeight));
    var parts = filter.childNodes;
    parts[0].setAttribute("stdDeviation", size / 3);
    parts[1].setAttribute("x", size / 2 - 1);
    parts[1].setAttribute("y", size / 2 - 1);
    parts[2].setAttribute("width", size);
    parts[2].setAttribute("height", size);
    parts[5].setAttribute("radius", size / 2);
    root.style.filter = "url(#quest-pixelate)";
  }

  function stepFilter(sizes, done) {
    var start = null;
    var last = 0;
    function frame(t) {
      if (start === null) {
        start = t;
        last = t;
      }
      var i = Math.floor((t - start) / STEP_MS);
      if (t - last > SLOW_FRAME_MS) {
        slow = true;
        pixelate(0);
        done();
        return;
      }
      if (i >= sizes.length) {
        pixelate(sizes[sizes.length - 1]);
        done();
        return;
      }
      last = t;
      pixelate(sizes[i]);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function buildCover(full) {
    var dx = window.pageXOffset % CELL;
    var dy = window.pageYOffset % CELL;
    var cols = Math.ceil((window.innerWidth + dx) / CELL);
    var rows = Math.ceil((window.innerHeight + dy) / CELL) + 1;
    var html = "";
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        html += '<i style="left:' + (c * CELL - dx) + "px;top:" + (r * CELL - dy) + 'px"></i>';
      }
    }
    cover = document.createElement("div");
    cover.className = "quest-pixel-cover" + (full ? " is-full" : "");
    cover.setAttribute("aria-hidden", "true");
    cover.innerHTML = html;
    document.body.appendChild(cover);
    return cover.getElementsByTagName("i");
  }

  function sweep(cells, show, ms, done) {
    var order = [];
    for (var i = 0; i < cells.length; i++) {
      order.push(i);
    }
    for (var j = order.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var tmp = order[j];
      order[j] = order[k];
      order[k] = tmp;
    }
    for (var n = 0; n < cells.length; n++) {
      cells[n].style.visibility = show ? "hidden" : "visible";
    }
    cover.className = "quest-pixel-cover";
    var start = null;
    var count = 0;
    function frame(t) {
      if (start === null) {
        start = t;
      }
      var target = Math.min(order.length, Math.ceil(((t - start) / ms) * order.length));
      for (; count < target; count++) {
        cells[order[count]].style.visibility = show ? "visible" : "hidden";
      }
      if (count < order.length) {
        requestAnimationFrame(frame);
      } else {
        done();
      }
    }
    requestAnimationFrame(frame);
  }

  function reset() {
    root.style.filter = "";
    if (cover && cover.parentNode) {
      cover.parentNode.removeChild(cover);
    }
    cover = null;
    busy = false;
  }

  function leave(href) {
    busy = true;
    function wipe() {
      try {
        if (href.indexOf("/adventure/index.php") === -1) {
          sessionStorage.setItem(KEY, slow ? "slow" : "1");
        }
      } catch (e) {}
      sweep(buildCover(false), true, WIPE_MS, function () {});
      window.location.href = href;
    }
    if (slow) {
      wipe();
    } else {
      stepFilter(SHARP_TO_BLOCKY, wipe);
    }
  }

  function finish() {
    var finished = document.createEvent("Event");
    finished.initEvent("quest-pixel-done", false, false);
    document.dispatchEvent(finished);
  }

  function arrive() {
    try {
      if (sessionStorage.getItem(KEY) === "slow") {
        slow = true;
      }
      sessionStorage.removeItem(KEY);
    } catch (e) {}
    var cells = buildCover(true);
    if (!slow) {
      pixelate(SHARP_TO_BLOCKY[SHARP_TO_BLOCKY.length - 1]);
    }
    root.className = root.className.replace(/\s*quest-pixel-in/g, "");
    sweep(cells, false, WIPE_MS, function () {
      cover.parentNode.removeChild(cover);
      cover = null;
      if (slow) {
        finish();
        return;
      }
      stepFilter(SHARP_TO_BLOCKY.slice().reverse().concat(0), function () {
        pixelate(0);
        finish();
      });
    });
  }

  if (!window.requestAnimationFrame) {
    root.className = root.className.replace(/\s*quest-pixel-in/g, "");
    return;
  }
  addStyles();

  if (/\bquest-pixel-in\b/.test(root.className)) {
    arrive();
  }

  var links = document.querySelectorAll("a.quest-entry, a.quest-exit");
  for (var i = 0; i < links.length; i++) {
    links[i].addEventListener("click", function (e) {
      if (busy || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || reducedMotion() || this.target === "_blank") {
        return;
      }
      e.preventDefault();
      leave(this.href);
    });
  }

  window.addEventListener("pageshow", function (e) {
    if (e.persisted) {
      reset();
    }
  });
})();
