// Site-wide config — NOT a content collection. Webflow models this as two
// CMS collections (Practice Information, Practice Social Links) but both
// are effectively singletons, not repeatable content. See
// Skeleton-Build-Spec.md §4.2. Per-client values get filled in here (or in
// a sibling .json this module imports) during client intake.
//
// NOTE (2026-09-08): direct social-profile links used to live here as a
// plain array (`socialLinks`). They're now their own real content
// collection (src/content/social-links/, accessed via
// getAllSocialLinks()) so each platform's icon renders from the inline-SVG
// library in src/lib/icons/social.ts instead of a name string — see
// content.config.ts. googleReviewsLink/facebookReviewsLink/yelpReviewLink
// below are a different thing (review-platform CTA links used by
// ReputationWidget), unaffected by that move.

export interface SiteInfo {
  practiceName: string;
  // The number SHOWN everywhere. Every tel: link dials callTrackingNumber when
  // set, else this — always build links with phoneHref() from
  // src/lib/utils/phone.ts, never by hand (check:links enforces one number).
  phoneNumber?: string;
  callTrackingNumber?: string; // e.g. "+18635914728" — dialed, never displayed
  email?: string;
  address?: string; // street line — see showStreetAddress
  addressLine2?: string; // "City, ST 00000"
  addressLocality?: string; // city, for the schema PostalAddress
  addressRegion?: string; // state, e.g. "FL"
  postalCode?: string;
  addressLink?: string;
  // Publish the street address? Defaults to true, or to FALSE when mobileVet
  // is true (a mobile/home-based business usually works from a private home).
  // When false, getSiteInfo() drops address, addressLink and mapEmbedLink, so
  // no component, page or schema node can leak it; city/ZIP stay.
  // Confirm with the client at intake — never publish a home address by default.
  showStreetAddress?: boolean;
  mobileVet?: boolean;
  serviceAreaOfCoverage?: string; // comma-separated cities; becomes schema areaServed
  // Primary booking action — every "book" CTA (header button, service pages'
  // closing block, CTA bands) reads these instead of hard-coding a route.
  bookingUrl?: string;
  bookingLabel?: string;
  businessDescription?: string; // one or two plain sentences for the schema Business node
  // Machine-readable hours for schema (hours above is display HTML), e.g.
  // [{ dayOfWeek: ["Monday","Tuesday"], opens: "08:00", closes: "18:00" }]
  openingHoursSpecification?: { dayOfWeek: string[]; opens: string; closes: string }[];
  hours?: string; // rich text/HTML — formatted hours table, not a plain string
  afterHours?: string; // rich text/HTML
  mapEmbedLink?: string;
  googleReviewsLink?: string;
  facebookReviewsLink?: string;
  yelpReviewLink?: string;
  googleRating?: number; // static fallback shown until googleWidgetId is configured
  googleReviewCount?: number;
  logoColor?: string; // asset path
  logoWhite?: string; // asset path
  footerAbout?: string; // ~160-char practice blurb, Footer's About Us column
  cityState?: string; // "[CITY, ST]" display string
  googleWidgetId?: string;
  // UserWay accessibility-widget account id. Optional override only — leave
  // unset to use the agency's own company-wide account (E6izlREqK3, baked
  // into AccessibilityWidget.astro as the default); set this only if a
  // specific client needs their own separate UserWay account.
  userwayAccountId?: string;
  url?: string; // site's canonical origin, e.g. "https://example.com" — the SINGLE
  // place the domain is configured. astro.config.mjs imports this file directly
  // and sets Astro's `site` from this field, so canonical URLs, OG/Twitter tags,
  // and the sitemap all derive from it automatically — never hard-code the
  // domain anywhere else. MUST be the real production domain (no trailing
  // slash) before launch, or canonical/sitemap URLs will point at the
  // placeholder below.
  // Schema.org @type for the site-wide Business node (see Skeleton-Build-Spec.md
  // §9/§14 item 8). Set it from intake — defaults to "VeterinaryCare", but a
  // non-clinic client (trainer, groomer, boarding) is NOT VeterinaryCare:
  // use e.g. ["LocalBusiness", "ProfessionalService"]. A mobile business
  // also sets mobileVet + serviceAreaOfCoverage (→ areaServed).
  businessSchemaType?: string | string[];
}

// Lakeshore Veterinary Hospital — values from the live Webflow site
// (lakeshorevetandpetlodge.com, site 5fc2eb7d2a3ba613a720388b). That 2020 site
// has no Practice Information CMS collection, so everything here was read from
// its pages (header, location section, footer, review popup).
export const siteInfo: SiteInfo = {
  practiceName: "Lakeshore Veterinary Hospital",
  phoneNumber: "(985) 626-5615",
  // Every tel: link on the live site dials this number (call tracking).
  callTrackingNumber: "+19853283302",
  // Practice email (client instruction, 2026-11-13). The live site publishes no
  // address; its Webflow forms are mailed here instead (WebflowInteractions.astro).
  email: "lakeshorevet@rocketmail.com",
  address: "155 Moores Rd.",
  addressLine2: "Mandeville, LA 70471",
  addressLocality: "Mandeville",
  addressRegion: "LA",
  postalCode: "70471",
  addressLink: "https://goo.gl/maps/At9RPQe5cy512ypc6",
  // Live "Book Appointment" / "Request An Appointment" buttons (PetHealth Network).
  bookingUrl:
    "https://www.pethealthnetworkpro.com/communications/public/petowner/#/request-appointment?pid=386d3453-0fbe-4601-a779-6d486b5bf784&tlaeid=29a36708-1890-404e-b5f0-7a85eeb0dc62",
  bookingLabel: "Book Appointment",
  cityState: "Mandeville, LA",
  hours: "<p>Mon &ndash; Fri: 8:00 am &ndash; 5:00 pm<br>Saturday: 8:00 am &ndash; 1:00 pm<br>Sunday: Closed</p>",
  openingHoursSpecification: [
    { dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "17:00" },
    { dayOfWeek: ["Saturday"], opens: "08:00", closes: "13:00" },
  ],
  mapEmbedLink:
    "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d55059.626258649085!2d-90.1219087!3d30.401311!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0xdaf62508cc058694!2sLakeshore%20Veterinary%20Hospital%20%26%20Pet%20Lodge!5e0!3m2!1sen!2sgt!4v1606974132078!5m2!1sen!2sgt",
  // "How did we do?" popup links on the live site.
  googleReviewsLink: "https://search.google.com/local/writereview?placeid=ChIJX_kUaYBbJ4YR8EkXyzKVD4s",
  facebookReviewsLink: "https://www.facebook.com/Lakeshorevet",
  yelpReviewLink:
    "https://www.yelp.com/writeareview/biz/ATKGLLayM6sWNHuVkq24LA?return_url=%2Fbiz%2FATKGLLayM6sWNHuVkq24LA&source=biz_details_war_button",
  googleRating: 4.8, // live floating Google badge
  // Google Place ID used by the live floating reviews badge (vetmarketing googlewidget API).
  googleWidgetId: "ChIJX_kUaYBbJ4YR8EkXyzKVD4s",
  url: "https://www.lakeshorevetandpetlodge.com",
  logoWhite: "/images/site/lakeshore-logo-white.svg",
  logoColor: "/images/site/lakeshore-logo.svg",
};
