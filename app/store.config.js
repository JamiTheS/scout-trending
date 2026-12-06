// Fiche App Store, envoyée par : npx eas-cli@latest metadata:push
// Le texte est dans store.config.json. Les coordonnées de contact pour Apple restent
// hors du dépôt public : copie store.contact.example.json en store.contact.json et remplis-le.
const fs = require('fs');
const config = require('./store.config.json');

if (fs.existsSync(`${__dirname}/store.contact.json`)) {
  Object.assign(config.apple.review, require('./store.contact.json'));
} else {
  // Sans contact, Apple refuse la section « vérification » : elle se remplit alors dans App Store Connect.
  delete config.apple.review;
}

module.exports = config;
