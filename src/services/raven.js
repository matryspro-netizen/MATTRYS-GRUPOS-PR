const fs = require("fs");
const { DocumentStore } = require("ravendb");

let store;
async function connectToRaven() {
  const url = process.env.RAVEN_URL;
  const database = process.env.RAVEN_DATABASE;
  const certPath = process.env.RAVEN_CERT_PATH;
  if (!url || !database || !certPath || !fs.existsSync(certPath)) {
    throw new Error("Configuração incompleta. Veja README.md e .env.example.");
  }
  const certificate = fs.readFileSync(certPath);
  store = new DocumentStore(url, database, {
    certificate,
    password: process.env.RAVEN_CERT_PASSWORD || ""
  });
  store.initialize();
  const session = store.openSession();
  await session.load("mattrys:health");
  session.dispose();
  return store;
}
function getStore() {
  if (!store) throw new Error("RavenDB ainda não foi inicializado.");
  return store;
}
module.exports = { connectToRaven, getStore };
