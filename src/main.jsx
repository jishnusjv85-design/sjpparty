import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { data, categories } from "./data";
import "./style.css";
const icon = (d) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);
const mark = icon("M6 3h12v18l-6-4-6 4Z"),
  paths = [
    "",
    "M2 8l10-5 10 5H2m3 3v7m5-7v7m4-7v7m5-7v7M2 21h20",
    "M9 8a4 4 0 1 1 8 0 4 4 0 1 1-8 0M5 21a8 8 0 0 1 16 0M6 5a4 4 0 0 0 0 7M2 19q0-3 4-4",
    "M12 22v-8Q2 15 2 6q10 0 10 8Q12 3 22 3q0 10-10 11M6 22h12",
    "M2 11l10-9 10 9M5 9v12h14V9M10 21v-7h4v7",
    "M12 21L3 12C-2 4 7 1 12 7c5-6 14-3 9 5ZM8 12h8m-4-4v8",
    "M2 9l10-5 10 5-10 5ZM6 12v5q6 5 12 0v-5M22 9v8",
    "M12 2l9 4q0 12-9 16Q3 18 3 6ZM8 12l3 3 5-6",
  ];

function Dialog({ label, close, children, onClose }) {
  const ref = useRef();
  useEffect(() => {
    ref.current.showModal();
  }, []);
  return (
    <dialog ref={ref} onClose={onClose}>
      <div className="row">
        {label}
        <button
          className="close"
          aria-label={close}
          onClick={() => ref.current.close()}
        >
          ×
        </button>
      </div>
      {children}
    </dialog>
  );
}
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function App() {
  const [ml, setMl] = useState(() => (Number(read("lang", 0)) === 1 ? 1 : 0));
  const [stars, setStars] = useState(() => read("stars", []));
  const [cat, setCat] = useState(0),
    [saved, setSaved] = useState(false),
    [q, setQ] = useState(""),
    [detail, setDetail] = useState(null);
  const t = (s) => s.split("|")[ml] || s.split("|")[0];
  useEffect(() => {
    document.documentElement.lang = ml ? "ml" : "en";
    try {
      localStorage.lang = ml;
      localStorage.stars = JSON.stringify(stars);
    } catch {}
  }, [ml, stars]);
  function toggleStar(i) {
    setStars((prev) =>
      prev.includes(i) ? prev.filter((n) => n !== i) : prev.concat(i),
    );
  }
  function jump() {
    requestAnimationFrame(() =>
      document.getElementById("guides").scrollIntoView(),
    );
  }
  function browse(b) {
    setSaved(b);
    setCat(0);
    setQ("");
    jump();
  }
  function homePage() {
    setSaved(false);
    setCat(0);
    setQ("");
    window.scrollTo(0, 0);
  }
  function about() {
    setDetail("about");
  }
  function badge(i) {
    let k = data[i][0][0],
      c = [
        "",
        "945018 fff0d8",
        "9b425e fce7ed",
        "367040 e4f3df",
        "995127 fceadd",
        "20677a e2f3f8",
        "504994 ebeafa",
        "31579b eaf0ff",
      ][k].split(" ");
    return (
      <span className="badge" style={{ "--c": "#" + c[0], "--b": "#" + c[1] }}>
        {icon(paths[k])}
        {t(categories[k])}
      </span>
    );
  }
  function notice() {
    return t(
      "Independent information service. SJP does not process applications or guarantee approval. Confirm current rules with the official provider. Never share an OTP or PIN with anyone.|സ്വതന്ത്ര വിവരസേവനം. എസ്‌ജെപി അപേക്ഷകൾ സ്വീകരിക്കുകയോ അംഗീകാരം ഉറപ്പ് നൽകുകയോ ചെയ്യുന്നില്ല. നിലവിലെ വ്യവസ്ഥകൾ ഔദ്യോഗികമായി ഉറപ്പാക്കുക. ഒടിപിയോ പിൻ നമ്പറോ ആരോടും പറയരുത്.",
    );
  }

  const cards = data
    .map((d, i) => {
      let keywords = [
        d.slice(1, 3),
        ...d[0].split("").map((k) => categories[k]),
        [
          "pmmy mudra",
          "kudumbashree shg കുടുംബശ്രീ",
          "farmer കർഷക",
          "home വീട്",
          "insurance ആശുപത്രി",
          "student പഠനം",
          "gas ഗ്യാസ്",
          "apy",
          "insurance",
        ][i],
      ]
        .join(" ")
        .toLowerCase()
        .replace(/[-’]/g, "");
      if (
        (cat && !d[0].includes(cat)) ||
        (saved && !stars.includes(i)) ||
        !q
          .trim()
          .toLowerCase()
          .replace(/[-’]/g, "")
          .split(/\s+/)
          .every((x) => keywords.includes(x))
      )
        return "";
      return (
        <article key={i}>
          <div className="row">
            {badge(i)}
            <button
              className="save"
              aria-label={t("Save|സൂക്ഷിക്കുക") + " " + t(d[1])}
              aria-pressed={stars.includes(i)}
              onClick={() => toggleStar(i)}
            >
              {mark}
            </button>
          </div>
          <h3>{t(d[1])}</h3>
          <p>{t(d[2])}</p>
          <button className="link" onClick={() => setDetail(i)}>
            {t("View guide|വിശദാംശങ്ങൾ")} →
          </button>
        </article>
      );
    })
    .filter(Boolean);
  const d = data[detail];
  return (
    <>
      <div id="top">
        <header>
          <button className="brand" onClick={() => homePage()}>
            <svg viewBox="0 0 50 50">
              <circle cx="25" cy="25" r="25" fill="#145542" />
              <circle cx="25" cy="15" r="6" fill="#ffa64d" />
              <path
                fill="#fff8df"
                d="M7 18Q24 20 24 36Q10 34 7 18M43 18Q26 20 26 36Q40 34 43 18M10 36Q25 40 40 36Q25 46 10 36"
              />
            </svg>
            <span>
              {t("Sadharan Janatha Party|സാധാരണ ജനതാ പാർട്ടി")}
              <small>{t("KERALA|കേരളം")}</small>
            </span>
          </button>
          <nav>
            <button onClick={() => browse(false)}>
              {t("Schemes|പദ്ധതികൾ")}
            </button>
            <button onClick={() => about()}>{t("About SJP|എസ്‌ജെപി")}</button>
            <button onClick={() => browse(true)}>
              {mark} {t("Saved|സൂക്ഷിച്ചവ")}{" "}
              <span id="count">{stars.length || ""}</span>
            </button>
          </nav>
          <div className="lang">
            {["English", "മലയാളം"].map((l, i) => (
              <button
                className={ml == i ? "active" : ""}
                key={i}
                onClick={() => setMl(i)}
              >
                {l}
              </button>
            ))}
          </div>
        </header>
      </div>
      <section className="hero">
        <div className="wrap">
          <div className="intro">
            <div className="eyebrow">
              {t("SJP KERALA • SCHEME GUIDE|എസ്‌ജെപി കേരളം • പദ്ധതി സഹായി")}
            </div>
            <h1>
              {ml ? (
                <>
                  കേരളത്തിനായുള്ള
                  <br />
                  <em>കേന്ദ്ര പദ്ധതികൾ</em>
                </>
              ) : (
                <>
                  Central Government
                  <br />
                  Schemes for <em>Kerala</em>
                </>
              )}
            </h1>
            <p>
              {t(
                "Find benefits you may qualify for, see what documents you need and learn how to apply, step by step.|നിങ്ങൾക്ക് ലഭിക്കാവുന്ന ആനുകൂല്യങ്ങളും ആവശ്യമായ രേഖകളും അറിയാം. അപേക്ഷിക്കേണ്ട വിധം ഓരോ ഘട്ടമായി പഠിക്കാം.",
              )}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                jump();
              }}
            >
              {icon("M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6")}
              <input
                type="search"
                id="query"
                aria-label={t("Search schemes|തിരയുക")}
                placeholder={t(
                  "Search for loans, housing, scholarships…|വായ്പ, വീട്, സ്കോളർഷിപ്പ്…",
                )}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setSaved(false);
                  setCat(0);
                }}
              />
              <button>{t("Search|തിരയുക")}</button>
            </form>
          </div>
        </div>
      </section>
      <main className="wrap" id="guides">
        <div className="row">
          <h2>
            {saved
              ? t("Saved schemes|സൂക്ഷിച്ച പദ്ധതികൾ")
              : q
                ? t("Search results|തിരച്ചിൽ ഫലം")
                : t("Explore schemes|പദ്ധതികൾ കണ്ടെത്താം")}
          </h2>
          <a
            className="link"
            target="_blank"
            rel="noopener"
            href="https://www.myscheme.gov.in/"
          >
            {t("All schemes on myScheme|myScheme ൽ എല്ലാ പദ്ധതികളും")} ↗
          </a>
        </div>
        <div className="chips">
          {categories.map((x, i) => (
            <button
              className={cat === i ? "active" : ""}
              key={i}
              onClick={() => {
                setCat(i);
                setQ("");
              }}
            >
              {t(x)}
            </button>
          ))}
        </div>
        <div className="grid" aria-live="polite">
          {cards.length ? (
            cards
          ) : (
            <div>
              <p>
                {saved
                  ? t(
                      "No saved guides here. Tap the bookmark on a guide to save it on this device.|ഇവിടെ ഒന്നും സൂക്ഷിച്ചിട്ടില്ല. ബുക്ക്മാർക്ക് അമർത്തി ഈ ഉപകരണത്തിൽ സൂക്ഷിക്കാം.",
                    )
                  : t(
                      "No matching guide. Try another term or search myScheme below.|ഫലം ലഭിച്ചില്ല. മറ്റൊരു വാക്കോ myScheme സേവനമോ ഉപയോഗിക്കുക.",
                    )}
              </p>
              <button className="link" onClick={() => browse(false)}>
                {t("Show all guides|എല്ലാം കാണുക")} →
              </button>
            </div>
          )}
        </div>
        <aside>
          <h3 style={{ margin: 0 }}>
            {t("Looking for another scheme?|മറ്റൊരു പദ്ധതിയാണോ വേണ്ടത്?")}
          </h3>
          <p>
            {t(
              "These are selected guides. For the wider government directory, open myScheme, choose Central Schemes and filter by Kerala. Open a result and check Eligibility, Documents Required and Application Process.|ഇവ തിരഞ്ഞെടുത്ത മാർഗനിർദേശങ്ങളാണ്. കൂടുതൽ പദ്ധതികൾക്കായി myScheme തുറന്ന് Central Schemes തിരഞ്ഞെടുത്ത് കേരളം ഫിൽട്ടർ ചെയ്യുക. പദ്ധതിയിലെ Eligibility, Documents Required, Application Process എന്നിവ പരിശോധിക്കുക.",
            )}
          </p>
          <a
            className="link"
            target="_blank"
            rel="noopener"
            href="https://www.myscheme.gov.in/find-scheme"
          >
            {t("Find schemes for me|എനിക്ക് യോജിച്ച പദ്ധതികൾ")} ↗
          </a>
        </aside>
      </main>
      <footer>
        <div className="wrap">
          <b>
            {t("Sadharan Janatha Party · Kerala|സാധാരണ ജനതാ പാർട്ടി · കേരളം")}
          </b>
          <p>{notice()}</p>
        </div>
      </footer>
      {detail !== null && (
        <Dialog
          label={d ? badge(detail) : "SJP · Kerala"}
          close={t("Close|അടയ്ക്കുക")}
          onClose={() => setDetail(null)}
        >
          {d ? (
            <>
              <h2>{t(d[1])}</h2>
              <p>{t(d[2])}</p>
              <h3>{t("Who can apply?|ആർക്കൊക്കെ അപേക്ഷിക്കാം?")}</h3>
              <p>{t(d[4])}</p>
              <h3>
                {t("Documents and application steps|രേഖകളും അപേക്ഷാ ഘട്ടങ്ങളും")}
              </h3>
              <ol>
                {d.slice(5).map((x, j) => (
                  <li key={j}>{t(x)}</li>
                ))}
              </ol>
              <a
                className="primary"
                target="_blank"
                rel="noopener"
                href={"https://" + d[3]}
              >
                {t("Official website|ഔദ്യോഗിക വെബ്സൈറ്റ്")} ↗
              </a>
              <p>{d[3].split("/")[0]}</p>
              <small>{notice()}</small>
            </>
          ) : (
            <>
              <h2>{t("Sadharan Janatha Party|സാധാരണ ജനതാ പാർട്ടി")}</h2>
              <p>
                {t(
                  "SJP Kerala is independent of other political parties. We explain central government schemes in Malayalam and English. This is a party initiative, not a government portal. Bookmarks stay in your browser.|എസ്‌ജെപി കേരളം മറ്റ് രാഷ്ട്രീയ പാർട്ടികളിൽ നിന്ന് സ്വതന്ത്രമാണ്. കേന്ദ്ര പദ്ധതികൾ മലയാളത്തിലും ഇംഗ്ലീഷിലും വിശദീകരിക്കുന്ന ഈ പാർട്ടി സംരംഭം സർക്കാർ പോർട്ടൽ അല്ല. ബുക്ക്മാർക്കുകൾ നിങ്ങളുടെ ബ്രൗസറിൽ മാത്രം സൂക്ഷിക്കുന്നു.",
                )}
              </p>
              <p>{notice()}</p>
            </>
          )}
        </Dialog>
      )}
    </>
  );
}
createRoot(document.getElementById("app")).render(<App />);
