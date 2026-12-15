-- Edit Database Name

USE `pixeltech web`;

-- Edit Feedback Query

SELECT id, client_name, project, review, status, submitted_at, moderated_at
FROM feedback ORDER BY id DESC;

-- Edit Client Messages Query

SELECT id, client_name, email, phone, subject, message, submitted_at
FROM messages ORDER BY id DESC;
