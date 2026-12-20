import { cardQuantity, type SubmissionCard } from "@/lib/seller/model";
import { LocalPhoto } from "./photo-slot";

export function CardSummary({
  card,
  index,
  onEdit,
  onRemove,
}: {
  card: SubmissionCard;
  index: number;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const details = [
    ["Set", card.setName],
    ["Card number", card.cardNumber],
    ["Language", card.language],
    ...(card.releaseYear ? [["Release year", card.releaseYear]] : []),
    ...(card.type === "raw"
      ? [
          ["Condition (provisional)", card.condition],
          ...(card.finish ? [["Finish / variant", card.finish]] : []),
        ]
      : [
          [
            "Company (unverified)",
            card.company === "Other" ? card.otherCompany : card.company,
          ],
          ["Grade (unverified)", card.grade],
          ["Certification (unverified)", card.certification],
        ]),
    ["Quantity", String(cardQuantity(card))],
  ];
  return (
    <article
      className="seller-card-summary"
      aria-labelledby={`card-${card.id}`}
    >
      <div className="seller-section-heading">
        <div>
          <p className="eyebrow">
            Entry {index + 1} ·{" "}
            {card.type === "raw" ? "Raw card" : "Graded card"}
          </p>
          <h3 id={`card-${card.id}`}>{card.name}</h3>
        </div>
        <div className="seller-row-actions">
          <button
            type="button"
            className="text-link seller-text-button"
            onClick={onEdit}
            aria-label={`Edit ${card.name}`}
          >
            Edit
          </button>
          <button
            type="button"
            className="text-link seller-text-button"
            onClick={onRemove}
            aria-label={`Remove ${card.name}`}
          >
            Remove
          </button>
        </div>
      </div>
      <dl className="seller-attributes">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {card.notes && (
        <p className="seller-notes">
          <strong>Card notes:</strong> {card.notes}
        </p>
      )}
      {card.photos.front || card.photos.back ? (
        <div className="summary-photos">
          {(["front", "back"] as const).map(
            (side) =>
              card.photos[side] && (
                <div key={side}>
                  <LocalPhoto
                    file={card.photos[side]}
                    description={`${side === "front" ? "Front" : "Back"} of ${card.name}, temporary local preview`}
                  />
                  <p className="stock-note">
                    {side === "front" ? "Front" : "Back"} · Temporary local
                    preview
                  </p>
                </div>
              ),
          )}
        </div>
      ) : (
        <p className="stock-note">No photos selected (optional).</p>
      )}
    </article>
  );
}
