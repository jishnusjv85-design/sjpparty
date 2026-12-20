CREATE TABLE admin_limits (bucket TEXT PRIMARY KEY NOT NULL, count INTEGER NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE admin_sessions (token TEXT PRIMARY KEY NOT NULL, expires INTEGER NOT NULL);
