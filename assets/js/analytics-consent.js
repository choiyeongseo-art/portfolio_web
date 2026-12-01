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

  const settings = document.createElement("button");
  settings.type = "button";
  settings.className = "analytics-consent-settings";
  settings.textContent = "쿠키 설정";
  settings.setAttribute("aria-controls", "analytics-consent");
  toast.id = "analytics-consent";

  function showSettings(show) {
    toast.hidden = !show;
    settings.hidden = show;
    settings.setAttribute("aria-expanded", String(show));
  }

  settings.addEventListener("click", () => {
    showSettings(true);
    toast.querySelector("button").focus();
  });

  toast.querySelectorAll("[data-analytics-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      choice = button.dataset.analyticsChoice;
      try { localStorage.setItem(key, choice); } catch {}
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
      showSettings(false);
      settings.focus();
    });
  });

  document.body.append(toast, settings);
  showSettings(choice !== "granted" && choice !== "denied");
  if (choice === "granted") enableAnalytics();
})();
