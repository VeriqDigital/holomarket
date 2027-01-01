import type { Submission } from "./request.ts";
import { cardQuantity } from "./model.ts";

export type DeliverySettings = { from: string; to: string; apiKey: string };
export type Delivery = (submission: Submission, reference: string, timestamp: string, key: string) => Promise<boolean>;

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

export function merchantMessage(settings: DeliverySettings, submission: Submission, reference: string, timestamp: string) {
  const { contact, compensation, type } = submission;
  const lines = [
    "Holo Market seller submission " + reference,
    "Submitted (device time, UTC): " + timestamp,
    "Type: " + (type === "csv" ? "Collection CSV attached" : "Manual card list"),
    "",
    "Name: " + contact.firstName + " " + contact.lastName,
    "Email: " + (contact.email || "Not provided"),
    "Phone: " + (contact.phone || "Not provided"),
    "Preferred contact: " + (contact.preferred || (contact.email && contact.phone ? "Either" : contact.email ? "Email" : "Phone")),
    "Compensation preference: " + compensation,
    "Collection notes: " + (contact.notes || "None"),
  ];
  if (type === "manual") {
    submission.cards.forEach((card, index) => {
      lines.push("", (index + 1) + ". " + card.name + " (" + card.type + ") × " + cardQuantity(card));
      lines.push("Game: " + (card.game || "Unknown") + " | Set: " + (card.setName || "Unknown") + " | Number: " + (card.cardNumber || "Unknown"));
      if (card.releaseYear) lines.push("Year: " + card.releaseYear);
      if (card.language) lines.push("Language: " + card.language);
      if (card.type === "raw") {
        lines.push("Condition: " + card.condition);
        if (card.finish) lines.push("Finish: " + card.finish);
      } else {
        lines.push("Grader: " + (card.otherCompany || card.company) + " | Grade: " + card.grade);
        if (card.certification) lines.push("Certification: " + card.certification);
      }
      if (card.notes) lines.push("Card notes: " + card.notes);
    });
  }
  const text = lines.join("\n");
  return {
    from: settings.from,
    to: [settings.to],
    ...(contact.email ? { reply_to: contact.email } : {}),
    subject: "Holo Market | Seller submission " + reference,
    text,
    html: '<div style="font-family:Arial,sans-serif;white-space:pre-wrap;overflow-wrap:anywhere">' + escapeHtml(text) + "</div>",
    ...(type === "csv" ? { attachments: [{ filename: "collection.csv", content: submission.attachment.toString("base64"), content_type: "text/csv" }] } : {}),
  };
}

export function resendDelivery(settings: DeliverySettings, send: typeof fetch = fetch): Delivery {
  return async (submission, reference, timestamp, key) => {
    const response = await send("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + settings.apiKey,
        "Content-Type": "application/json",
        "Idempotency-Key": "seller/" + key,
      },
      body: JSON.stringify(merchantMessage(settings, submission, reference, timestamp)),
      signal: AbortSignal.timeout(8000),
      redirect: "error",
      cache: "no-store",
    });
    if (!response.ok) return false;
    const result = await response.json();
    return typeof result?.id === "string" && !!result.id.trim();
  };
}
