import { site } from "@/lib/site-config";

export function BusinessDetails() {
  return <div className="business-details">
    {site.hours.map(hours => <p key={hours}>{hours}</p>)}
    <p><a className="text-link" href={site.phone.href}>{site.phone.display}</a> · Temporary business phone</p>
    <p>{site.socials.map((social, i) => <span key={social.name}>{i > 0 ? " · " : ""}<a className="text-link" href={social.url} target="_blank" rel="noopener noreferrer">{social.name}<span className="sr-only"> (opens in a new tab)</span></a></span>)}</p>
    <p>Local pickup available. Online checkout is not available in this preview.</p>
  </div>;
}
