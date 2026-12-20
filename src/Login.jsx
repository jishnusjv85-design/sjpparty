import React, { useState, useRef, useEffect } from "react";
import { request } from "./Employment";
export default function Login({ t }) {
  const [open, toggle] = useState(false),
    [stage, signIn] = useState(null),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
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
      const response = await request("login", data);
      signIn(response.stage);
    } catch (e) {
      fail(
        e.message === "invalid"
          ? "Check your email and registration ID.|ഇമെയിലും രജിസ്ട്രേഷൻ ഐഡിയും പരിശോധിക്കുക."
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
        {stage === null ? action : t("My status|എന്റെ നില")}
      </button>
      {open && (
        <div className="loginPanel">
          <div className="row">
            <h3>{t("Applicant login|അപേക്ഷക ലോഗിൻ")}</h3>
            <button
              className="close"
              aria-label={t("Close|അടയ്ക്കുക")}
              onClick={() => toggle(false)}
            >
              ×
            </button>
          </div>
          {stage === null ? (
            <form className="application" onSubmit={login}>
              <label className="wide">
                {t("Registered email|രജിസ്റ്റർ ചെയ്ത ഇമെയിൽ")}
                <input
                  autoFocus
                  required
                  type="email"
                  name="email"
                  autoComplete="username"
                  maxLength={254}
                />
              </label>
              <label className="wide">
                {t("Registration ID|രജിസ്ട്രേഷൻ ഐഡി")}
                <input
                  required
                  type="password"
                  name="id"
                  autoComplete="current-password"
                  placeholder="SJP-…"
                  maxLength={50}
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
                    "Placement Support (Month 6)|ജോലിക്കുള്ള സഹായം (ആറാം മാസം)",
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
