-- Messages from the contact form. Only our own site can reach this database.
CREATE TABLE contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  topic TEXT NOT NULL CHECK (topic IN ('question', 'feature', 'correction', 'other')),
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 80),
  email TEXT NOT NULL CHECK (length(email) BETWEEN 3 AND 200),
  app_url TEXT NOT NULL DEFAULT '' CHECK (
    app_url = '' OR (length(app_url) <= 300 AND (app_url LIKE 'http://%' OR app_url LIKE 'https://%'))
  ),
  message TEXT NOT NULL CHECK (length(message) BETWEEN 10 AND 3000)
);

CREATE INDEX contact_messages_created_at ON contact_messages (created_at);
