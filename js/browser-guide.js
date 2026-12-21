/* mocataro Instagram browser guide
   Include once: <script src="/mocataro/js/browser-guide.js" defer></script>
   Based on the successful Instagram iPhone test. No automatic redirects.
*/
(function () {
  "use strict";

  var ua = navigator.userAgent || "";
  if (!/Instagram/i.test(ua)) return;

  function init() {
    var hostId = "mocataro-browser-guide-host";
    if (!document.body || document.getElementById(hostId)) return;

    var host = document.createElement("div");
    host.id = hostId;
    host.style.cssText = "all:initial;position:fixed;width:0;height:0;top:0;left:0;z-index:2147483647;";
    if (typeof host.attachShadow !== "function") return;
    var root = host.attachShadow({ mode: "open" });
    var style = document.createElement("style");
    style.textContent = "\n:host { all: initial; }\n*, *::before, *::after { box-sizing: border-box; }\ndialog { max-width:400px; width:calc(100% - 32px); max-height:85vh; overflow:auto; border:0; border-radius:22px; padding:24px; color:#294e49; background:white; box-shadow:0 18px 60px #173d3755; font-family:-apple-system,BlinkMacSystemFont,\"Helvetica Neue\",\"Yu Gothic\",Meiryo,sans-serif; font-size:16px; line-height:1.65; }\ndialog::backdrop { background:#153a366e; }\ndialog.fallback-open { position:fixed; inset:0; margin:auto; height:max-content; z-index:2147483647; box-shadow:0 0 0 100vmax #153a366e; }\np { margin:10px 0; }\nbutton, .primary { font:inherit; cursor:pointer; border:0; border-radius:12px; padding:13px 12px; text-align:center; width:100%; display:block; text-decoration:none; font-weight:700; }\n.primary { background:#267d6b; color:#fff; margin:20px 0 12px; }\n.secondary { background:#e8f5f0; color:#236a5b; margin:10px 0; }\n.tertiary { background:transparent; color:#536a65; text-decoration:underline; margin-top:6px; }\n.dialog-icon { display:block; width:48px; height:48px; color:#358b7a; margin:0 auto 12px; }\ndialog h2 { font-size:23px; margin:0; text-align:center; }\n.intro { font-size:14px; text-align:center; }\n.guide { background:#f1f7f4; padding:12px; border-radius:12px; font-size:13px; }\n.guide strong { display:block; margin-bottom:5px; }\n#feedback { margin:8px 0; min-height:0; font-size:13px; color:#236a5b; }\n#manual-url { display:block; width:100%; font:inherit; font-size:13px; padding:8px; border:1px solid #abcac1; border-radius:8px; }\n[hidden] { display:none !important; }\n";
    root.appendChild(style);
    var template = document.createElement("template");
    template.innerHTML = "<dialog id=\"browser-guide\" aria-labelledby=\"guide-title\">\n <svg class=\"dialog-icon\" viewBox=\"0 0 48 48\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"24\" cy=\"24\" r=\"20\"/><ellipse cx=\"24\" cy=\"24\" rx=\"9\" ry=\"20\"/><path d=\"M4 24h40M8 14h32M8 34h32\"/></svg>\n <h2 id=\"guide-title\">ブラウザで開いてね！</h2>\n <p class=\"intro\">プリントの保存やゲームを快適に楽しむため、SafariやChromeで開くことをおすすめします。</p>\n <a class=\"primary\" id=\"open-browser\" href=\"#\" hidden>ブラウザで開く ↗</a>\n <div class=\"guide\"><strong>切り替わらない場合</strong>Instagramの画面上の「…」を押し、「外部ブラウザで開く」などの項目を選んでください。</div>\n <button type=\"button\" id=\"copy-url\" class=\"secondary\">リンクをコピー</button>\n <input id=\"manual-url\" type=\"text\" readonly hidden aria-label=\"コピーするURL\">\n <p id=\"feedback\" aria-live=\"polite\"></p>\n <button type=\"button\" id=\"continue\" class=\"tertiary\">このまま利用する</button>\n</dialog>";
    root.appendChild(template.content.cloneNode(true));

    var dialog = root.getElementById("browser-guide");
    var open = root.getElementById("open-browser");
    var feedback = root.getElementById("feedback");
    var manualUrl = root.getElementById("manual-url");
    var ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    var android = /Android/i.test(ua);
    var currentUrl = new URL(location.href);
    var target = currentUrl.href;

    if (ios && currentUrl.protocol === "https:") {
      // Experimental Instagram external-browser handoff, tested on iPhone.
      open.href = "instagram://extbrowser/?url=" + encodeURIComponent(target);
      open.hidden = false;
    } else if (android && currentUrl.protocol === "https:") {
      // Generic Android VIEW intent; Instagram may block it or show a chooser.
      open.href = "intent://" + currentUrl.host + currentUrl.pathname + currentUrl.search +
        "#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=" +
        encodeURIComponent(target) + ";end";
      open.hidden = false;
    }

    open.addEventListener("click", function () {
      feedback.textContent = "切り替わらない場合は、上の手動操作をお試しください。";
    });

    function dismiss() {
      if (typeof dialog.close === "function" && dialog.open) dialog.close();
      host.remove();
    }
    root.getElementById("continue").addEventListener("click", dismiss);
    dialog.addEventListener("close", function () { host.remove(); });
    root.getElementById("copy-url").addEventListener("click", async function () {
      try {
        if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(target);
        feedback.textContent = "リンクをコピーしました。SafariやChromeに貼り付けて開いてください。";
      } catch (_) {
        manualUrl.hidden = false;
        manualUrl.value = target;
        manualUrl.focus();
        manualUrl.select();
        manualUrl.setSelectionRange(0, target.length);
        feedback.textContent = "URLを長押ししてコピーし、外部ブラウザに貼り付けてください。";
      }
    });

    document.body.appendChild(host);
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.classList.add("fallback-open");
      dialog.setAttribute("open", "");
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
