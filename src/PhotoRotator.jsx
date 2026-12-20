import React, { useEffect, useState } from "react";
const photos = [
  [7973205, "Two students walking together|ഒരുമിച്ച് നടക്കുന്ന വിദ്യാർത്ഥികൾ"],
  [4489702, "A mechanic working on a car|കാർ നന്നാക്കുന്ന മെക്കാനിക്ക്"],
  [3184360, "Colleagues working together|ഒരുമിച്ച് ജോലി ചെയ്യുന്ന സഹപ്രവർത്തകർ"],
  [1181690, "A professional at her desk|ഓഫീസിൽ ജോലി ചെയ്യുന്ന യുവതി"],
  [267885, "Graduates celebrating|ബിരുദം നേടിയവരുടെ ആഘോഷം"],
];
const captions = [
  "From campus to work|ക്യാമ്പസിൽ നിന്ന് ജോലിയിലേക്ക്",
  "Skilled trades|സാങ്കേതിക ജോലികൾ",
  "Working together|ടീം വർക്ക്",
  "Office careers|ഓഫീസ് ജോലികൾ",
  "After graduation|ബിരുദത്തിന് ശേഷം",
];
export default function PhotoRotator({ t, blocked }) {
  const [index, show] = useState(0);
  const [paused, pause] = useState(
    () =>
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || false,
  );
  const [hidden, hide] = useState(document.hidden);
  useEffect(() => {
    const change = () => hide(document.hidden);
    document.addEventListener("visibilitychange", change);
    return () => document.removeEventListener("visibilitychange", change);
  }, []);
  useEffect(() => {
    if (paused || blocked || hidden) return;
    const timer = setTimeout(() => show((i) => (i + 1) % photos.length), 5000);
    return () => clearTimeout(timer);
  }, [paused, hidden, blocked, index]);
  return (
    <div
      className="rotator"
      role="region"
      aria-label={t("Career photos|തൊഴിൽ ചിത്രങ്ങൾ")}
    >
      <div className="prints">
        <div className="print">
          <div className="exposure">
            {photos.map(([id, alt], i) => (
              <img
                key={id}
                className={i === index ? "current" : ""}
                src={"/" + id + ".jpg"}
                alt={t(alt)}
                aria-hidden={i !== index}
                fetchPriority={i === 0 ? "high" : "low"}
              />
            ))}
          </div>
          <div className="caption">
            <span key={index}>{t(captions[index])}</span>
            <small>{String(index + 1).padStart(2, "0")} / 05</small>
          </div>
        </div>
      </div>
      <div className="photoControls">
        <button
          aria-label={t("Previous photo|മുമ്പത്തെ ചിത്രം")}
          onClick={() => show((index + 4) % 5)}
        >
          ‹
        </button>
        <div className="negatives">
          {photos.map(([id, alt], i) => (
            <button
              key={id}
              aria-label={t(alt)}
              title={t(captions[i])}
              aria-pressed={index === i}
              onClick={() => show(i)}
              style={{ backgroundImage: "url(/" + id + ".jpg)" }}
            />
          ))}
        </div>
        <button
          aria-label={t("Next photo|അടുത്ത ചിത്രം")}
          onClick={() => show((index + 1) % 5)}
        >
          ›
        </button>
        <button onClick={() => pause(!paused)}>
          {t(paused ? "Play|തുടരുക" : "Pause|നിർത്തുക")}
        </button>
      </div>
    </div>
  );
}
