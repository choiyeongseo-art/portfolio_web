(() => {
  const key = "portfolio-analytics-consent-v1";
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  let analyticsLoaded = false;
  const dataLayer = window.dataLayer = window.dataLayer || [];
  function consentCommand() { dataLayer.push(arguments); }

  consentCommand("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied"
  });

  function enableAnalytics() {
    consentCommand("consent", "update", { analytics_storage: "granted" });
    if (analyticsLoaded) return;
    analyticsLoaded = true;
    dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtm.js?id=GTM-T897VN58";
    document.head.append(script);
  }

  const toast = document.createElement("section");
  toast.className = "analytics-consent";
  toast.setAttribute("aria-labelledby", "analytics-consent-title");
  toast.innerHTML = `
    <h2 id="analytics-consent-title">쿠키 설정</h2>
    <p>방문 통계를 확인하기 위해 Google 애널리틱스(GA4) 쿠키를 사용합니다. 거부해도 사이트를 이용할 수 있습니다.</p>
    <div class="analytics-consent-actions">
      <button type="button" data-analytics-choice="denied">분석 쿠키 거부</button>
      <button type="button" data-analytics-choice="granted">모든 쿠키 허용</button>
    </div>
  `;

  toast.id = "analytics-consent";

  function updateVisibility() {
    toast.hidden = location.hash !== "#cookie-settings" &&
      (choice === "granted" || choice === "denied");
  }

  window.addEventListener("hashchange", updateVisibility);

  toast.querySelectorAll("[data-analytics-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      choice = button.dataset.analyticsChoice;
      try { localStorage.setItem(key, choice); } catch {}
      if (location.hash === "#cookie-settings") {
        history.replaceState(history.state, "", location.pathname + location.search);
      }
      if (choice === "granted") {
        enableAnalytics();
      } else if (analyticsLoaded) {
        window["ga-disable-G-W5S4JGKP06"] = true;
        consentCommand("consent", "update", { analytics_storage: "denied" });
        for (const name of ["_ga", "_ga_W5S4JGKP06"]) {
          document.cookie = name + "=; Max-Age=0; path=/";
          document.cookie = name + "=; Max-Age=0; path=/; domain=" + location.hostname;
        }
        location.reload();
        return;
      }
      updateVisibility();
    });
  });

  document.body.append(toast);
  updateVisibility();
  if (choice === "granted") enableAnalytics();
})();
