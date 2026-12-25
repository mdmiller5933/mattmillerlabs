(function () {
  const EMAIL = "matt@mattmillerlabs.com";
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  const form = document.getElementById("intake-form");
  const statusEl = document.getElementById("form-status");
  const copyEmailBtn = document.getElementById("copy-email");
  const copySummaryBtn = document.getElementById("copy-summary");

  function setStatus(message, isError) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.toggle("error", Boolean(isError));
    statusEl.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
  }

  function fieldValue(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : "";
  }

  function buildRequest() {
    const name = fieldValue("name");
    const company = fieldValue("company");
    const email = fieldValue("email");
    const service = fieldValue("service");
    const scope = fieldValue("scope");
    const subject = "[Matt Miller Labs] " + service + " — " + (company || name || "intake");
    const body = [
      "Name: " + name,
      "Company / MSP: " + company,
      "Work email: " + email,
      "Service type: " + service,
      "",
      "Brief scope:",
      scope,
      "",
      "Sent from the mattmillerlabs.com intake form."
    ].join("\n");
    return { name, company, email, service, scope, subject, body };
  }

  function validate(request) {
    if (!request.name || !request.company || !request.email || !request.service || !request.scope) {
      return "Fill in name, company, work email, service type, and a brief scope.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(request.email)) {
      return "Enter a valid work email address.";
    }
    return "";
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      const open = nav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async function () {
      try {
        await copyText(EMAIL);
        copyEmailBtn.textContent = "Copied";
        setTimeout(function () {
          copyEmailBtn.textContent = "Copy email";
        }, 1800);
      } catch (err) {
        setStatus("Copy failed. Email " + EMAIL + " directly.", true);
      }
    });
  }

  if (copySummaryBtn) {
    copySummaryBtn.addEventListener("click", async function () {
      const request = buildRequest();
      const error = validate(request);
      if (error) {
        setStatus(error, true);
        return;
      }
      try {
        await copyText("To: " + EMAIL + "\nSubject: " + request.subject + "\n\n" + request.body);
        setStatus("Request summary copied. Paste it into an email to " + EMAIL + ".");
      } catch (err) {
        setStatus("Copy failed. Email " + EMAIL + " directly.", true);
      }
    });
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const request = buildRequest();
      const error = validate(request);
      if (error) {
        setStatus(error, true);
        return;
      }
      const mailto =
        "mailto:" +
        EMAIL +
        "?subject=" +
        encodeURIComponent(request.subject) +
        "&body=" +
        encodeURIComponent(request.body);
      setStatus("Opening a pre-filled email draft to " + EMAIL + ".");
      window.location.href = mailto;
    });
  }
})();
