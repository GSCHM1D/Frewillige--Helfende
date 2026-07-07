/* ============================================================
   app.js – Logik der Seite (Laden, Filtern, Rendern, Formular)
   helferboerse.ch
   ============================================================ */

(function () {
  "use strict";

  let alleEintraege = [];

  const grids = {
    einsatz: document.getElementById("gridEinsaetze"),
    helfer: document.getElementById("gridHelfende")
  };

  const counts = {
    einsatz: document.getElementById("countEinsaetze"),
    helfer: document.getElementById("countHelfende")
  };

  const stats = {
    einsatz: document.getElementById("statEinsaetze"),
    helfer: document.getElementById("statHelfende")
  };

  const leereRubrik = {
    einsatz: "Kein passender Einsatz gefunden. Euer Verein sucht Helfende? Erfasst das erste Inserat – ohne Login.",
    helfer: "Keine passenden Helfer:innen gefunden. Du möchtest anpacken? Trag dich ein – es dauert keine zwei Minuten."
  };

  /* ---------- Hilfsfunktionen ---------- */

  function escapeHtml(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDatum(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return escapeHtml(iso);
    return d.toLocaleDateString("de-CH", { day: "2-digit", month: "2-digit", year: "numeric" });
  }

  function hatBestaetigung(e) {
    return /^ja/i.test(e.bestaetigung || "");
  }

  function hatEntschaedigung(e) {
    const wert = String(e.entschaedigung || "").trim();
    return wert !== "" && !/^kein/i.test(wert);
  }

  /* ---------- Rendern ---------- */

  function karteHtml(e) {
    const badges = [];
    if (e.einsatzart) badges.push('<span class="badge">' + escapeHtml(e.einsatzart) + "</span>");
    if (e.typ === "einsatz") {
      if (hatBestaetigung(e)) badges.push('<span class="badge badge-alt">✓ Helferbestätigung</span>');
      if (hatEntschaedigung(e)) badges.push('<span class="badge badge-neutral">💰 Entschädigung</span>');
    } else {
      badges.push('<span class="badge badge-alt">möchte helfen</span>');
      if (e.alter) badges.push('<span class="badge badge-neutral">' + escapeHtml(e.alter) + " Jahre</span>");
    }

    const meta = [];
    if (e.typ === "einsatz") {
      if (e.organisation) meta.push("<li><strong>Organisation:</strong> " + escapeHtml(e.organisation) + "</li>");
      if (e.datum) meta.push("<li><strong>Datum:</strong> " + escapeHtml(e.datum) + "</li>");
      if (e.ort) meta.push("<li><strong>Ort:</strong> " + escapeHtml(e.ort) + "</li>");
      if (e.anzahl) meta.push("<li><strong>Gesucht:</strong> " + escapeHtml(e.anzahl) + " Helfende</li>");
      if (e.entschaedigung) meta.push("<li><strong>Entschädigung:</strong> " + escapeHtml(e.entschaedigung) + "</li>");
    } else {
      if (e.verfuegbarkeit) meta.push("<li><strong>Verfügbar:</strong> " + escapeHtml(e.verfuegbarkeit) + "</li>");
      if (e.ort) meta.push("<li><strong>Region:</strong> " + escapeHtml(e.ort) + "</li>");
    }

    const kontakt = [];
    if (e.email) {
      kontakt.push('<a href="mailto:' + escapeHtml(e.email) + '">✉️ ' + escapeHtml(e.email) + "</a>");
    }
    if (e.telefon) {
      kontakt.push('<a href="tel:' + escapeHtml(String(e.telefon).replace(/\s+/g, "")) + '">📞 ' + escapeHtml(e.telefon) + "</a>");
    }

    return (
      '<article class="entry-card">' +
      '<div class="entry-badges">' + badges.join("") + "</div>" +
      "<h3>" + escapeHtml(e.titel || "Ohne Titel") + "</h3>" +
      '<p class="entry-desc">' + escapeHtml(e.beschreibung || "") + "</p>" +
      '<ul class="entry-meta">' + meta.join("") + "</ul>" +
      '<div class="entry-contact">' +
      '<div class="contact-name">' + escapeHtml(e.name || "Anonym") + "</div>" +
      kontakt.join("<br>") +
      "</div>" +
      '<div class="entry-date">Inserat vom ' + formatDatum(e.erstellt) + "</div>" +
      "</article>"
    );
  }

  function renderAlle() {
    const gefiltert = filternAnwenden(alleEintraege);

    Object.keys(grids).forEach(function (typ) {
      const grid = grids[typ];
      if (!grid) return;
      const eintraege = gefiltert.filter(function (e) { return e.typ === typ; });
      if (eintraege.length === 0) {
        grid.innerHTML = '<div class="empty-state">' + leereRubrik[typ] + "</div>";
      } else {
        grid.innerHTML = eintraege
          .slice()
          .sort(function (a, b) { return String(b.erstellt).localeCompare(String(a.erstellt)); })
          .map(karteHtml)
          .join("");
      }
      if (counts[typ]) counts[typ].textContent = eintraege.length;
    });

    Object.keys(stats).forEach(function (typ) {
      if (stats[typ]) {
        stats[typ].textContent = alleEintraege.filter(function (e) { return e.typ === typ; }).length;
      }
    });

    const hint = document.getElementById("filterHint");
    if (hint) {
      hint.textContent = gefiltert.length + " von " + alleEintraege.length + " Inseraten sichtbar.";
    }
  }

  /* ---------- Filter ---------- */

  const filterFelder = {
    text: document.getElementById("filterText"),
    einsatzart: document.getElementById("filterEinsatzart"),
    bestaetigung: document.getElementById("filterBestaetigung"),
    entschaedigung: document.getElementById("filterEntschaedigung")
  };

  function filternAnwenden(eintraege) {
    const text = (filterFelder.text && filterFelder.text.value || "").trim().toLowerCase();
    const einsatzart = filterFelder.einsatzart && filterFelder.einsatzart.value || "";
    const bestaetigung = filterFelder.bestaetigung && filterFelder.bestaetigung.value || "";
    const entschaedigung = filterFelder.entschaedigung && filterFelder.entschaedigung.value || "";

    return eintraege.filter(function (e) {
      if (einsatzart && e.einsatzart !== einsatzart) return false;
      // Bestätigungs- und Entschädigungsfilter betreffen nur Einsätze;
      // Helfer:innen-Inserate blenden sie nicht aus.
      if (bestaetigung === "ja" && e.typ === "einsatz" && !hatBestaetigung(e)) return false;
      if (entschaedigung === "ja" && e.typ === "einsatz" && !hatEntschaedigung(e)) return false;
      if (text) {
        const suchraum = [e.titel, e.beschreibung, e.ort, e.name, e.organisation, e.einsatzart, e.datum, e.verfuegbarkeit]
          .join(" ")
          .toLowerCase();
        if (suchraum.indexOf(text) === -1) return false;
      }
      return true;
    });
  }

  function filterBinden() {
    Object.keys(filterFelder).forEach(function (key) {
      const feld = filterFelder[key];
      if (!feld) return;
      feld.addEventListener("input", renderAlle);
      feld.addEventListener("change", renderAlle);
    });
    const reset = document.getElementById("filterReset");
    if (reset) {
      reset.addEventListener("click", function () {
        Object.keys(filterFelder).forEach(function (key) {
          if (filterFelder[key]) filterFelder[key].value = "";
        });
        renderAlle();
      });
    }
  }

  /* ---------- Formular ---------- */

  function formularTypWechsel() {
    const gewaehlt = document.querySelector('input[name="typ"]:checked');
    const typ = gewaehlt ? gewaehlt.value : "einsatz";
    document.querySelectorAll("[data-show-for]").forEach(function (feld) {
      const fuer = feld.getAttribute("data-show-for").split(" ");
      const sichtbar = fuer.indexOf(typ) !== -1;
      feld.style.display = sichtbar ? "" : "none";
      feld.querySelectorAll("input, select, textarea").forEach(function (input) {
        input.disabled = !sichtbar;
      });
    });
    const labelName = document.getElementById("labelName");
    if (labelName) {
      labelName.textContent = typ === "einsatz" ? "Ansprechperson" : "Vorname / Name";
    }
  }

  function meldung(text, art) {
    const box = document.getElementById("formMessage");
    if (!box) return;
    box.textContent = text;
    box.className = "form-message " + art;
  }

  function feldWert(id) {
    const feld = document.getElementById(id);
    return feld && !feld.disabled ? feld.value.trim() : "";
  }

  function formularBinden() {
    const form = document.getElementById("entryForm");
    if (!form) return;

    document.querySelectorAll('input[name="typ"]').forEach(function (radio) {
      radio.addEventListener("change", formularTypWechsel);
    });
    formularTypWechsel();

    form.addEventListener("submit", async function (event) {
      event.preventDefault();

      // Honeypot: Wenn das unsichtbare Feld gefüllt ist, war es ein Bot.
      const honeypot = document.getElementById("fWebsite");
      if (honeypot && honeypot.value) return;

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const gewaehlt = document.querySelector('input[name="typ"]:checked');
      const eintrag = {
        typ: gewaehlt ? gewaehlt.value : "einsatz",
        titel: feldWert("fTitel"),
        organisation: feldWert("fOrganisation"),
        einsatzart: feldWert("fEinsatzart"),
        datum: feldWert("fDatum"),
        ort: feldWert("fOrt"),
        anzahl: feldWert("fAnzahl"),
        bestaetigung: feldWert("fBestaetigung"),
        entschaedigung: feldWert("fEntschaedigung"),
        verfuegbarkeit: feldWert("fVerfuegbarkeit"),
        alter: feldWert("fAlter"),
        beschreibung: feldWert("fBeschreibung"),
        name: feldWert("fName"),
        email: feldWert("fEmail"),
        telefon: feldWert("fTelefon"),
        erstellt: new Date().toISOString().slice(0, 10)
      };

      const submitBtn = document.getElementById("submitBtn");
      submitBtn.disabled = true;
      submitBtn.textContent = "Wird gespeichert …";

      try {
        const antwort = await apiCreateEntry(eintrag);
        if (antwort && antwort.ok) {
          eintrag.id = "lokal-" + Date.now();
          alleEintraege.push(eintrag);
          renderAlle();
          form.reset();
          formularTypWechsel();
          meldung(
            antwort.demo
              ? "Demo-Modus: Das Backend ist noch nicht verbunden (API_URL in api.js). Das Inserat wird nur lokal angezeigt."
              : "Danke! Das Inserat wurde gespeichert und erscheint jetzt als Karte in der passenden Rubrik.",
            "success"
          );
        } else {
          meldung("Das hat leider nicht geklappt: " + (antwort && antwort.error ? antwort.error : "Unbekannter Fehler"), "error");
        }
      } catch (fehler) {
        meldung("Das Inserat konnte nicht gespeichert werden. Bitte versuche es später nochmals. (" + fehler.message + ")", "error");
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Inserat veröffentlichen";
      }
    });
  }

  /* ---------- Navigation (Mobile) ---------- */

  function navBinden() {
    const toggle = document.getElementById("navToggle");
    const nav = document.getElementById("mainNav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", function () {
      nav.classList.toggle("open");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
      });
    });
  }

  /* ---------- Start ---------- */

  async function init() {
    navBinden();
    filterBinden();
    formularBinden();

    Object.keys(grids).forEach(function (typ) {
      if (grids[typ]) grids[typ].innerHTML = '<div class="empty-state">Inserate werden geladen …</div>';
    });

    try {
      alleEintraege = await apiFetchEntries();
    } catch (fehler) {
      console.error(fehler);
      alleEintraege = [];
      Object.keys(grids).forEach(function (typ) {
        if (grids[typ]) {
          grids[typ].innerHTML = '<div class="empty-state">Die Inserate konnten nicht geladen werden. Bitte lade die Seite später neu.</div>';
        }
      });
      return;
    }
    renderAlle();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
