# Changelog

## Unreleased

### Changed

- Custom photos in the cloud copy are stored as separate private files, so they no longer count toward the 1.5 MB workspace limit. Unused photos are cleared by later saves, and deleting the cloud copy deletes its photos.
- Loading a cloud copy that does not fit in browser storage now explains the problem and keeps the earlier recovery copy.

### Upgrade notes

- No database migration. The existing `BUCKET` binding is used.
- Older cloud copies still load. Their photos move on the next cloud save. Backups keep photos inside the file, as before.
- Tabs still open on 1.7 cannot load a copy saved by this version until they are reloaded. Rolling the site back to 1.7 has the same effect on those copies.

## 1.7.0

### Fixed

- Accounts sharing a browser no longer see each other's projects or overwrite each other's cloud copy. Browser storage is now per account, and the server rejects requests from a page opened under a different account.
- Profit planner updates and saves as you type.
- Idea parser keeps the price and name when they follow the contents, handles quoted names, and keeps text after a second "including" or "for".
- Prices display as currency ($19.50, $1,200).
- Damaged cloud copies now show an error instead of a blank message.

### Added

- Delete a project, an order, a customer, the cloud copy or the local recovery copy.
- A prompt to attach projects saved before 1.7, or while signed out, to the current account.
- Sign-in link in the cloud and files panels.
- Content Security Policy on the app page.
- `npm test`, `npm run typecheck`, `npm run check` and a GitHub Actions workflow.

### Changed

- Scripts and photos are revalidated instead of downloaded on every visit.
- The main script moved from `index.html` to `frontend/app.js`.
- Unused UI components, helpers, examples and their packages were removed. Remaining packages were upgraded.

### Upgrade notes

- No database migration.
- Browser projects from 1.6 appear in a banner after signing in. Choose "Add to this account" to keep them.
- If the account also has a cloud copy, load it before saving, since 1.7 cannot tell which account the old browser copy belonged to.
- Tabs still open on 1.6 must be reloaded before they can use cloud features.
