import React, { useEffect, useState, useRef } from "react";
import {
  districts,
  normalize,
  invalid,
  emailOK,
  phoneOK,
  today,
} from "./validation";
const fields = {
  name: "Full name|പൂർണ്ണ പേര്",
  email: "Email|ഇമെയിൽ",
  phone: "Mobile|മൊബൈൽ",
  dob: "Date of birth|ജനനത്തീയതി",
  district: "District|ജില്ല",
  qualification: "Qualification|വിദ്യാഭ്യാസ യോഗ്യത",
  skills: "Skills / job interest|കഴിവുകൾ / ജോലി താൽപര്യങ്ങൾ",
};
const errors = {
  name: "Enter your full name using letters.|പൂർണ്ണ പേര് അക്ഷരങ്ങളിൽ നൽകുക.",
  email: "Enter a valid email address.|ശരിയായ ഇമെയിൽ വിലാസം നൽകുക.",
  phone: "Enter a 10-digit Indian mobile number.|10 അക്ക ഇന്ത്യൻ മൊബൈൽ നമ്പർ നൽകുക.",
  dob: "Enter a valid date of birth before today.|ഇന്നിന് മുമ്പുള്ള ശരിയായ ജനനത്തീയതി നൽകുക.",
  district: "Select your district.|ജില്ല തിരഞ്ഞെടുക്കുക.",
  qualification: "Enter your qualification.|യോഗ്യത നൽകുക.",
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
const label = "EMPLOYMENT PROGRAM|തൊഴിൽ പദ്ധതി";
const register = "Register Now|ഇപ്പോൾ രജിസ്റ്റർ ചെയ്യുക";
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
      <section className="hero">
        <div className="wrap">
          <div className="intro">
            <div className="eyebrow">{t(label)}</div>
            <h1>
              <span className="saffron">
                {t("Register Today.|ഇന്ന് രജിസ്റ്റർ ചെയ്യൂ.")}
              </span>
              <br />
              <span className="white">
                {t("Build Your Career|തൊഴിൽജീവിതം കെട്ടിപ്പടുക്കൂ")}
              </span>{" "}
              <em>{t("in Kerala.|കേരളത്തിൽ.")}</em>
            </h1>
            <p>
              {t(
                "Join the SJPP Kerala Employment Program. Register once, get career guidance and job placement support within 6 months.|എസ്‌ജെപിപി കേരള തൊഴിൽ പദ്ധതിയിൽ ചേരൂ. ഒരിക്കൽ രജിസ്റ്റർ ചെയ്യൂ, 6 മാസത്തിനുള്ളിൽ കരിയർ മാർഗനിർദേശവും ജോലി കണ്ടെത്താനുള്ള സഹായവും നേടൂ.",
              )}
            </p>
            <div className="points">
              {[
                "Free registration|സൗജന്യ രജിസ്ട്രേഷൻ",
                "Verified by email and phone|ഇമെയിലും ഫോണും വഴി സ്ഥിരീകരണം",
                "6 months of support|6 മാസത്തെ പിന്തുണ",
              ].map((x) => (
                <span key={x}>{t(x)}</span>
              ))}
            </div>
            <div className="actions">
              <button className="primary" onClick={() => set("register")}>
                {t(register)} →
              </button>
              <button className="link" onClick={() => set("status")}>
                {t(
                  "Already registered? Check status|രജിസ്റ്റർ ചെയ്തിട്ടുണ്ടോ? നില പരിശോധിക്കുക",
                )}
              </button>
            </div>
            <small>
              {t(
                "Placement support is subject to eligibility and program terms.|ജോലി ലഭിക്കാനുള്ള പിന്തുണ യോഗ്യതയ്ക്കും പദ്ധതി നിബന്ധനകൾക്കും വിധേയമാണ്.",
              )}
            </small>
          </div>
        </div>
      </section>
      {mode && (
        <Dialog
          label={t(label)}
          close={t("Close|അടയ്ക്കുക")}
          onClose={() => set(null)}
        >
          <Registration mode={mode} t={t} />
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
            "Placement Support (Month 6)|ജോലിക്കുള്ള സഹായം (ആറാം മാസം)",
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
                    max={name === "dob" ? today() : undefined}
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
              <p>
                {t(
                  "Registration is free. Support depends on eligibility and does not guarantee a job. SJPP Kerala stores your details and optional resume for profile review, skill matching and placement support. Your email and phone are checked for duplicates. Keep your registration ID private.|രജിസ്ട്രേഷൻ സൗജന്യമാണ്. സഹായം യോഗ്യതയ്ക്ക് വിധേയമാണ്. ജോലി ഉറപ്പില്ല. പ്രൊഫൈൽ പരിശോധനയ്ക്കും അനുയോജ്യമായ ജോലി കണ്ടെത്താനുള്ള സഹായത്തിനുമായി എസ്‌ജെപിപി കേരളം വിവരങ്ങളും നൽകിയ റെസ്യൂമെയും സൂക്ഷിക്കുന്നു. ഇമെയിലും ഫോണും മുമ്പ് ഉപയോഗിച്ചിട്ടുണ്ടോ എന്ന് പരിശോധിക്കും. ഐഡി രഹസ്യമായി സൂക്ഷിക്കുക.",
                )}
              </p>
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
