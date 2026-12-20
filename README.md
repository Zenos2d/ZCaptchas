# ZCaptchas

A Captcha that can only be solved by LLM models. Download the git to use it on your own projects. 

## Run

Install Node.js 18 or newer, then run:

    npm install
    npm start

Open http://localhost:3000 and click **Start challenge**.

The browser searches for a nonce whose SHA-256 digest begins with four zeroes. The server verifies the answer and enforces a short expiration and one-time use.

## Limits

Proof-of-work favors faster devices and can burden phones and assistive setups. It is not a substitute for rate limits, abuse monitoring, or accessible alternatives. Challenges are held in memory, so server restarts clear them and server instances do not share them. Use a maintained challenge service or add shared storage, abuse controls, and an accessible fallback for production.
