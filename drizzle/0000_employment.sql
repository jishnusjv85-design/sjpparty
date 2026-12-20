CREATE TABLE registrations (
 id TEXT PRIMARY KEY NOT NULL,
 email TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK(email=trim(email)),
 phone TEXT NOT NULL UNIQUE CHECK(length(phone)=13 AND substr(phone,1,3)='+91'),
 name TEXT NOT NULL,
 dob TEXT NOT NULL,
 district TEXT NOT NULL,
 qualification TEXT NOT NULL,
 skills TEXT NOT NULL,
 resume_key TEXT,
 consent_version TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 stage INTEGER NOT NULL DEFAULT 0 CHECK(stage BETWEEN 0 AND 3)
);
