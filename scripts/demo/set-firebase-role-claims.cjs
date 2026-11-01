const { initializeApp, applicationDefault } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const PROJECT = "fitconnect-demo-c2d3c";
if (PROJECT !== "fitconnect-demo-c2d3c") throw new Error("DEMO only");
initializeApp({ credential: applicationDefault(), projectId: PROJECT });
(async () => {
  const auth = getAuth(); let token; let n = 0;
  do {
    const page = await auth.listUsers(1000, token);
    for (const u of page.users) {
      await auth.setCustomUserClaims(u.uid, { ...(u.customClaims || {}), role: "authenticated" });
      n++; console.log("claim set", u.uid, u.email);
    }
    token = page.pageToken;
  } while (token);
  console.log("total", n);
})().catch(e => { console.error("ERR", e.code, e.message); process.exit(1); });
