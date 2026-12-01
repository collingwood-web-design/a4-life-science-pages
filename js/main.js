(() => {
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Avoid mid-page jump on refresh (browser scroll restore + leftover #regions / #work hashes)
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }
  const navEntry = performance.getEntriesByType("navigation")[0];
  if (navEntry && navEntry.type === "reload") {
    if (location.hash) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    window.scrollTo(0, 0);
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const skipBoot =
    document.documentElement.classList.contains("no-boot") || reduceMotion;
  const boot = document.getElementById("boot");
  if (boot) {
    if (skipBoot) {
      boot.remove();
    } else {
      window.setTimeout(() => boot.remove(), 5700);
    }
    try {
      sessionStorage.setItem("a4-boot", "1");
    } catch (e) {}
  }

  const header = document.querySelector(".site-header");
  if (header) {
    const updateHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  const reveals = document.querySelectorAll(".reveal");
  if (reduceMotion) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else if (reveals.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => observer.observe(el));
  }

  const CONSENT_KEY = "a4-cookie-consent";
  let stored = null;
  try {
    stored = localStorage.getItem(CONSENT_KEY);
  } catch (e) {}

  if (!stored) {
    const isFr = (document.documentElement.lang || "").toLowerCase().startsWith("fr");
    const privacyLink = document.querySelector('.site-footer a[href*="privacy"]');
    const privacyHref = privacyLink
      ? privacyLink.getAttribute("href")
      : isFr
        ? "fr/privacy"
        : "privacy";

    const copy = isFr
      ? {
          text: "Nous utilisons des témoins et des technologies similaires pour faire fonctionner ce site et comprendre son utilisation. Consultez notre",
          privacy: "politique de confidentialité",
          accept: "Accepter",
          decline: "Essentiel seulement",
        }
      : {
          text: "We use cookies and similar technologies to run this site and understand how it is used. See our",
          privacy: "Privacy Policy",
          accept: "Accept",
          decline: "Essential only",
        };

    const banner = document.createElement("div");
    banner.className = "cookie-consent";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-live", "polite");
    banner.setAttribute("aria-label", isFr ? "Consentement aux témoins" : "Cookie consent");
    banner.innerHTML =
      '<div class="cookie-consent__inner">' +
      '<p class="cookie-consent__text">' +
      copy.text +
      ' <a href="' +
      privacyHref +
      '">' +
      copy.privacy +
      "</a>.</p>" +
      '<div class="cookie-consent__actions">' +
      '<button type="button" class="btn cookie-consent__accept">' +
      copy.accept +
      "</button>" +
      '<button type="button" class="btn btn--outline cookie-consent__decline">' +
      copy.decline +
      "</button>" +
      "</div></div>";

    const dismiss = (value) => {
      try {
        localStorage.setItem(CONSENT_KEY, value);
      } catch (e) {}
      banner.classList.add("is-leaving");
      window.setTimeout(() => banner.remove(), 280);
    };

    banner.querySelector(".cookie-consent__accept").addEventListener("click", () => {
      dismiss("accepted");
    });
    banner.querySelector(".cookie-consent__decline").addEventListener("click", () => {
      dismiss("essential");
    });

    document.body.appendChild(banner);
    window.requestAnimationFrame(() => banner.classList.add("is-visible"));
  }
})();
