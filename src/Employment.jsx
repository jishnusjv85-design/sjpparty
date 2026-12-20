import PhotoRotator from "./PhotoRotator";
import React, { useEffect, useState, useRef } from "react";
import {
  districts,
  normalize,
  invalid,
  emailOK,
  phoneOK,
  adultCutoff,
} from "./validation";
const fields = {
  name: "Full name|പൂർണ്ണ പേര്",
  email: "Email|ഇമെയിൽ",
  phone: "Mobile|മൊബൈൽ",
  dob: "Date of birth (18+)|ജനനത്തീയതി (18+)",
  district: "District|ജില്ല",
  qualification: "Qualification|വിദ്യാഭ്യാസ യോഗ്യത",
  skills: "Skills / job interest|കഴിവുകൾ / ജോലി താൽപര്യങ്ങൾ",
};
const errors = {
  name: "Enter your full name using letters.|പൂർണ്ണ പേര് അക്ഷരങ്ങളിൽ നൽകുക.",
  email: "Enter a valid email address.|ശരിയായ ഇമെയിൽ വിലാസം നൽകുക.",
  phone: "Enter a 10-digit Indian mobile number.|10 അക്ക ഇന്ത്യൻ മൊബൈൽ നമ്പർ നൽകുക.",
  dob: "Enter a valid date of birth. You must be at least 18 to register.|ശരിയായ ജനനത്തീയതി നൽകുക. രജിസ്റ്റർ ചെയ്യാൻ 18 വയസ്സ് പൂർത്തിയായിരിക്കണം.",
  district: "Select your district.|ജില്ല തിരഞ്ഞെടുക്കുക.",
  qualification:
    "Enter your qualification or type “None”.|യോഗ്യത നൽകുക അല്ലെങ്കിൽ “ഇല്ല” എന്ന് എഴുതുക.",
  skills:
    "Describe your skills or the job you want.|നിങ്ങളുടെ കഴിവുകളോ ആഗ്രഹിക്കുന്ന ജോലിയോ വിവരിക്കുക.",
  resume: "Choose a valid PDF up to 2 MB.|2 MB വരെയുള്ള ശരിയായ PDF തിരഞ്ഞെടുക്കുക.",
  agree:
    "Please accept the Terms and Privacy Policy.|നിബന്ധനകളും സ്വകാര്യതാ നയവും അംഗീകരിക്കുക.",
  duplicate:
    "This email or phone number is already registered.|ഈ ഇമെയിൽ അല്ലെങ്കിൽ ഫോൺ നമ്പർ ഇതിനകം രജിസ്റ്റർ ചെയ്തിട്ടുണ്ട്.",
  missing:
    "Registration not found. Check your ID.|രജിസ്ട്രേഷൻ കണ്ടെത്തിയില്ല. ഐഡി പരിശോധിക്കുക.",
  offline:
    "Service unavailable. Please try again.|സേവനം ലഭ്യമല്ല. വീണ്ടും ശ്രമിക്കുക.",
};
export const policy =
  "Registration is free. Support depends on eligibility and does not guarantee a job. SJPP Kerala stores your details and optional resume for profile review, skill matching and placement support. Your email and phone are checked for duplicates. Keep your registration ID private.|രജിസ്ട്രേഷൻ സൗജന്യമാണ്. സഹായം യോഗ്യതയ്ക്ക് വിധേയമാണ്. ജോലി ഉറപ്പില്ല. പ്രൊഫൈൽ പരിശോധനയ്ക്കും അനുയോജ്യമായ ജോലി കണ്ടെത്താനുള്ള സഹായത്തിനുമായി എസ്‌ജെപിപി കേരളം വിവരങ്ങളും നൽകിയ റെസ്യൂമെയും സൂക്ഷിക്കുന്നു. ഇമെയിലും ഫോണും മുമ്പ് ഉപയോഗിച്ചിട്ടുണ്ടോ എന്ന് പരിശോധിക്കും. ഐഡി രഹസ്യമായി സൂക്ഷിക്കുക.";
const label = "SJPP Kerala Employment Program|എസ്‌ജെപിപി കേരള തൊഴിൽ പദ്ധതി";
const register = "Register for Free|സൗജന്യമായി രജിസ്റ്റർ ചെയ്യൂ";
const status = "Check status|നില പരിശോധിക്കുക";
const idLabel = "Registration ID|രജിസ്ട്രേഷൻ ഐഡി";
export async function request(path, data, signal) {
  const isForm = data instanceof FormData;
  const r = await fetch("/api/" + path, {
    method: "POST",
    signal,
    headers: {
      "X-SJP": "1",
      ...(!isForm && { "Content-Type": "application/json" }),
    },
    body: isForm ? data : JSON.stringify(data),
  });
  const result = await r.json();
  if (!r.ok) throw new Error(result.error || "offline");
  return result;
}
export function Employment({ t, Dialog }) {
  const [mode, set] = useState(null);
  return (
    <>
      <section className="hero" id="employment">
        <div className="wrap">
          <div className="intro">
            <div className="eyebrow">{t(label)}</div>
            <h1>
              <span className="saffron">{t("No Degree?|ഡിഗ്രിയില്ലേ?")}</span>
              <br />
              <span className="white">{t("No Problem.|സാരമില്ല.")}</span>{" "}
              <em>{t("Find Your Job.|ചേരുന്ന ജോലി തേടാം.")}</em>
            </h1>
            <p>
              {t(
                "Still studying? Looking for your first job? If you’re 18 or older, tell us what you can do. We’ll help you explore jobs that fit your skills and interests. No formal education or experience required.|18 വയസ്സ് തികഞ്ഞ ആർക്കും രജിസ്റ്റർ ചെയ്യാം. പഠനം തുടരുന്നവർക്കും ആദ്യമായി ജോലി തേടുന്നവർക്കും സ്വാഗതം. ഔപചാരിക വിദ്യാഭ്യാസമോ പ്രവൃത്തിപരിചയമോ നിർബന്ധമില്ല. നിങ്ങളുടെ കഴിവിനും താൽപര്യത്തിനും ചേരുന്ന ജോലി കണ്ടെത്താൻ ഞങ്ങൾ സഹായിക്കാം.",
              )}
            </p>
            <div className="actions">
              <button className="primary" onClick={() => set("register")}>
                {t(register)}
              </button>
              <button className="link" onClick={() => set("status")}>
                {t(
                  "Already registered? Check status|രജിസ്റ്റർ ചെയ്തിട്ടുണ്ടോ? നില പരിശോധിക്കുക",
                )}
              </button>
            </div>
            <small>
              {t(
                "We aim to help you find work in 6 to 12 months. Placement isn’t guaranteed.|6 മുതൽ 12 മാസത്തിനുള്ളിൽ ജോലി കണ്ടെത്താൻ സഹായിക്കുകയാണ് ലക്ഷ്യം. ജോലി ഉറപ്പുനൽകുന്നില്ല.",
              )}
            </small>
          </div>
          <PhotoRotator t={t} blocked={!!mode} />
        </div>
      </section>
      {mode && (
        <Dialog
          label={t(label)}
          close={t("Close|അടയ്ക്കുക")}
          onClose={() => set(null)}
        >
          {import.meta.env.SJPP_OFFLINE ? (
            <>
              <p>
                {t(
                  "Registration and status checks are currently unavailable on this site. Please try again later.|ഈ സൈറ്റിൽ ഇപ്പോൾ രജിസ്ട്രേഷനും അപേക്ഷയുടെ നില പരിശോധിക്കാനുള്ള സൗകര്യവും ലഭ്യമല്ല. പിന്നീട് ശ്രമിക്കുക.",
                )}
              </p>
              <a
                href={
                  "https://wa.me/918075005115?text=" +
                  encodeURIComponent(
                    t(
                      "Hello SJPP Kerala, how can I join the employment program?|എസ്‌ജെപിപി കേരള തൊഴിൽ പദ്ധതിയിൽ എങ്ങനെ ചേരാം?",
                    ),
                  )
                }
                className="primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("Ask about registration on WhatsApp|വാട്സ്ആപ്പിൽ അന്വേഷിക്കുക")}
              </a>
              <p>
                {t(
                  "Please don’t send your registration ID, résumé or identity documents over chat.|രജിസ്ട്രേഷൻ ഐഡി, റെസ്യൂമെ, തിരിച്ചറിയൽ രേഖകൾ എന്നിവ ചാറ്റിൽ അയക്കരുത്.",
                )}
              </p>
            </>
          ) : (
            <Registration mode={mode} t={t} />
          )}
        </Dialog>
      )}
    </>
  );
}
function Registration({ mode, t }) {
  const lookup = mode === "status";
  const [contact, change] = useState({ email: "", phone: "" }),
    [error, fail] = useState(""),
    [busy, setBusy] = useState(false),
    [result, finish] = useState(null);
  const form = useRef();
  useEffect(() => {
    if (lookup || result || busy) return;
    const v = normalize(contact);
    if (!emailOK(v.email) && !phoneOK(v.phone)) return;
    const abort = new AbortController();
    const timeout = setTimeout(
      () =>
        request("check", contact, abort.signal).catch((e) => {
          if (!abort.signal.aborted)
            fail(e.message === "duplicate" ? "duplicate" : "offline");
        }),
      350,
    );
    return () => {
      clearTimeout(timeout);
      abort.abort();
    };
  }, [contact, busy, result]);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(form.current);
    const file = data.get("resume");
    fail("");
    setBusy(true);
    try {
      if (!lookup) {
        const bad = await invalid(
          Object.fromEntries(data),
          file?.name ? file : null,
        );
        if (bad) {
          form.current.elements[bad].focus();
          fail(bad);
          return;
        }
        if (!file?.name) data.delete("resume");
      }
      const response = lookup
        ? await request("status", { id: data.get("id").trim().toUpperCase() })
        : await request("register", data);
      form.current.closest("dialog").scrollTop = 0;
      finish(response);
    } catch (e) {
      fail(errors[e.message] ? e.message : "offline");
    } finally {
      setBusy(false);
    }
  }
  if (result)
    return (
      <div className="result">
        <h2>
          {t(
            lookup
              ? "Registration status|രജിസ്ട്രേഷൻ നില"
              : "Registration complete|രജിസ്ട്രേഷൻ പൂർത്തിയായി",
          )}
        </h2>
        <p>{t(idLabel)}</p>
        <code>{result.id}</code>
        <p>
          {t(
            "Save this ID privately to check your status later.|പിന്നീട് നില പരിശോധിക്കാൻ ഈ ഐഡി സുരക്ഷിതമായി സൂക്ഷിക്കുക.",
          )}
        </p>
        <ol>
          {[
            "Registered|രജിസ്റ്റർ ചെയ്തു",
            "Profile Review|പ്രൊഫൈൽ പരിശോധന",
            "Skill Matching|കഴിവിന് യോജിച്ച ജോലി കണ്ടെത്തൽ",
            "Placement Support|ജോലി കണ്ടെത്താനുള്ള സഹായം",
          ].map((s, i) => (
            <li
              key={s}
              className={i <= result.stage ? "done" : ""}
              aria-current={i === result.stage ? "step" : undefined}
            >
              {i <= result.stage ? "✓ " : ""}
              {t(s)}
            </li>
          ))}
        </ol>
      </div>
    );
  return (
    <>
      <h2>{t(lookup ? status : register)}</h2>
      {!lookup && (
        <p>
          {t(
            "Email and SMS verification are not active yet. Only the format of your contact details is checked.|ഇമെയിൽ, എസ്എംഎസ് സ്ഥിരീകരണം ഇതുവരെ സജീവമല്ല. വിവരങ്ങളുടെ ഘടന മാത്രമാണ് പരിശോധിക്കുന്നത്.",
          )}
        </p>
      )}
      <form
        className="application"
        ref={form}
        onSubmit={submit}
        noValidate
        onChange={(e) => {
          if (
            error !== "duplicate" ||
            ["email", "phone"].includes(e.target.name)
          )
            fail("");
          if (["email", "phone"].includes(e.target.name))
            change({
              email: form.current.elements.email.value,
              phone: form.current.elements.phone.value,
            });
        }}
      >
        {lookup ? (
          <label className="wide">
            {t(idLabel)}
            <input name="id" required maxLength={40} placeholder="SJP-…" />
          </label>
        ) : (
          <>
            {Object.entries(fields).map(([name, title]) => (
              <label key={name} className={name === "skills" ? "wide" : ""}>
                {t(title)}
                {name === "qualification" && (
                  <small style={{ display: "block" }}>
                    {t(
                      "No formal education? Enter “None”.|ഔപചാരിക വിദ്യാഭ്യാസമില്ലെങ്കിൽ “ഇല്ല” എന്ന് എഴുതുക.",
                    )}
                  </small>
                )}
                {name === "district" ? (
                  <select name={name} required>
                    <option value="">
                      {t("Select district|ജില്ല തിരഞ്ഞെടുക്കുക")}
                    </option>
                    {districts.map((d) => (
                      <option key={d} value={d.split("|")[0]}>
                        {t(d)}
                      </option>
                    ))}
                  </select>
                ) : name === "skills" ? (
                  <textarea name={name} rows={2} required maxLength={600} />
                ) : name === "phone" ? (
                  <span className="phone">
                    +91
                    <input
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      required
                      autoComplete="tel-national"
                    />
                  </span>
                ) : (
                  <input
                    type={{ dob: "date", email: "email" }[name] || "text"}
                    name={name}
                    required
                    placeholder={
                      name === "qualification"
                        ? t(
                            "Student, ITI, degree or none|വിദ്യാർത്ഥി, ഐടിഐ, ബിരുദം, ഇല്ല",
                          )
                        : undefined
                    }
                    max={name === "dob" ? adultCutoff() : undefined}
                    maxLength={
                      { name: 120, email: 254, qualification: 150 }[name]
                    }
                  />
                )}
              </label>
            ))}
            {error === "duplicate" && (
              <strong className="wide error" role="alert">
                {t(errors.duplicate)}
              </strong>
            )}
            <label className="wide">
              {t(
                "Resume (optional, PDF, max 2 MB)|റെസ്യൂമെ (നിർബന്ധമല്ല, PDF, പരമാവധി 2 MB)",
              )}
              <input type="file" name="resume" accept=".pdf,application/pdf" />
            </label>
            <details className="wide">
              <summary>
                {t("Terms and Privacy Policy|നിബന്ധനകളും സ്വകാര്യതാ നയവും")}
              </summary>
              <p>{t(policy)}</p>
            </details>
            <label className="wide consent">
              <input type="checkbox" name="agree" required value="yes" />
              {t(
                "I agree to the Terms and Privacy Policy|നിബന്ധനകളും സ്വകാര്യതാ നയവും ഞാൻ അംഗീകരിക്കുന്നു",
              )}
            </label>
          </>
        )}
        {error && error !== "duplicate" && (
          <strong role="alert" className="wide error">
            {t(errors[error])}
          </strong>
        )}
        <button className="wide primary" disabled={busy}>
          {t(
            busy
              ? "Please wait…|കാത്തിരിക്കുക…"
              : lookup
                ? status
                : "Complete Registration|രജിസ്ട്രേഷൻ പൂർത്തിയാക്കുക",
          )}
        </button>
      </form>
    </>
  );
}
