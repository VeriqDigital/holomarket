import { sellerSiteKey } from "@/lib/seller/server";
import { Arrow } from "@/components/ui/arrow";
import { site } from "@/lib/site-config";
import Link from "next/link";

import { BusinessDetails } from "@/components/layout/business-details";

function LocationIcon() {
  return (
    <svg
      aria-hidden="true"
      width="38"
      height="38"
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function SellAndVisit() {
  const enabled = !!sellerSiteKey();
  return (
    <>
      <section
        id="sell"
        tabIndex={-1}
        className="sell section-pad"
        aria-labelledby="sell-heading"
      >
        <div className="container seller-panel">
          <div className="sell-copy">
            <p className="eyebrow">Your collection. What’s next?</p>
            <h2 id="sell-heading">
              Sell to <span>us.</span>
            </h2>
            <p>
              Have cards to sell? List individual cards or upload a collection CSV for manual review.
            </p>
          </div>
          <div className="seller-preview">
            <svg
              aria-hidden="true"
              width="42"
              height="42"
              viewBox="0 0 32 32"
              fill="none"
            >
              <rect
                x="4"
                y="5"
                width="24"
                height="22"
                rx="2"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <circle
                cx="11"
                cy="12"
                r="2"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="m7 23 6-6 4 4 5-8 4 10"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
            <p>Collection submissions</p>
            <span>{enabled ? "CSV or manual entry" : "Try the local frontend preview"}</span>
          </div>
          <div className="seller-information">
            <Link className="button seller-home-link" href="/sell">
              Sell to Holo Market <Arrow />
            </Link>
            <p className="seller-status">
              {enabled ? "Cash or store credit offers may vary" : "Online submissions unavailable · Nothing sent"}
            </p>
          </div>
        </div>
      </section>
      <section
        id="visit"
        tabIndex={-1}
        className="visit"
        aria-labelledby="visit-heading"
      >
        <div className="container store-info">
          <div className="location-info">
            <LocationIcon />
            <div>
              <h2 id="visit-heading">Visit Holo Market</h2>
              <address>
                {site.address.street}
                <br />
                {site.address.locality}
              </address>
              <BusinessDetails />
              <a
                className="text-link"
                href={site.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get directions <Arrow diagonal />
                <span className="sr-only">
                  {" "}
                  (opens Google Maps in a new tab)
                </span>
              </a>
            </div>
          </div>
          {site.event.enabled && (
            <div className="opening-info">
              <svg
                aria-hidden="true"
                width="38"
                height="38"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="9"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M12 6v6l4 3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <div>
                <h3>Grand Opening</h3>
                <p>
                  {site.event.date} · {site.event.time}
                </p>
                <span>
                  Grand opening event hours
                </span>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
