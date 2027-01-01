// Only the isolated browser QA server loads this file. Reject all other outbound requests.
if (process.env.QA_SELLER_FIXTURES !== "1" || process.env.RESEND_API_KEY !== "re_synthetic_qa") {
  throw new Error("Synthetic seller configuration required.");
}
const used = new Set();
const attempts = new Set();
globalThis.fetch = async (url, options) => {
  if (url === "https://synthetic-qa.upstash.io") {
    const [command, , count, key] = JSON.parse(options.body);
    if (options.headers.Authorization !== "Bearer synthetic_redis_token" || command !== "EVAL" ||
        ![1, 2].includes(count) || !key.startsWith("seller:")) throw new Error("Expected synthetic Redis reservation.");
    return Response.json({ result: 1 });
  }
  if (url === "https://challenges.cloudflare.com/turnstile/v0/siteverify") {
    const token = options.body.get("response");
    const success = token.startsWith("synthetic-") && !used.has(token);
    used.add(token);
    return Response.json({ success, hostname: "seller.example.test", action: "seller_submit" });
  }
  if (url === "https://api.resend.com/emails") {
    const message = JSON.parse(options.body);
    if (message.to[0] !== "merchant@example.test" || message.from !== "sender@example.test" ||
        options.headers.Authorization !== "Bearer re_synthetic_qa") throw new Error("Expected synthetic delivery.");
    const key = options.headers["Idempotency-Key"];
    await new Promise(resolve => setTimeout(resolve, 300));
    if (message.text.includes("Retry fixture") && !attempts.has(key)) {
      attempts.add(key);
      return new Response(null, { status: 503 });
    }
    return Response.json({ id: "synthetic-message" });
  }
  throw new Error("Unexpected outbound request in seller QA.");
};
