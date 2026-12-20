export const districts =
  "Alappuzha|ആലപ്പുഴ,Ernakulam|എറണാകുളം,Idukki|ഇടുക്കി,Kannur|കണ്ണൂർ,Kasaragod|കാസർഗോഡ്,Kollam|കൊല്ലം,Kottayam|കോട്ടയം,Kozhikode|കോഴിക്കോട്,Malappuram|മലപ്പുറം,Palakkad|പാലക്കാട്,Pathanamthitta|പത്തനംതിട്ട,Thiruvananthapuram|തിരുവനന്തപുരം,Thrissur|തൃശ്ശൂർ,Wayanad|വയനാട്".split(
    ",",
  );
export const normalize = (data) => ({
  ...data,
  email: String(data.email || "")
    .trim()
    .toLowerCase(),
  phone:
    "+91" +
    String(data.phone || "")
      .trim()
      .replace(/^\+91/, ""),
});
export const emailOK = (s) =>
  s.length <= 254 &&
  /^[^@\s.]+(?:\.[^@\s.]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(
    s,
  );
export const phoneOK = (s) => /^\+91[6-9]\d{9}$/.test(s);
export const today = () =>
  new Date(Date.now() + 19800000).toISOString().slice(0, 10);
export function adultCutoff(date = today()) {
  const year = Number(date.slice(0, 4)) - 18;
  const md = date.slice(4);
  return year + (md === "-02-29" ? "-02-28" : md);
}
export async function invalid(raw, file) {
  const v = normalize(raw);
  const text = (s, n) =>
    typeof s === "string" &&
    s.trim().length >= 2 &&
    s.length <= n &&
    /[\p{L}\d]/u.test(s);
  if (
    !text(v.name, 120) ||
    !/^\p{L}[\p{L}\p{M}\p{Zs}\u200c\u200d.’'-]*$/u.test(v.name.trim())
  )
    return "name";
  if (!emailOK(v.email)) return "email";
  if (!phoneOK(v.phone)) return "phone";
  if (
    !/^\d{4}-\d\d-\d\d$/.test(v.dob) ||
    !Number.isFinite(Date.parse(v.dob)) ||
    new Date(v.dob).toISOString().slice(0, 10) !== v.dob ||
    v.dob < "1900-01-01" ||
    v.dob > adultCutoff()
  )
    return "dob";
  if (!districts.some((x) => x.split("|")[0] === v.district)) return "district";
  if (!text(v.qualification, 150)) return "qualification";
  if (!text(v.skills, 600)) return "skills";
  if (
    file &&
    (!/\.pdf$/i.test(file.name) ||
      file.size > 2097152 ||
      file.type !== "application/pdf" ||
      (await file.slice(0, 5).text()) !== "%PDF-" ||
      !(await file.slice(-1024).text()).includes("%%EOF"))
  )
    return "resume";
  if (v.agree !== "yes") return "agree";
}
