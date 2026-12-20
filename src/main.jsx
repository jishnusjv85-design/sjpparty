import SocialService from "./SocialService";
import Login from "./Login";
const pictures = [
  264636, 3184165, 1595104, 106399, 4386466, 8106674, 266896, 3768131, 585419,
];
import { Employment, policy } from "./Employment";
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
const mark = icon("M6 3h12v18l-6-4-6 4Z");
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
  const [showPolicy, setPolicy] = useState(false);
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
  useEffect(() => {
    if (
      !window.IntersectionObserver ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("entered");
            observer.unobserve(entry.target);
          }
      },
      { threshold: 0.06 },
    );
    document
      .querySelectorAll(".students,article,aside,.communityIntro,.serviceAreas")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [cat, saved, stars, ml]);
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
        {t(categories[k])}
      </span>
    );
  }
  function notice() {
    return t(
      "Independent information service. SJPP does not process government scheme applications or guarantee approval. Confirm current rules with the official provider. Never share an OTP or PIN with anyone.|സ്വതന്ത്ര വിവരസേവനം. എസ്‌ജെപിപി സർക്കാർ പദ്ധതികളുടെ അപേക്ഷകൾ സ്വീകരിക്കുകയോ അംഗീകാരം ഉറപ്പ് നൽകുകയോ ചെയ്യുന്നില്ല. നിലവിലെ വ്യവസ്ഥകൾ ഔദ്യോഗികമായി ഉറപ്പാക്കുക. ഒടിപിയോ പിൻ നമ്പറോ ആരോടും പറയരുത്.",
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
          <img
            className="schemePhoto"
            src={"/" + pictures[i] + ".jpg"}
            alt=""
            loading="lazy"
          />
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
            {t("View guide|വിശദാംശങ്ങൾ")}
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
              {t("Sadharan Janatha Parivar Party|സാധാരണ ജനതാ പരിവാർ പാർട്ടി")}
              <small>{t("KERALA|കേരളം")}</small>
            </span>
          </button>
          <nav>
            <a href="#social-service">{t("Social Service|സാമൂഹ്യ സേവനം")}</a>
            <button onClick={() => browse(false)}>
              {t("Schemes|പദ്ധതികൾ")}
            </button>
            <button onClick={() => about()}>{t("About SJPP|എസ്‌ജെപിപി")}</button>
            <button onClick={() => browse(true)}>
              {mark} {t("Saved|സൂക്ഷിച്ചവ")}{" "}
              <span id="count">{stars.length || ""}</span>
            </button>
          </nav>
          <div className="tools">
            <Login t={t} />
            <button
              type="button"
              className="switchLang"
              aria-label={ml ? "Switch to English" : "മലയാളത്തിലേക്ക് മാറുക"}
              title={ml ? "English" : "മലയാളം"}
              onClick={() => setMl(ml ? 0 : 1)}
            >
              {ml ? "E" : "M"}
            </button>
          </div>
        </header>
      </div>
      <Employment t={t} Dialog={Dialog} />
      <section
        id="students"
        className="wrap students"
        aria-labelledby="student-title"
      >
        <img src="/classroom.jpg" alt="" loading="lazy" />
        <div>
          <div className="eyebrow">{t("Ages 10 to 18|10 മുതൽ 18 വയസ്സ്")}</div>
          <h2 id="student-title">
            {t("Student Welfare Program|വിദ്യാർത്ഥി ക്ഷേമ പദ്ധതി")}
          </h2>
          <p>
            {t(
              "Students and parents can contact SJPP Kerala about the programme. No employment registration is needed.|പദ്ധതിയെക്കുറിച്ച് വിദ്യാർത്ഥികൾക്കും രക്ഷിതാക്കൾക്കും എസ്‌ജെപിപി കേരളയുമായി ബന്ധപ്പെടാം. തൊഴിൽ പദ്ധതിയിൽ രജിസ്റ്റർ ചെയ്യേണ്ടതില്ല.",
            )}
          </p>
          <a
            className="link studentEnquiry"
            target="_blank"
            rel="noopener noreferrer"
            href={
              "https://wa.me/918075005115?text=" +
              encodeURIComponent(
                t(
                  "Hello, could you tell me about the Student Welfare Program?|വിദ്യാർത്ഥി ക്ഷേമ പദ്ധതിയെക്കുറിച്ച് അറിയാൻ ആഗ്രഹിക്കുന്നു.",
                ),
              )
            }
          >
            {t(
              "Ask about student welfare|വിദ്യാർത്ഥി ക്ഷേമ പദ്ധതിയെക്കുറിച്ച് അന്വേഷിക്കുക",
            )}
          </a>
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
            {t("All schemes on myScheme|myScheme ൽ എല്ലാ പദ്ധതികളും")}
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
                {t("Show all guides|എല്ലാം കാണുക")}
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
            {t("Find schemes for me|എനിക്ക് യോജിച്ച പദ്ധതികൾ")}
          </a>
        </aside>
      </main>
      <SocialService t={t} />
      <a
        className="wa"
        href="https://wa.me/918075005115"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("Chat with SJPP on WhatsApp|വാട്സ്ആപ്പിൽ ബന്ധപ്പെടുക")}
      >
        <svg viewBox="0 0 32 32" aria-hidden="true">
          <path
            d="M5 23A13 13 0 1 1 10 27L3 29Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <path
            fill="currentColor"
            d="M11 8c-1 0-3 2-3 4 0 4 7 12 13 12 2 0 4-2 4-4l-5-2-2 2q-4-2-6-6l2-2-2-4Z"
          />
        </svg>
      </a>
      <footer>
        <div className="wrap">
          <div className="footerGrid">
            <div>
              <strong>
                {t(
                  "Sadharan Janatha Parivar Party, Kerala|സാധാരണ ജനതാ പരിവാർ പാർട്ടി, കേരളം",
                )}
              </strong>
              <p>{notice()}</p>
            </div>
            <div>
              <strong>{t("Quick links|പ്രധാന ലിങ്കുകൾ")}</strong>
              <a href="#employment">{t("Employment Program|തൊഴിൽ പദ്ധതി")}</a>
              <a href="#social-service">{t("Social Service|സാമൂഹ്യ സേവനം")}</a>
              <a href="#students">
                {t("Student Welfare Program|വിദ്യാർത്ഥി ക്ഷേമ പദ്ധതി")}
              </a>
              <button onClick={() => browse(false)}>
                {t("Government schemes|സർക്കാർ പദ്ധതികൾ")}
              </button>
              <button onClick={about}>
                {t("About SJPP|എസ്‌ജെപിപിയെ കുറിച്ച്")}
              </button>
            </div>
            <div>
              <strong>{t("Contact us|ബന്ധപ്പെടുക")}</strong>
              <a
                href="https://wa.me/918075005115"
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
                <br />
                +91 80750 05115
              </a>
              <button onClick={() => setPolicy(true)}>
                {t("Terms and Privacy Policy|നിബന്ധനകളും സ്വകാര്യതാ നയവും")}
              </button>
            </div>
          </div>
          <div className="copyright">
            <span>
              © {new Date().getFullYear()} SJPP Kerala.{" "}
              {t("All rights reserved.|എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം.")}
            </span>
            <a href="#top">{t("Back to top|മുകളിലേക്ക്")}</a>
          </div>
        </div>
      </footer>
      {showPolicy && (
        <Dialog
          label={t("Employment Program|തൊഴിൽ പദ്ധതി")}
          close={t("Close|അടയ്ക്കുക")}
          onClose={() => setPolicy(false)}
        >
          <h2>{t("Terms and Privacy Policy|നിബന്ധനകളും സ്വകാര്യതാ നയവും")}</h2>
          <p>{t(policy)}</p>
        </Dialog>
      )}
      {detail !== null && (
        <Dialog
          label={d ? badge(detail) : "SJPP, Kerala"}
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
                {t("Official website|ഔദ്യോഗിക വെബ്സൈറ്റ്")}
              </a>
              <p>{d[3].split("/")[0]}</p>
              <div className="moreSources">
                {detail === 3 && (
                  <a
                    className="link"
                    href="https://pmaymis.gov.in/PMAYMIS2_2024/PDF/UserManual/BeneficairyApplication_for_SoP_27_12_24.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t(
                      "Official application manual (PDF)|ഔദ്യോഗിക അപേക്ഷാ സഹായി (PDF)",
                    )}
                  </a>
                )}
                {detail === 0 && (
                  <a
                    className="link"
                    href="https://www.jansamarth.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("JanSamarth loan portal|ജൻസമർഥ് വായ്പാ പോർട്ടൽ")}
                  </a>
                )}
                <a
                  className="link"
                  href="https://www.myscheme.gov.in/find-scheme"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t(
                    "Check eligibility on myScheme|myScheme വഴി യോഗ്യത പരിശോധിക്കുക",
                  )}
                </a>
              </div>
              <small>{notice()}</small>
            </>
          ) : (
            <>
              <h2>
                {t("Sadharan Janatha Parivar Party|സാധാരണ ജനതാ പരിവാർ പാർട്ടി")}
              </h2>
              <p>
                {t(
                  "SJPP Kerala is independent of other political parties. We explain central government schemes in Malayalam and English. This is a party initiative, not a government portal. Bookmarks stay in your browser.|എസ്‌ജെപിപി കേരളം മറ്റ് രാഷ്ട്രീയ പാർട്ടികളിൽ നിന്ന് സ്വതന്ത്രമാണ്. കേന്ദ്ര പദ്ധതികൾ മലയാളത്തിലും ഇംഗ്ലീഷിലും വിശദീകരിക്കുന്ന ഈ പാർട്ടി സംരംഭം സർക്കാർ പോർട്ടൽ അല്ല. ബുക്ക്മാർക്കുകൾ നിങ്ങളുടെ ബ്രൗസറിൽ മാത്രം സൂക്ഷിക്കുന്നു.",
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
