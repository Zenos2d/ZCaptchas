const start = document.querySelector("#start");
const status = document.querySelector("#status");
const progress = document.querySelector("#progress");

const toHex = bytes =>
  Array.from(new Uint8Array(bytes), byte =>
    byte.toString(16).padStart(2, "0")
  ).join("");

async function mine(prefix, difficulty, deadline) {
  const encoder = new TextEncoder();
  const target = "0".repeat(difficulty);

  for (let nonce = 0; Date.now() < deadline; nonce++) {
    const input = encoder.encode(`${prefix}:${nonce}`);
    const digest = toHex(await crypto.subtle.digest("SHA-256", input));

    if (digest.startsWith(target)) {
      return String(nonce);
    }

    if (nonce % 128 === 0) {
      progress.value = Math.min(0.95, nonce / (nonce + 25000));
      status.textContent = `Searching… ${nonce.toLocaleString()} attempts`;
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  }

  throw new Error("Timed out. Please try again.");
}

start.addEventListener("click", async () => {
  start.disabled = true;
  progress.hidden = false;
  progress.value = 0;

  try {
    status.textContent = "Getting challenge…";

    const challengeResponse = await fetch("/api/challenge", {
      method: "POST"
    });
    const challenge = await challengeResponse.json();

    const nonce = await mine(
      challenge.prefix,
      challenge.difficulty,
      Date.now() + challenge.expiresInMs - 1000
    );

    status.textContent = "Checking proof…";

    const response = await fetch("/api/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: challenge.id, nonce })
    });
    const result = await response.json();

    status.textContent =
      result.message || result.error || "Could not verify.";
    progress.value = result.ok ? 1 : 0;
  } catch (error) {
    status.textContent = error.message || "Something went wrong.";
    progress.value = 0;
  } finally {
    start.disabled = false;
  }
});
