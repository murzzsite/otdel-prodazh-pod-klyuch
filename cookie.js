(function () {
  var KEY = "cookie_ok";
  try { if (localStorage.getItem(KEY) === "1") return; } catch (e) {}
  function show() {
    var st = document.createElement("style");
    st.textContent = ".ck{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;box-sizing:border-box;max-width:640px;margin:0 auto;display:flex;gap:14px;align-items:center;flex-wrap:wrap;padding:14px 16px;background:#fbfcfa;color:#11222b;border:1.5px solid #cdd9d4;border-radius:16px;box-shadow:0 10px 30px -12px rgba(17,34,43,.35);font:400 14px/1.45 Onest,system-ui,sans-serif}.ck p{margin:0;flex:1 1 240px}.ck a{color:#11222b;text-decoration:underline;text-underline-offset:3px}.ck button{flex:0 0 auto;border:0;border-radius:999px;padding:12px 22px;min-height:44px;background:#11222b;color:#fff;font:700 15px/1 Onest,system-ui,sans-serif;cursor:pointer}.ck button:focus-visible{outline:3px solid #d63a1c;outline-offset:2px}";
    document.head.appendChild(st);
    var box = document.createElement("div");
    box.className = "ck"; box.setAttribute("role", "region"); box.setAttribute("aria-label", "Уведомление о файлах cookie");
    box.innerHTML = "<p>Сайт использует технические файлы cookie и может использовать сервисы статистики. Подробнее в <a href=\"privacy.html\">политике конфиденциальности</a>.</p><button type=\"button\">Понятно</button>";
    box.querySelector("button").addEventListener("click", function () {
      try { localStorage.setItem(KEY, "1"); } catch (e) {}
      box.remove();
    });
    document.body.appendChild(box);
  }
  if (document.body) show(); else document.addEventListener("DOMContentLoaded", show);
})();
