CREATE TABLE letters_with_guests (
 id TEXT PRIMARY KEY, sender TEXT REFERENCES users(id),
 recipient TEXT NOT NULL REFERENCES users(id), body TEXT NOT NULL,
 created INTEGER NOT NULL, opens INTEGER NOT NULL, reported INTEGER NOT NULL DEFAULT 0
);
INSERT INTO letters_with_guests(id,sender,recipient,body,created,opens,reported)
 SELECT id,sender,recipient,body,created,opens,reported FROM letters;
DROP TABLE letters;
ALTER TABLE letters_with_guests RENAME TO letters;
CREATE INDEX letters_inbox ON letters(recipient, created DESC);
CREATE INDEX letters_sender ON letters(sender, created);
