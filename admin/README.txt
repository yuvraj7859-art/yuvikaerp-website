YUVIKA ERP Admin Panel Update

Included files:
- index.html : supplied Admin Panel HTML file
- app.js     : updated JavaScript with REVOKED device Reactivate action

Deployment:
1. Keep a backup of your existing website files first.
2. Upload/replace index.html and app.js in the same folder on your website.
3. Do NOT replace config.js or styles.css. Keep your existing versions.
4. The index.html expects config.js and app.js in the same folder.
5. Sign in using the existing Admin credentials, open the Owner, then Device Installations.

Safety:
- Reactivate is shown only for REVOKED installations.
- It requires a valid Admin session and exact confirmation phrase.
- This action only requests server-side authorization; it does not touch the phone's local database or Google Drive backup.
- Reactivation has not been performed by preparing this ZIP.
