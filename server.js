const express = require("express");
const crypto = require("node:crypto");

const app = express();
const challenges = new Map();
const TTL_MS = 60_000;
const DIFFICULTY = 4;

app.use(express.json({ limit: "2kb" }));
app.use(express.static("public"));

app.post("/api/challenge", (_req, res) => {
  const id = crypto.randomBytes(16).toString("hex");
  const prefix = crypto.randomBytes(16).toString("hex");

  challenges.set(id, {
    prefix,
    expires: Date.now() + TTL_MS
  });

  res.json({ id, prefix, difficulty: DIFFICULTY, expiresInMs: TTL_MS });
});

app.post("/api/verify", (req, res) => {
  const { id, nonce } = req.body || {};

  if (
    typeof id !== "string" ||
    typeof nonce !== "string" ||
    nonce.length > 80
  ) {
    return res.status(400).json({ ok: false, error: "Invalid answer." });
  }

  const challenge = challenges.get(id);
  challenges.delete(id); // One attempt per challenge.

  if (!challenge || challenge.expires < Date.now()) {
    return res.status(400).json({
      ok: false,
      error: "Challenge expired. Try again."
    });
  }

  const digest = crypto
    .createHash("sha256")
    .update(`${challenge.prefix}:${nonce}`)
    .digest("hex");

  if (!digest.startsWith("0".repeat(DIFFICULTY))) {
    return res.status(400).json({
      ok: false,
      error: "Proof was not valid."
    });
  }

  res.json({ ok: true, message: "Proof verified." });
});

app.listen(process.env.PORT || 3000, () => {
  console.log("Speed CAPTCHA demo ready on port 3000");
});
