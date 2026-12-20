import React, { useState, useRef, useEffect } from "react";
import { request } from "./Employment";
export default function Login({ t }) {
  const [open, toggle] = useState(false),
    [stage, signIn] = useState(null),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
  const [totals, setTotals] = useState(null);
  useEffect(() => {
    if (import.meta.env.SJPP_OFFLINE || !open || stage !== null) return;
    let live = true;
    request("admin-summary", {})
      .then((r) => {
        if (live) setTotals(r.totals);
      })
      .catch(() => {
        if (live) setTotals(null);
      });
    return () => {
      live = false;
    };
  }, [open, stage]);
  const box = useRef(),
    trigger = useRef();
  useEffect(() => {
    if (!open) return;
    function outside(e) {
      if (!box.current.contains(e.target)) toggle(false);
    }
    function escape(e) {
      if (e.key === "Escape") {
        toggle(false);
        trigger.current.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  async function login(e) {
    e.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    wait(true);
    fail("");
    try {
      const applicant =
        /^SJP-[0-9A-F]{32}$/i.test(data.id.trim()) && data.email.includes("@");
      const response = await request(applicant ? "login" : "admin-login", data);
      if (response.totals) setTotals(response.totals);
      else signIn(response.stage);
    } catch (e) {
      fail(
        e.message === "limit"
          ? "Too many attempts. Try again in 10 minutes.|ശ്രമങ്ങൾ കൂടുതലായി. 10 മിനിറ്റ് കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുക."
          : e.message === "invalid"
            ? "Check your login details.|ലോഗിൻ വിവരങ്ങൾ പരിശോധിക്കുക."
            : "Unable to sign in. Try again.|ലോഗിൻ ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കുക.",
      );
    } finally {
      wait(false);
    }
  }
  const action = t("Log in|ലോഗിൻ");
  return (
    <div className="login" ref={box}>
      <button
        ref={trigger}
        className="primary"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="12" cy="7" r="4" />
          <path d="M4 21v-2a8 6 0 0 1 16 0v2" />
        </svg>
        {totals
          ? t("Admin|അഡ്മിൻ")
          : stage === null
            ? action
            : t("My status|എന്റെ നില")}
      </button>
      {open && (
        <div className="loginPanel">
          <div className="row">
            <h3>{totals ? t("Admin overview|അഡ്മിൻ വിവരങ്ങൾ") : action}</h3>
            <button
              className="close"
              aria-label={t("Close|അടയ്ക്കുക")}
              onClick={() => toggle(false)}
            >
              ×
            </button>
          </div>
          {import.meta.env.SJPP_OFFLINE ? (
            <p>
              {t(
                "Login is currently unavailable on this site. Please try again later.|ഈ സൈറ്റിൽ ഇപ്പോൾ ലോഗിൻ ലഭ്യമല്ല. പിന്നീട് ശ്രമിക്കുക.",
              )}
            </p>
          ) : totals ? (
            <div>
              {Object.entries({
                total: "Total registrations|ആകെ രജിസ്ട്രേഷനുകൾ",
                registered: "Registered|രജിസ്റ്റർ ചെയ്തു",
                review: "Profile review|പ്രൊഫൈൽ പരിശോധന",
                matching: "Skill matching|കഴിവുകൾക്ക് അനുയോജ്യമായ ജോലി",
                support: "Placement support|ജോലിക്കുള്ള സഹായം",
              }).map(([key, label]) => (
                <p className="row" key={key}>
                  {t(label)}
                  <strong>{totals[key]}</strong>
                </p>
              ))}
              <button
                className="link"
                disabled={busy}
                onClick={async () => {
                  wait(true);
                  try {
                    await request("admin-logout", {});
                    setTotals(null);
                    fail("");
                  } catch {
                    fail("Logout failed. Retry.|വീണ്ടും ശ്രമിക്കുക.");
                  } finally {
                    wait(false);
                  }
                }}
              >
                {t("Log out|ലോഗൗട്ട്")}
              </button>
              {error && <p role="alert">{t(error)}</p>}
            </div>
          ) : stage === null ? (
            <form className="application" onSubmit={login}>
              <label className="wide">
                {t("Email or admin username|ഇമെയിൽ അല്ലെങ്കിൽ അഡ്മിൻ ഉപയോക്തൃനാമം")}
                <input
                  autoFocus
                  required
                  type="text"
                  name="email"
                  autoComplete="username"
                  maxLength={254}
                />
              </label>
              <label className="wide">
                {t(
                  "Registration ID or admin password|രജിസ്ട്രേഷൻ ഐഡി അല്ലെങ്കിൽ അഡ്മിൻ പാസ്‌വേഡ്",
                )}
                <input
                  required
                  type="password"
                  name="id"
                  autoComplete="current-password"

                  maxLength={256}
                />
              </label>
              {error && (
                <span className="wide error" role="alert">
                  {t(error)}
                </span>
              )}
              <button className="primary wide" disabled={busy}>
                {busy ? t("Please wait…|കാത്തിരിക്കുക…") : action}
              </button>
            </form>
          ) : (
            <>
              <p>{t("Your application status|അപേക്ഷയുടെ നില")}</p>
              <strong>
                {t(
                  [
                    "Registered|രജിസ്റ്റർ ചെയ്തു",
                    "Profile Review|പ്രൊഫൈൽ പരിശോധന",
                    "Skill Matching|കഴിവിന് യോജിച്ച ജോലി കണ്ടെത്തൽ",
                    "Placement Support|ജോലി കണ്ടെത്താനുള്ള സഹായം",
                  ][stage],
                )}
              </strong>
              <hr />
              <button className="link" onClick={() => signIn(null)}>
                {t("Log out|ലോഗൗട്ട്")}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
