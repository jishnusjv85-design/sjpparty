import React from "react";
const areas = [
  [
    "Food and essentials|ഭക്ഷണവും അവശ്യസാധനങ്ങളും",
    "Help organise a community meal or pack groceries for families who need them.|സമൂഹ അടുക്കളയിൽ ഭക്ഷണം തയ്യാറാക്കാനും ആവശ്യക്കാരായ കുടുംബങ്ങൾക്ക് പലവ്യഞ്ജനങ്ങൾ കിറ്റുകളാക്കാനും സഹായിക്കാം.",
  ],
  [
    "School supplies|പഠനോപകരണങ്ങൾ",
    "Collect notebooks, school bags and stationery for students in your neighbourhood.|നിങ്ങളുടെ നാട്ടിലെ വിദ്യാർത്ഥികൾക്കായി നോട്ടുപുസ്തകങ്ങളും സ്കൂൾ ബാഗുകളും മറ്റു പഠനോപകരണങ്ങളും ശേഖരിക്കാം.",
  ],
  [
    "Support for older neighbours|മുതിർന്നവർക്ക് കൈത്താങ്ങ്",
    "Offer to read a government notice, find a scheme or accompany someone to a service centre.|സർക്കാർ അറിയിപ്പുകൾ വായിച്ചുകൊടുക്കാം, അനുയോജ്യമായ പദ്ധതികൾ കണ്ടെത്താം, സേവനകേന്ദ്രത്തിൽ ഒപ്പം പോകാം.",
  ],
  [
    "Community cleanups|ശുചീകരണം",
    "Bring neighbours together to clean a public space with the local authority’s guidance.|തദ്ദേശ സ്ഥാപനത്തിന്റെ നിർദേശപ്രകാരം പൊതുസ്ഥലങ്ങൾ വൃത്തിയാക്കാൻ നാട്ടുകാരെ ഒരുമിപ്പിക്കാം.",
  ],
];
export default function SocialService({ t }) {
  return (
    <section
      id="social-service"
      aria-labelledby="service-title"
      className="community"
    >
      <div className="wrap">
        <div className="communityIntro">
          <div>
            <h2 id="service-title">{t("Social Service|സാമൂഹ്യ സേവനം")}</h2>
            <p>
              {t(
                "Sadharan Janatha Parivar Party Kerala takes part in local charity and community work. If you need help or want to volunteer, tell us your district and what you have in mind.|സാധാരണ ജനതാ പരിവാർ പാർട്ടി കേരളം പ്രാദേശിക ജീവകാരുണ്യ പ്രവർത്തനങ്ങളിലും സാമൂഹ്യ സേവനത്തിലും പങ്കാളിയാണ്. സഹായം ആവശ്യമുണ്ടെങ്കിൽ അല്ലെങ്കിൽ സന്നദ്ധപ്രവർത്തനത്തിൽ ചേരാൻ താൽപര്യമുണ്ടെങ്കിൽ നിങ്ങളുടെ ജില്ലയും ആവശ്യവും അറിയിക്കുക.",
              )}
            </p>
            <a
              className="primary"
              href={
                "https://wa.me/918075005115?text=" +
                encodeURIComponent(
                  t(
                    "Hello SJPP Kerala, I’d like to ask about social service in my district.|നമസ്കാരം, എന്റെ ജില്ലയിലെ സാമൂഹ്യ സേവന പ്രവർത്തനങ്ങളെക്കുറിച്ച് അറിയാൻ ആഗ്രഹമുണ്ട്.",
                  ),
                )
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("Contact us on WhatsApp|വാട്സ്ആപ്പിൽ ബന്ധപ്പെടുക")}
            </a>
          </div>
          <img
            src="/community.jpg"
            alt={t(
              "Volunteers packing meals|ഭക്ഷണപ്പൊതികൾ തയ്യാറാക്കുന്ന സന്നദ്ധപ്രവർത്തകർ",
            )}
            loading="lazy"
          />
        </div>
        <div className="serviceAreas">
          {areas.map(([title, body]) => (
            <div key={title}>
              <h3>{t(title)}</h3>
              <p>{t(body)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
