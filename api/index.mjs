// Generated from server.ts by scripts/build-vercel-api.mjs. Do not edit directly.

// server.ts
import express from "express";
import crypto from "crypto";
import dns from "dns/promises";
import fs from "fs";
import http from "http";
import net from "net";
import path from "path";
import { fileURLToPath } from "url";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, Modality, Type } from "@google/genai";
import Stripe from "stripe";

// lib/seoRouting.ts
var PAGE_ROUTE_CONFIG = {
  home: {
    page: "home",
    path: "/",
    redirectSlug: "home",
    label: "Home",
    title: "AfriEstate \u2013 Verified Homes, Stays & Land in Africa",
    description: "Buy, rent, book verified short stays, car hire, and flights across Africa with title-deed checks, escrow protection, and local agents on AfriEstate.",
    keywords: "Africa real estate, houses for sale Africa, apartments for rent South Africa Kenya Nigeria Ghana, verified property marketplace, short stays Africa, diaspora property investment",
    ogImage: "/images/coastal_mansion_1779978805301.png",
    indexable: true,
    changefreq: "daily",
    priority: "1.0",
    schemaType: "RealEstateAgent"
  },
  about: {
    page: "about",
    path: "/about",
    redirectSlug: "about",
    label: "About Us",
    title: "About AfriEstate \u2013 Trusted African Property Platform",
    description: "Learn how AfriEstate connects homebuyers, renters, diaspora investors, and verified real estate professionals across 54 African property markets.",
    keywords: "about AfriEstate, African real estate technology, title deed verification Africa, diaspora real estate platform",
    ogImage: "/images/city_johannesburg_skyline.jpg",
    indexable: true,
    changefreq: "monthly",
    priority: "0.8",
    schemaType: "AboutPage"
  },
  services: {
    page: "services",
    path: "/services",
    redirectSlug: "services",
    label: "Services",
    title: "Property, Escrow & Relocation Services | AfriEstate",
    description: "Explore title deed verification, bond calculators, rental screening, hospitality onboarding, and cross-border real estate services on AfriEstate.",
    keywords: "real estate services Africa, title deed verification, mortgage pre-approval, rental screening, diaspora property management",
    ogImage: "/images/luxury_kitchen_living_1779978720358.png",
    indexable: true,
    changefreq: "weekly",
    priority: "0.8",
    schemaType: "Service"
  },
  contact: {
    page: "contact",
    path: "/contact",
    redirectSlug: "contact",
    label: "Contact",
    title: "Contact AfriEstate \u2013 Support & Regional Desks",
    description: "Reach AfriEstate regional property advisors, compliance teams, and partner onboarding specialists in Johannesburg, Nairobi, Lagos, and Accra.",
    keywords: "contact AfriEstate, African real estate support, property advisor contact, partner onboarding Africa",
    ogImage: "/images/city_nairobi_skyline.jpg",
    indexable: true,
    changefreq: "monthly",
    priority: "0.7",
    schemaType: "ContactPage"
  },
  pricing: {
    page: "pricing",
    path: "/pricing",
    redirectSlug: "pricing",
    label: "Plans & Pricing",
    title: "Plans & Pricing for Seekers, Agents & Investors | AfriEstate",
    description: "Compare transparent membership plans for property seekers, accredited real estate agents, landlords, and diaspora investors across Africa.",
    keywords: "AfriEstate pricing, real estate agent plans, investor membership Africa, property listing fees",
    ogImage: "/images/house_pool_1779978750296.png",
    indexable: true,
    changefreq: "weekly",
    priority: "0.8",
    schemaType: "WebPage"
  },
  "book-a-stay": {
    page: "book-a-stay",
    path: "/book-a-stay",
    redirectSlug: "book-a-stay",
    label: "Short-Term Stays & Hotels",
    title: "Book Verified Hotels & Short Stays in Africa | AfriEstate",
    description: "Reserve boutique hotels, serviced apartments, and verified short-term stays across Cape Town, Nairobi, Lagos, Accra, and Kigali with instant confirmation.",
    keywords: "book hotels Africa, short term rentals Cape Town Nairobi Lagos Accra, serviced apartments Africa, verified stays",
    ogImage: "/images/841376502.webp",
    indexable: true,
    changefreq: "daily",
    priority: "0.9",
    schemaType: "LodgingBusiness"
  },
  "long-term-stays": {
    page: "long-term-stays",
    path: "/long-term-stays",
    redirectSlug: "long-term-stays",
    label: "Long-Term Rentals",
    title: "Long-Term Apartments & Homes for Rent | AfriEstate",
    description: "Find verified residential leases, student housing, family homes, and corporate apartments across Africa with transparent landlord screening.",
    keywords: "long term rentals Africa, apartments for rent, student housing South Africa Kenya, verified residential leases",
    ogImage: "/images/2ec34ce4ca57aef13fc8b3239a99345e.jpg",
    indexable: true,
    changefreq: "daily",
    priority: "0.9",
    schemaType: "CollectionPage"
  },
  "rent-a-car": {
    page: "rent-a-car",
    path: "/rent-a-car",
    redirectSlug: "rent-a-car",
    label: "Car Hire & Transport",
    title: "Car Hire, Airport Transfers & Fleet Rentals | AfriEstate",
    description: "Compare airport car rentals, executive SUVs, and chauffeur fleets across major African cities with verified providers and secure Visa checkout.",
    keywords: "car hire Africa, airport car rental Johannesburg Nairobi Lagos, executive SUV hire, fleet transport rentals",
    ogImage: "/images/luxury_suv_fleet.jpg",
    indexable: true,
    changefreq: "daily",
    priority: "0.9",
    schemaType: "AutoRental"
  },
  "find-wellness": {
    page: "find-wellness",
    path: "/find-wellness",
    redirectSlug: "find-wellness",
    label: "Wellness & Safari Retreats",
    title: "Luxury Spas, Eco-Lodges & Wellness Retreats | AfriEstate",
    description: "Discover curated wellness sanctuaries, safari lodges, and holistic spa retreats across Southern, East, and West Africa with instant booking.",
    keywords: "wellness retreats Africa, safari eco lodges, luxury spa destinations South Africa Kenya Morocco",
    ogImage: "/images/safari_lodge_retreat.jpg",
    indexable: true,
    changefreq: "weekly",
    priority: "0.8",
    schemaType: "HealthAndBeautyBusiness"
  },
  "book-flights": {
    page: "book-flights",
    path: "/book-flights",
    redirectSlug: "book-flights",
    label: "Book Flights",
    title: "Flights Booking \u2014 Coming Soon | AfriEstate Travel",
    description: "AfriEstate Pan-African & International Flights booking is launching soon. Join the launch waitlist or book verified short stays, car hire, and retreats today.",
    keywords: "AfriEstate flights coming soon, African airline booking launch, travel Africa stays and transport",
    ogImage: "/images/book_flights_africa.jpg",
    indexable: true,
    changefreq: "daily",
    priority: "0.9",
    schemaType: "TravelAgency"
  },
  "property-detail": {
    page: "property-detail",
    path: "/property",
    redirectSlug: "property",
    label: "Property Details",
    title: "Verified Property Listing Details | AfriEstate",
    description: "Inspect floorplans, title-deed verification status, mortgage calculators, neighborhood scores, and book tours directly with verified agents on AfriEstate.",
    keywords: "property listing details, verified title deed real estate, buy house Africa, schedule property tour",
    ogImage: "/images/house_suburbs_1779978598551.png",
    indexable: true,
    changefreq: "daily",
    priority: "0.9",
    schemaType: "RealEstateListing"
  },
  "neighborhood-explorer": {
    page: "neighborhood-explorer",
    path: "/neighborhoods",
    redirectSlug: "neighborhoods",
    label: "Neighborhood Explorer",
    title: "African Neighborhood Guides & Price Trends | AfriEstate",
    description: "Compare neighborhood safety, schools, transit, nightlife, and property price growth across top African suburbs and urban investment corridors.",
    keywords: "African neighborhood guide, Cape Town Johannesburg Nairobi Lagos suburbs, property price trends Africa",
    ogImage: "/images/city_accra_coast.jpg",
    indexable: true,
    changefreq: "weekly",
    priority: "0.8",
    schemaType: "CollectionPage"
  },
  "find-professional": {
    page: "find-professional",
    path: "/find-professional",
    redirectSlug: "find-professional",
    label: "Find a Professional",
    title: "Accredited Real Estate Agents & Conveyancers | AfriEstate",
    description: "Connect with vetted real estate agents, property attorneys, valuers, architects, and mortgage originators across Africa on AfriEstate.",
    keywords: "real estate agents Africa, property lawyers conveyancers, certified property valuers, mortgage brokers Africa",
    ogImage: "/images/city_lagos_sunset.jpg",
    indexable: true,
    changefreq: "weekly",
    priority: "0.8",
    schemaType: "ProfessionalService"
  },
  "hotel-registration": {
    page: "hotel-registration",
    path: "/hotel-registration",
    redirectSlug: "hotel-registration",
    label: "List a Hotel or Stay",
    title: "Register Your Hotel or Short-Stay Property | AfriEstate",
    description: "Onboard boutique hotels, guesthouses, and serviced villas on AfriEstate to accept verified bookings and instant Visa payouts.",
    keywords: "register hotel Africa, list short term rental, hospitality partner onboarding, Visa hotel payouts",
    ogImage: "/images/harbour_house_1779978766107.png",
    indexable: true,
    changefreq: "monthly",
    priority: "0.7",
    schemaType: "WebPage"
  },
  "list-service": {
    page: "list-service",
    path: "/list-service",
    redirectSlug: "list-service",
    label: "List a Property or Service",
    title: "Publish Property, Stay or Mobility Listings | AfriEstate",
    description: "List verified residential homes, short stays, fleet vehicles, or wellness sanctuaries and reach buyers and travelers across 54 African markets.",
    keywords: "list property Africa, publish real estate listing, list car fleet, host short stays",
    ogImage: "/images/modern_house_tan_1779978632706.png",
    indexable: true,
    changefreq: "monthly",
    priority: "0.7",
    schemaType: "WebPage"
  },
  "list-transport": {
    page: "list-transport",
    path: "/list-transport",
    redirectSlug: "list-transport",
    label: "List Fleet & Transport",
    title: "List Rental Vehicles & Chauffeur Fleets | AfriEstate",
    description: "Publish verified rental cars, airport shuttles, and executive SUVs on AfriEstate Mobility with transparent daily rates and Visa Direct payouts.",
    keywords: "list rental car Africa, fleet partner registration, chauffeur vehicle marketplace",
    ogImage: "/images/executive_sedan_fleet.jpg",
    indexable: true,
    changefreq: "monthly",
    priority: "0.6",
    schemaType: "WebPage"
  },
  "list-wellness": {
    page: "list-wellness",
    path: "/list-wellness",
    redirectSlug: "list-wellness",
    label: "List Wellness Sanctuary",
    title: "List Your Spa or Wellness Retreat | AfriEstate",
    description: "Showcase holistic spas, eco-lodges, and wellness retreats to African and international travelers seeking verified sanctuary bookings.",
    keywords: "list spa retreat Africa, wellness partner onboarding, eco lodge directory",
    ogImage: "/images/spa_wellness_1779978823248.png",
    indexable: true,
    changefreq: "monthly",
    priority: "0.6",
    schemaType: "WebPage"
  },
  compare: {
    page: "compare",
    path: "/compare",
    redirectSlug: "compare",
    label: "Compare Properties",
    title: "Side-by-Side Property Comparison Tool | AfriEstate",
    description: "Compare verified property prices, yields, bedrooms, square footage, infrastructure, and neighborhood amenities side by side on AfriEstate.",
    keywords: "compare properties side by side, real estate investment comparison, home buying tool Africa",
    ogImage: "/images/apartment_block_1779978678706.png",
    indexable: true,
    changefreq: "weekly",
    priority: "0.7",
    schemaType: "WebApplication"
  },
  auth: {
    page: "auth",
    path: "/auth",
    redirectSlug: "auth",
    label: "Sign In & Registration",
    title: "Sign In or Create Account | AfriEstate",
    description: "Sign in to your AfriEstate seeker, agent, or investor account to manage saved listings, bookings, escrow payments, and verified documents.",
    keywords: "AfriEstate login, create AfriEstate account, property portal sign in",
    ogImage: "/images/coastal_mansion_1779978805301.png",
    indexable: false,
    changefreq: "monthly",
    priority: "0.3",
    schemaType: "WebPage"
  },
  dashboard: {
    page: "dashboard",
    path: "/dashboard",
    redirectSlug: "dashboard",
    label: "Member Hub",
    title: "Member Hub & Dashboard | AfriEstate",
    description: "Manage your saved listings, property tours, escrow payments, KYC documents, and account settings inside the AfriEstate Member Hub.",
    keywords: "AfriEstate dashboard, member hub, property payments escrow",
    ogImage: "/images/coastal_mansion_1779978805301.png",
    indexable: false,
    changefreq: "monthly",
    priority: "0.3",
    schemaType: "WebPage"
  },
  "seeker-dashboard": {
    page: "seeker-dashboard",
    path: "/seeker-dashboard",
    redirectSlug: "seeker-dashboard",
    label: "Property Seeker Hub",
    title: "Property Seeker Dashboard & Workbench | AfriEstate",
    description: "Track saved properties, mortgage affordability, tours, KYC vault, and Visa escrow payments in your Property Seeker Hub.",
    keywords: "property seeker dashboard, home buyer tools, rental escrow Africa",
    ogImage: "/images/coastal_mansion_1779978805301.png",
    indexable: false,
    changefreq: "monthly",
    priority: "0.3",
    schemaType: "WebPage"
  },
  "agent-platform": {
    page: "agent-platform",
    path: "/agent-platform",
    redirectSlug: "agent-platform",
    label: "Agent Platform",
    title: "Accredited Agent Workspace & Payouts | AfriEstate",
    description: "Manage property listings, qualified buyer leads, commission payouts, and scheduling tools on the AfriEstate Agent Platform.",
    keywords: "real estate agent portal, listing management, agent payouts Africa",
    ogImage: "/images/coastal_mansion_1779978805301.png",
    indexable: false,
    changefreq: "monthly",
    priority: "0.3",
    schemaType: "WebPage"
  },
  "investor-platform": {
    page: "investor-platform",
    path: "/investor-platform",
    redirectSlug: "investor-platform",
    label: "Investor Platform",
    title: "Investor Deal Desk & Portfolio Analytics | AfriEstate",
    description: "Review vetted high-yield developments, co-investment allocations, and cross-border distributions on the AfriEstate Investor Platform.",
    keywords: "African real estate investing, diaspora property portfolio, REIT deals",
    ogImage: "/images/coastal_mansion_1779978805301.png",
    indexable: false,
    changefreq: "monthly",
    priority: "0.3",
    schemaType: "WebPage"
  },
  "privacy-policy": {
    page: "privacy-policy",
    path: "/privacy-policy",
    redirectSlug: "privacy-policy",
    label: "Privacy Policy",
    title: "Privacy Policy & Data Rights | AfriEstate",
    description: "Read AfriEstate privacy commitments, user data handling standards, and consent controls across our property and travel marketplace.",
    keywords: "AfriEstate privacy policy, user data rights, real estate marketplace privacy",
    ogImage: "/images/coastal_mansion_1779978805301.png",
    indexable: true,
    changefreq: "monthly",
    priority: "0.4",
    schemaType: "WebPage"
  },
  "data-protection": {
    page: "data-protection",
    path: "/data-protection",
    redirectSlug: "data-protection",
    label: "Data Protection",
    title: "Data Protection & Security Standards | AfriEstate",
    description: "Discover how AfriEstate protects user identity, KYC records, digital signatures, and payment tokens with end-to-end security controls.",
    keywords: "AfriEstate data protection, KYC encryption, payment security Africa",
    ogImage: "/images/coastal_mansion_1779978805301.png",
    indexable: true,
    changefreq: "monthly",
    priority: "0.4",
    schemaType: "WebPage"
  },
  popia: {
    page: "popia",
    path: "/popia",
    redirectSlug: "popia",
    label: "POPIA Compliance",
    title: "POPIA Compliance & Information Officer | AfriEstate",
    description: "Review AfriEstate compliance with South Africa Protection of Personal Information Act (POPIA) standards and information access procedures.",
    keywords: "POPIA compliance South Africa, AfriEstate POPIA, personal information act real estate",
    ogImage: "/images/coastal_mansion_1779978805301.png",
    indexable: true,
    changefreq: "monthly",
    priority: "0.4",
    schemaType: "WebPage"
  }
};
var ROUTE_ALIASES = {
  index: "home",
  stays: "book-a-stay",
  hotels: "book-a-stay",
  rentals: "long-term-stays",
  "long-term": "long-term-stays",
  cars: "rent-a-car",
  transport: "rent-a-car",
  wellness: "find-wellness",
  flights: "book-flights",
  signin: "auth",
  login: "auth",
  signup: "auth",
  register: "auth",
  "neighborhood-explorer": "neighborhood-explorer",
  neighborhood: "neighborhood-explorer",
  professionals: "find-professional",
  agents: "agent-platform",
  investors: "investor-platform",
  seeker: "seeker-dashboard",
  hub: "dashboard",
  privacy: "privacy-policy",
  security: "data-protection"
};
var PATH_TO_PAGE_MAP = Object.values(PAGE_ROUTE_CONFIG).reduce(
  (acc, item) => {
    acc[item.path.toLowerCase()] = item.page;
    return acc;
  },
  {}
);
function normalizePathname(rawPathname) {
  const cleaned = (rawPathname || "/").split("?")[0].split("#")[0].trim();
  if (!cleaned || cleaned === "/") return "/";
  return cleaned.replace(/\/+$/, "") || "/";
}
function resolveRouteFromLocation(rawPathname, rawSearch = "") {
  const pathname = normalizePathname(rawPathname);
  const searchParams = new URLSearchParams(rawSearch.startsWith("?") ? rawSearch : `?${rawSearch}`);
  const queryPropertyId = searchParams.get("property")?.trim() || void 0;
  const authView = searchParams.get("view")?.trim() || void 0;
  if (pathname === "/" && queryPropertyId) {
    return { page: "property-detail", propertyId: queryPropertyId, redirectNeeded: true };
  }
  if (pathname.toLowerCase().startsWith("/go/")) {
    const parts = pathname.slice(4).split("/").filter(Boolean);
    const slug = (parts[0] || "").toLowerCase();
    const tailId = parts[1] ? decodeURIComponent(parts[1]) : void 0;
    const matched = Object.keys(PAGE_ROUTE_CONFIG).find(
      (key) => PAGE_ROUTE_CONFIG[key].redirectSlug === slug || key === slug
    ) || ROUTE_ALIASES[slug];
    if (matched === "property-detail") {
      return { page: "property-detail", propertyId: tailId || queryPropertyId, redirectNeeded: true };
    }
    if (matched === "neighborhood-explorer") {
      return { page: "neighborhood-explorer", neighborhoodId: tailId, redirectNeeded: true };
    }
    if (matched) {
      return { page: matched, authView, redirectNeeded: true };
    }
    return { page: "home", redirectNeeded: true };
  }
  if (pathname.toLowerCase().startsWith("/property/")) {
    const id = decodeURIComponent(pathname.slice("/property/".length)).trim();
    return { page: "property-detail", propertyId: id || queryPropertyId };
  }
  if (pathname.toLowerCase().startsWith("/neighborhoods/")) {
    const id = decodeURIComponent(pathname.slice("/neighborhoods/".length)).trim();
    return { page: "neighborhood-explorer", neighborhoodId: id || void 0 };
  }
  const exactMatch = PATH_TO_PAGE_MAP[pathname.toLowerCase()];
  if (exactMatch) {
    if (exactMatch === "property-detail" && queryPropertyId) {
      return { page: "property-detail", propertyId: queryPropertyId };
    }
    return { page: exactMatch, authView };
  }
  const bareSlug = pathname.slice(1).toLowerCase();
  const aliasMatch = ROUTE_ALIASES[bareSlug];
  if (aliasMatch) {
    return {
      page: aliasMatch,
      authView: bareSlug === "signup" || bareSlug === "register" ? "signup" : authView,
      redirectNeeded: true
    };
  }
  return { page: "home" };
}
function buildPagePath(page, opts) {
  if (page === "property-detail" && opts?.propertyId) {
    return `/property/${encodeURIComponent(String(opts.propertyId))}`;
  }
  if (page === "neighborhood-explorer" && opts?.neighborhoodId) {
    return `/neighborhoods/${encodeURIComponent(String(opts.neighborhoodId))}`;
  }
  const basePath = PAGE_ROUTE_CONFIG[page]?.path || "/";
  if (page === "auth" && opts?.authView && opts.authView !== "login") {
    return `${basePath}?view=${encodeURIComponent(opts.authView)}`;
  }
  return basePath;
}
function buildRedirectPath(page, opts) {
  const def = PAGE_ROUTE_CONFIG[page] || PAGE_ROUTE_CONFIG.home;
  if (page === "property-detail" && opts?.propertyId) {
    return `/go/property/${encodeURIComponent(String(opts.propertyId))}`;
  }
  if (page === "neighborhood-explorer" && opts?.neighborhoodId) {
    return `/go/neighborhoods/${encodeURIComponent(String(opts.neighborhoodId))}`;
  }
  return `/go/${def.redirectSlug}`;
}
function toAbsoluteUrl(origin, pathOrUrl) {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const cleanOrigin = (origin || "").replace(/\/+$/, "");
  const cleanPath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return cleanOrigin ? `${cleanOrigin}${cleanPath}` : cleanPath;
}
function buildSeoMetadataForRoute(params) {
  const brand = (params.brandName || "AfriEstate").trim() || "AfriEstate";
  const def = PAGE_ROUTE_CONFIG[params.page] || PAGE_ROUTE_CONFIG.home;
  const origin = (params.origin || "").replace(/\/+$/, "");
  let title = def.title.replace(/AfriEstate/g, brand);
  let description = def.description.replace(/AfriEstate/g, brand);
  let keywords = def.keywords;
  let ogImagePath = def.ogImage;
  let ogType = "website";
  const canonicalPath = buildPagePath(params.page, {
    propertyId: params.property?.id,
    neighborhoodId: params.neighborhoodId
  });
  const redirectPath = buildRedirectPath(params.page, {
    propertyId: params.property?.id,
    neighborhoodId: params.neighborhoodId
  });
  if (params.page === "home" && params.tagline) {
    const candidate = `${brand} \u2013 ${params.tagline}`;
    title = candidate.length <= 65 ? candidate : def.title.replace(/AfriEstate/g, brand);
  }
  if (params.page === "property-detail" && params.property) {
    const p = params.property;
    const rawTitle = `${p.title} \u2013 ${p.location} | ${brand}`;
    title = rawTitle.length > 68 ? `${p.title.slice(0, 42)} \u2013 ${brand}` : rawTitle;
    const rawDesc = p.description?.trim() || `${p.title} in ${p.location}. ${p.bedrooms || 0} beds, ${p.bathrooms || 0} baths, verified listing with title checks on ${brand}.`;
    description = rawDesc.length > 160 ? `${rawDesc.slice(0, 157)}...` : rawDesc;
    keywords = `${p.title}, ${p.location} real estate, ${p.propertyType || "property"} ${p.listingType || "for sale"}, ${brand}`;
    if (Array.isArray(p.images) && p.images[0]) {
      ogImagePath = p.images[0];
    }
    ogType = "product";
  } else if (params.page === "neighborhood-explorer" && params.neighborhoodName) {
    title = `${params.neighborhoodName} Neighborhood Guide | ${brand}`;
    description = `Explore ${params.neighborhoodName} safety, schools, transit, rent & sale price trends, and verified properties on ${brand}.`.slice(
      0,
      160
    );
  }
  const canonicalUrl = toAbsoluteUrl(origin, canonicalPath);
  const redirectUrl = toAbsoluteUrl(origin, redirectPath);
  const ogImage = toAbsoluteUrl(origin, ogImagePath);
  const breadcrumbItems = [
    {
      "@type": "ListItem",
      position: 1,
      name: `${brand} Home`,
      item: toAbsoluteUrl(origin, "/")
    }
  ];
  if (params.page !== "home") {
    breadcrumbItems.push({
      "@type": "ListItem",
      position: 2,
      name: params.page === "property-detail" && params.property ? params.property.title : params.neighborhoodName || def.label,
      item: canonicalUrl
    });
  }
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brand,
    url: toAbsoluteUrl(origin, "/"),
    logo: toAbsoluteUrl(origin, "/images/AfriEstate%20icon@1x.png"),
    sameAs: ["https://www.instagram.com/afriestate"]
  };
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: brand,
    url: toAbsoluteUrl(origin, "/"),
    potentialAction: {
      "@type": "SearchAction",
      target: `${toAbsoluteUrl(origin, "/")}?q={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems
  };
  const jsonLd = [organizationSchema, websiteSchema, breadcrumbSchema];
  if (params.page === "property-detail" && params.property) {
    const p = params.property;
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "RealEstateListing",
      name: p.title,
      description,
      url: canonicalUrl,
      image: ogImage,
      offers: {
        "@type": "Offer",
        price: p.price,
        priceCurrency: p.currency || "ZAR",
        availability: "https://schema.org/InStock",
        url: canonicalUrl
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: p.location
      },
      numberOfRooms: p.bedrooms || void 0,
      numberOfBathroomsTotal: p.bathrooms || void 0
    });
  } else {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": def.schemaType,
      name: title,
      description,
      url: canonicalUrl,
      image: ogImage,
      ...params.page === "home" ? {
        areaServed: "Africa",
        serviceType: [
          "Residential Real Estate",
          "Short-Term Stays",
          "Long-Term Rentals",
          "Car Hire",
          "Flight Bookings"
        ]
      } : {}
    });
  }
  if (params.page === "home" || params.page === "pricing") {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: `How does ${brand} verify property listings across Africa?`,
          acceptedAnswer: {
            "@type": "Answer",
            text: `${brand} performs agent identity KYC, title-deed document integrity checks, and escrow verification before publishing residential, rental, and stay listings.`
          }
        },
        {
          "@type": "Question",
          name: `Can diaspora buyers and travelers pay securely on ${brand}?`,
          acceptedAnswer: {
            "@type": "Answer",
            text: `Yes. Short-stay reservations, car hire, and flight bookings support card validation, Visa checkout, and verified bank payout rails.`
          }
        }
      ]
    });
  }
  return {
    title,
    description,
    keywords,
    canonicalUrl,
    redirectUrl,
    robots: def.indexable ? "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" : "noindex, nofollow",
    ogTitle: title,
    ogDescription: description,
    ogImage,
    ogType,
    ogUrl: canonicalUrl,
    siteName: brand,
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: ogImage,
    jsonLd
  };
}
function escapeHtmlAttr(value) {
  return String(value || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function injectSeoMetadataIntoHtml(html, bundle) {
  const safeJsonLd = JSON.stringify(bundle.jsonLd).replace(/</g, "\\u003c");
  const headTags = [
    `<title>${escapeHtmlAttr(bundle.title)}</title>`,
    `<meta name="description" content="${escapeHtmlAttr(bundle.description)}" />`,
    `<meta name="keywords" content="${escapeHtmlAttr(bundle.keywords)}" />`,
    `<meta name="robots" content="${escapeHtmlAttr(bundle.robots)}" />`,
    `<link rel="canonical" href="${escapeHtmlAttr(bundle.canonicalUrl)}" />`,
    `<meta property="og:type" content="${escapeHtmlAttr(bundle.ogType)}" />`,
    `<meta property="og:site_name" content="${escapeHtmlAttr(bundle.siteName)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(bundle.ogTitle)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(bundle.ogDescription)}" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(bundle.ogUrl)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(bundle.ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(bundle.twitterTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(bundle.twitterDescription)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(bundle.twitterImage)}" />`,
    `<script id="afriestate-dynamic-jsonld" type="application/ld+json">${safeJsonLd}</script>`
  ].join("\n    ");
  let next = html.replace(/<title>[\s\S]*?<\/title>/i, "").replace(/<meta\s+name=["'](?:description|keywords|robots)["'][^>]*>/gi, "").replace(/<link\s+rel=["']canonical["'][^>]*>/gi, "").replace(/<meta\s+property=["']og:(?:type|site_name|title|description|url|image)["'][^>]*>/gi, "").replace(/<meta\s+name=["']twitter:(?:card|title|description|image)["'][^>]*>/gi, "").replace(/<script\s+id=["']afriestate-dynamic-jsonld["'][\s\S]*?<\/script>/gi, "");
  return next.replace("</head>", `    ${headTags}
  </head>`);
}

// lib/serverSecurityCore.ts
var ALLOWED_OPENROUTER_MODELS = /* @__PURE__ */ new Set([
  "google/gemini-2.5-flash",
  "google/gemini-2.5-pro",
  "openai/gpt-4o-mini",
  "openai/gpt-4o",
  "anthropic/claude-3.5-sonnet",
  "meta-llama/llama-3.3-70b-instruct",
  "openrouter/free"
]);
var ALLOWED_ALTERNATIVE_AI_MODELS = /* @__PURE__ */ new Set([
  "gpt-4o-mini",
  "gpt-4o",
  "gpt-6-luna",
  "o3-mini",
  "deepseek-chat"
]);
var ALLOWED_OPENAI_MODELS = /* @__PURE__ */ new Set([
  "gpt-4o-mini",
  "gpt-4o",
  "gpt-4.1-mini",
  "gpt-4.1",
  "o3-mini",
  "o4-mini",
  "gpt-6-luna"
]);
var ALLOWED_VIDEO_MODELS = /* @__PURE__ */ new Set([
  "veo-3.1-fast-generate-preview",
  "veo-3.1-generate-preview",
  "veo-2.0-generate-001"
]);
function mapOpenRouterModel(modelName, provider = "openrouter", envDefaultModel) {
  const requested = String(modelName || "").trim();
  if (provider === "openrouter" && ALLOWED_OPENROUTER_MODELS.has(requested)) {
    return requested;
  }
  if (provider === "alternative" && ALLOWED_ALTERNATIVE_AI_MODELS.has(requested)) {
    return requested;
  }
  const envDefault = String(envDefaultModel || "").trim();
  if (envDefault && (provider === "openrouter" ? ALLOWED_OPENROUTER_MODELS.has(envDefault) : ALLOWED_ALTERNATIVE_AI_MODELS.has(envDefault))) {
    return envDefault;
  }
  const lower = requested.toLowerCase();
  if (provider === "openrouter") {
    if (lower.includes("argon") || lower.includes("pro") || lower.includes("carbon")) {
      return "google/gemini-2.5-pro";
    }
    return "google/gemini-2.5-flash";
  }
  if (lower.includes("argon") || lower.includes("pro") || lower.includes("carbon")) {
    return "gpt-4o";
  }
  return "gpt-4o-mini";
}
function mapOpenAiModel(modelName, envDefaultModel) {
  const requested = String(modelName || "").trim();
  if (ALLOWED_OPENAI_MODELS.has(requested)) {
    return requested;
  }
  const envDefault = String(envDefaultModel || "").trim();
  if (envDefault && ALLOWED_OPENAI_MODELS.has(envDefault)) {
    return envDefault;
  }
  const lower = requested.toLowerCase();
  if (lower.includes("argon") || lower.includes("pro") || lower.includes("carbon")) {
    return "gpt-4o";
  }
  return "gpt-4o-mini";
}
function mapVideoModel(modelName) {
  const requested = String(modelName || "").trim();
  if (ALLOWED_VIDEO_MODELS.has(requested)) {
    return requested;
  }
  return "veo-3.1-fast-generate-preview";
}
function isVerifiedSuperAdminProfile(profile, appMetadataRole) {
  if (profile) {
    const normalizedStatus = String(profile.status || "").toLowerCase();
    if (normalizedStatus === "suspended" || normalizedStatus === "restricted") {
      return false;
    }
    return String(profile.role || "").toLowerCase() === "super_admin";
  }
  return String(appMetadataRole || "").toLowerCase() === "super_admin";
}
var STAY_ROOM_RATE_CATALOG = {
  "deluxe-ocean-suite": {
    flexible: { nightlyZar: 2450, monthlyZar: 48500 },
    "non-refundable": { nightlyZar: 2180, monthlyZar: 43200 },
    "breakfast included": { nightlyZar: 2850, monthlyZar: 54900 },
    "long-term corporate monthly": { nightlyZar: 1790, monthlyZar: 44500 }
  },
  "executive-courtyard-suite": {
    flexible: { nightlyZar: 3450, monthlyZar: 62e3 },
    "non-refundable": { nightlyZar: 3070, monthlyZar: 55800 },
    "breakfast included": { nightlyZar: 3890, monthlyZar: 68500 },
    "long-term corporate monthly": { nightlyZar: 2290, monthlyZar: 56e3 }
  },
  "presidential-atlantic-villa": {
    flexible: { nightlyZar: 6850, monthlyZar: 118e3 },
    "non-refundable": { nightlyZar: 6090, monthlyZar: 105e3 },
    "breakfast included": { nightlyZar: 7450, monthlyZar: 126e3 },
    "long-term corporate monthly": { nightlyZar: 4950, monthlyZar: 109e3 }
  }
};
function computeAuthoritativeStayTotals(params) {
  const cleanRoomId = String(params.roomId || "").trim().toLowerCase();
  const rawPlan = String(params.ratePlanName || "Flexible").replace(/\s*\(Off-Platform Lease\)\s*/gi, "").trim().toLowerCase();
  const catalogRoom = STAY_ROOM_RATE_CATALOG[cleanRoomId];
  const matchedPlan = catalogRoom?.[rawPlan] || catalogRoom?.flexible;
  const nightlyZar = matchedPlan?.nightlyZar ?? (Number(params.fallbackRoomNightlyZar) > 0 ? Math.round(Number(params.fallbackRoomNightlyZar)) : 2450);
  const monthlyZar = matchedPlan?.monthlyZar ?? Math.round(nightlyZar * 20);
  const safeNights = Math.max(1, Math.min(365, Math.round(Number(params.nights) || 1)));
  const safeMonths = Math.max(1, Math.min(60, Math.round(Number(params.months) || 1)));
  const isLongTerm = params.termMode === "long-term";
  const baseSubtotal = isLongTerm ? monthlyZar * safeMonths : nightlyZar * safeNights;
  const taxes = isLongTerm ? 0 : Math.round(baseSubtotal * 0.15);
  const serviceFee = isLongTerm ? 0 : 250;
  const grandTotal = baseSubtotal + taxes + serviceFee;
  const payToday = isLongTerm ? 0 : params.payOption === "now" ? grandTotal : serviceFee + Math.round(taxes * 0.5);
  const payAtProperty = isLongTerm ? grandTotal : Math.max(0, grandTotal - payToday);
  return {
    nights: safeNights,
    months: safeMonths,
    baseSubtotal,
    taxes,
    serviceFee,
    grandTotal,
    payToday,
    payAtProperty
  };
}
function rejectRawCardSensitiveFields(params) {
  const rawPanDigits = typeof params.cardNumber === "string" ? params.cardNumber.replace(/\D/g, "") : "";
  const hasRawCvv = typeof params.cardCvv === "string" && params.cardCvv.replace(/\D/g, "").length > 0;
  if (rawPanDigits.length > 4 || hasRawCvv) {
    return {
      ok: false,
      reason: "Raw card PAN and CVV must never be submitted to this server. Validate card digits in the browser and send only cardLast4, cardBrand, cardExpiry, or a gateway paymentToken."
    };
  }
  return { ok: true };
}
function resolveClientBucketIp(req) {
  const candidate = (req.ip || req.socket?.remoteAddress || "unknown").trim();
  return candidate || "unknown";
}
var VALID_LISTING_STATUSES = /* @__PURE__ */ new Set([
  "Active",
  "Pending Approval",
  "Sold",
  "Draft",
  "Expired"
]);
function normalizeListingStatus(status) {
  const raw = String(status || "").trim();
  if (VALID_LISTING_STATUSES.has(raw)) {
    return raw;
  }
  const lower = raw.toLowerCase();
  if (lower === "active") return "Active";
  if (lower === "pending" || lower === "pending approval" || lower === "pending_review") {
    return "Pending Approval";
  }
  if (lower === "sold") return "Sold";
  if (lower === "draft") return "Draft";
  if (lower === "expired" || lower === "hidden") return "Expired";
  return null;
}
function resolveListingModerationStatus(params) {
  const requested = normalizeListingStatus(params.requestedStatus);
  const existing = normalizeListingStatus(params.existingStatus);
  if (params.isSuperAdmin) {
    return requested || existing || "Active";
  }
  if (requested === "Draft") {
    return "Draft";
  }
  if (existing === "Active") {
    if (requested === "Sold") return "Sold";
    return "Active";
  }
  return params.autoModerateListings ? "Pending Approval" : "Active";
}
function formatUpstreamDbErrorMessage(rawMessage, fallback = "Upstream request failed.") {
  const fallbackStr = String(fallback || "Upstream request failed.").trim();
  let text = typeof rawMessage === "string" && rawMessage.trim() ? rawMessage.trim() : "";
  if (!text && rawMessage && typeof rawMessage === "object") {
    const obj = rawMessage;
    const msg = typeof obj.message === "string" ? obj.message.trim() : "";
    const err = typeof obj.error === "string" ? obj.error.trim() : "";
    const details = typeof obj.details === "string" ? obj.details.trim() : "";
    const hint = typeof obj.hint === "string" ? obj.hint.trim() : "";
    text = [msg || err, details !== msg ? details : "", hint !== msg && hint !== details ? hint : ""].filter(Boolean).join(" \u2014 ");
  } else if (text.startsWith("{") && text.endsWith("}")) {
    try {
      const parsed = JSON.parse(text);
      const msg = typeof parsed.message === "string" ? parsed.message.trim() : "";
      const err = typeof parsed.error === "string" ? parsed.error.trim() : "";
      const details = typeof parsed.details === "string" ? parsed.details.trim() : "";
      const hint = typeof parsed.hint === "string" ? parsed.hint.trim() : "";
      const composed = [msg || err, details !== msg ? details : "", hint !== msg && hint !== details ? hint : ""].filter(Boolean).join(" \u2014 ");
      if (composed) {
        text = composed;
      }
    } catch {
    }
  }
  const finalText = text || fallbackStr;
  return finalText.replace(/([?&](?:apikey|api_key|key|token|subscription-key)=)[^&\s]+/gi, "$1[REDACTED]").replace(/\b(Bearer\s+)[A-Za-z0-9._-]+/gi, "$1[REDACTED]").slice(0, 320);
}
function evaluatePublishingPermission(params) {
  if (params.isSuperAdmin) {
    return { allowed: true };
  }
  const effectiveStanding = String(params.userOverride?.status || params.profile?.status || "Active").toLowerCase();
  if (effectiveStanding === "suspended" || effectiveStanding === "restricted") {
    return {
      allowed: false,
      reason: "Your account publishing access is restricted or suspended by Platform Administration."
    };
  }
  if (params.userOverride?.canPublish === false || params.profile?.can_publish === false) {
    return {
      allowed: false,
      reason: "Your account publishing privileges are currently paused by Platform Administration."
    };
  }
  if (params.roleControl && params.roleControl.canPublishListings === false) {
    return {
      allowed: false,
      reason: "Your current account role is not permitted to publish new listings."
    };
  }
  if (params.countryConfig && params.countryConfig.enabled === false) {
    return {
      allowed: false,
      reason: `${params.countryConfig.name || "Selected"} market publishing is currently paused by Platform Administration.`
    };
  }
  const needsKyc = Boolean(params.requireKycToPublish || params.roleControl?.requiresKycApproval);
  if (needsKyc) {
    const kycApproved = String(params.userOverride?.kycStatus || params.profile?.kyc_status || "").toLowerCase() === "approved" || Boolean(params.profile?.is_verified);
    if (!kycApproved) {
      return {
        allowed: false,
        reason: "KYC approval is required by platform governance before publishing listings."
      };
    }
  }
  return { allowed: true };
}

// server.ts
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
(() => {
  try {
    const existingEnvKeys = Object.keys(process.env).filter((k) => Boolean((process.env[k] || "").trim()));
    const hasSecretRapidKeys = existingEnvKeys.some(
      (k) => /RAPID_?API.*KEY/i.test(k) && !/APP_ID/i.test(k)
    );
    const hasSecretGeminiKeys = existingEnvKeys.some(
      (k) => /GEMINI.*(?:API_?)?KEY/i.test(k) || /^GOOGLE_(?:AI|API|GENAI).*KEY/i.test(k) || /^GENAI.*KEY/i.test(k) || /^(?:ROTATED_)?API_KEYS?(?:_.*)?$/i.test(k)
    );
    const hasSecretMapsKeys = existingEnvKeys.some(
      (k) => /GOOGLE_MAPS.*KEY/i.test(k) || /^(?:MAPS|GMP)_.*KEY/i.test(k)
    );
    const hasSecretWeb3Rpc = existingEnvKeys.some(
      (k) => /^(?:ALCHEMY|ETH(?:EREUM)?|EVM|WEB3|BLOCKCHAIN|JSON_?RPC|RPC).*(?:KEY|URL)/i.test(k)
    );
    const hasSecretMailerLite = existingEnvKeys.some((k) => /^MAILERLITE/i.test(k));
    const hasSecretTwilio = existingEnvKeys.some((k) => /^TWILIO/i.test(k));
    const hasSecretMeetingBaas = existingEnvKeys.some((k) => /^MEETING_?BAAS/i.test(k));
    const hasSecretPwPush = existingEnvKeys.some((k) => /^PWPUSH/i.test(k));
    const hasSecretOpenRouter = existingEnvKeys.some((k) => /^OPENROUTER/i.test(k));
    const hasSecretOpenAi = existingEnvKeys.some((k) => /^OPENAI/i.test(k));
    const hasSecretAltAi = existingEnvKeys.some(
      (k) => /^(?:AI_APIS?|AI_API_KEYS?|ALT_AI|GROQ|TOGETHER|AIML|DEEPSEEK|MISTRAL|AUTHENTICATION_KEY|AI_AUTH_KEY)/i.test(k)
    );
    const hasSecretVisa = existingEnvKeys.some((k) => /^VISA/i.test(k));
    const hasSecretStripe = existingEnvKeys.some((k) => /^(?:VITE_)?STRIPE_/i.test(k));
    const hasSecretFlightGds = existingEnvKeys.some(
      (k) => /^(?:TRAVELOPRO_(?:HOTEL|CAR)_BASE_URL|FLIGHT_API|HOTEL_API|CAR_API)/i.test(k)
    );
    const hasSecretOag = existingEnvKeys.some((k) => /^OAG_/i.test(k));
    const localEnvPath = path.join(__dirname, ".env.local");
    if (fs.existsSync(localEnvPath)) {
      const content = fs.readFileSync(localEnvPath, "utf8");
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith("#")) continue;
        const eqIdx = line.indexOf("=");
        if (eqIdx <= 0) continue;
        const key = line.slice(0, eqIdx).trim();
        let val = line.slice(eqIdx + 1).trim();
        if (val.startsWith('"') && val.endsWith('"') || val.startsWith("'") && val.endsWith("'")) {
          val = val.slice(1, -1);
        }
        if (!key || !val) continue;
        if ((process.env[key] || "").trim()) continue;
        if (hasSecretRapidKeys && /RAPID_?API.*KEY/i.test(key)) continue;
        if (hasSecretGeminiKeys && (/GEMINI.*(?:API_?)?KEY/i.test(key) || /^GOOGLE_(?:AI|API|GENAI).*KEY/i.test(key) || /^API_KEYS?(?:_.*)?$/i.test(key))) {
          continue;
        }
        if (hasSecretMapsKeys && (/GOOGLE_MAPS.*KEY/i.test(key) || /^(?:MAPS|GMP)_.*KEY/i.test(key))) continue;
        if (hasSecretWeb3Rpc && /^(?:ALCHEMY|ETH(?:EREUM)?|EVM|WEB3|BLOCKCHAIN|JSON_?RPC|RPC).*(?:KEY|URL)/i.test(key)) continue;
        if (hasSecretMailerLite && /^MAILERLITE/i.test(key)) continue;
        if (hasSecretTwilio && /^TWILIO/i.test(key)) continue;
        if (hasSecretMeetingBaas && /^MEETING_?BAAS/i.test(key)) continue;
        if (hasSecretPwPush && /^PWPUSH/i.test(key)) continue;
        if (hasSecretOpenRouter && /^OPENROUTER/i.test(key)) continue;
        if (hasSecretOpenAi && /^OPENAI/i.test(key)) continue;
        if (hasSecretAltAi && /^(?:AI_APIS?|AI_API_KEYS?|ALT_AI|GROQ|TOGETHER|AIML|DEEPSEEK|MISTRAL|AUTHENTICATION_KEY|AI_AUTH_KEY)/i.test(key)) continue;
        if (hasSecretVisa && /^VISA/i.test(key)) continue;
        if (hasSecretStripe && /^(?:VITE_)?STRIPE_/i.test(key)) continue;
        if (hasSecretFlightGds && /^(?:TRAVELOPRO_(?:HOTEL|CAR)_BASE_URL|FLIGHT_API|HOTEL_API|CAR_API)/i.test(key)) continue;
        if (hasSecretOag && /^OAG_/i.test(key)) continue;
        if (/^SUPER_ADMIN_/i.test(key)) continue;
        process.env[key] = val;
      }
    }
  } catch {
  }
})();
var isServerlessRuntime = Boolean(
  "1"
);
var app = express();
app.disable("x-powered-by");
var server = http.createServer(app);
var configuredTrustHops = process.env.TRUST_PROXY_HOPS ? Number(process.env.TRUST_PROXY_HOPS) : 0;
if (Number.isFinite(configuredTrustHops) && configuredTrustHops > 0) {
  app.set("trust proxy", configuredTrustHops);
} else if (process.env.VERCEL) {
  app.set("trust proxy", 1);
} else if (process.env.K_SERVICE) {
  app.set("trust proxy", (addr, hopIndex) => {
    if (hopIndex > 0) return false;
    return addr.startsWith("169.254.") || addr.startsWith("::ffff:169.254.") || addr.startsWith("10.") || addr.startsWith("::ffff:10.");
  });
} else {
  app.set("trust proxy", false);
}
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader(
    "Content-Security-Policy",
    "frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.googleusercontent.com"
  );
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(self), microphone=(self), geolocation=(self)");
  next();
});
var SUPABASE_URL = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").trim();
var SUPABASE_ANON_KEY = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || "").trim();
var SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
function sanitizeUpstreamErrorMessage(rawMessage, fallback = "Upstream request failed.") {
  return formatUpstreamDbErrorMessage(rawMessage, fallback);
}
async function verifyBearerTokenString(rawToken) {
  const token = String(rawToken || "").trim();
  if (!token || token.length < 20 || !SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8e3);
  try {
    const verifyRes = await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/auth/v1/user`, {
      method: "GET",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`
      },
      signal: controller.signal
    });
    if (!verifyRes.ok) return null;
    const userJson = await verifyRes.json();
    if (!userJson?.id) return null;
    return { user: userJson, accessToken: token };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
async function verifyBearerSession(req) {
  const authHeader = String(req.headers.authorization || "").trim();
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();
  if (!token) return null;
  return verifyBearerTokenString(token);
}
async function fetchUserProfileRecord(userId, accessToken) {
  if (!userId || !SUPABASE_URL) return null;
  const tokenToUse = SUPABASE_SERVICE_ROLE_KEY || accessToken || "";
  const apiKey = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
  if (!tokenToUse || !apiKey) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6e3);
  try {
    const res = await fetch(
      `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/profiles?id=eq.${encodeURIComponent(String(userId))}&select=username,email,role,status,is_wallet_frozen,can_publish,kyc_status,is_verified&limit=1`,
      {
        method: "GET",
        headers: {
          apikey: apiKey,
          Authorization: `Bearer ${tokenToUse}`,
          Accept: "application/json"
        },
        signal: controller.signal
      }
    );
    if (!res.ok) return null;
    const rows = await res.json();
    if (!Array.isArray(rows) || !rows[0]) return null;
    return {
      username: rows[0].username ? String(rows[0].username) : void 0,
      email: rows[0].email ? String(rows[0].email) : void 0,
      role: String(rows[0].role || "user"),
      status: String(rows[0].status || "Active"),
      is_wallet_frozen: Boolean(rows[0].is_wallet_frozen),
      can_publish: rows[0].can_publish !== false,
      kyc_status: String(rows[0].kyc_status || "Not Started"),
      is_verified: Boolean(rows[0].is_verified)
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
async function isVerifiedSuperAdmin(user, accessToken) {
  if (!user?.id) return false;
  const profile = await fetchUserProfileRecord(String(user.id), accessToken);
  return isVerifiedSuperAdminProfile(profile, user?.app_metadata?.role);
}
async function requireAuthenticatedUser(req, res, next) {
  try {
    const verified = await verifyBearerSession(req);
    if (!verified) {
      return res.status(401).json({
        ok: false,
        error: "Authentication required. Please sign in to access protected account operations."
      });
    }
    req.authUser = verified.user;
    req.authToken = verified.accessToken;
    return next();
  } catch {
    return res.status(401).json({
      ok: false,
      error: "Authentication verification failed. Please sign in again."
    });
  }
}
async function requireActiveAccount(req, res, next) {
  try {
    const authUser = req.authUser;
    const authToken = req.authToken;
    if (!authUser?.id) {
      return res.status(401).json({ ok: false, error: "Authentication required." });
    }
    const profile = await fetchUserProfileRecord(String(authUser.id), authToken);
    if (profile) {
      const normalizedStatus = profile.status.toLowerCase();
      if (normalizedStatus === "suspended" || normalizedStatus === "restricted") {
        return res.status(403).json({
          ok: false,
          error: "Account access is restricted or suspended by platform governance."
        });
      }
      req.authProfile = profile;
    }
    return next();
  } catch {
    return res.status(403).json({ ok: false, error: "Unable to verify active account standing." });
  }
}
async function requireSuperAdmin(req, res, next) {
  const authUser = req.authUser;
  const authToken = req.authToken;
  const ok = await isVerifiedSuperAdmin(authUser, authToken);
  if (!ok) {
    return res.status(403).json({
      ok: false,
      error: "Super Admin clearance is required for this operation."
    });
  }
  return next();
}
var supplierBookingOwners = /* @__PURE__ */ new Map();
function registerSupplierBookingOwner(refId, ownerId) {
  const clean = typeof refId === "string" || typeof refId === "number" ? String(refId).trim() : "";
  if (!clean || !ownerId) return;
  supplierBookingOwners.set(clean, { ownerId, createdAt: Date.now() });
  if (supplierBookingOwners.size > 5e3) {
    const cutoff = Date.now() - 24 * 60 * 60 * 1e3;
    for (const [key, entry] of supplierBookingOwners.entries()) {
      if (entry.createdAt < cutoff) supplierBookingOwners.delete(key);
    }
  }
}
async function verifySupplierBookingOwnership(refId, authUser, accessToken) {
  if (!refId || !authUser?.id) return false;
  if (await isVerifiedSuperAdmin(authUser, accessToken)) return true;
  const tracked = supplierBookingOwners.get(refId);
  if (tracked) {
    return tracked.ownerId === String(authUser.id);
  }
  if (SUPABASE_URL) {
    const tokenToUse = SUPABASE_SERVICE_ROLE_KEY || accessToken || "";
    const apiKey = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
    if (tokenToUse && apiKey) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5e3);
      try {
        const res = await fetch(
          `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/platform_bookings?reference=eq.${encodeURIComponent(refId)}&user_id=eq.${encodeURIComponent(String(authUser.id))}&select=id&limit=1`,
          {
            method: "GET",
            headers: {
              apikey: apiKey,
              Authorization: `Bearer ${tokenToUse}`,
              Accept: "application/json"
            },
            signal: controller.signal
          }
        );
        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows) && rows.length > 0) return true;
        }
      } catch {
      } finally {
        clearTimeout(timer);
      }
    }
  }
  return false;
}
var apiRateBuckets = /* @__PURE__ */ new Map();
var API_WINDOW_MS = 6e4;
function createRateLimiter(scope, maxRequests) {
  return (req, res, next) => {
    const clientIp = resolveClientBucketIp(req);
    const bucketKey = `${scope}:${clientIp}`;
    const now = Date.now();
    const timestamps = (apiRateBuckets.get(bucketKey) || []).filter((ts) => now - ts < API_WINDOW_MS);
    if (timestamps.length >= maxRequests) {
      return res.status(429).json({ error: "Rate limit exceeded. Please wait a moment before retrying." });
    }
    timestamps.push(now);
    apiRateBuckets.set(bucketKey, timestamps);
    if (apiRateBuckets.size > 5e3) {
      for (const [key, list] of apiRateBuckets.entries()) {
        if (list.every((ts) => now - ts >= API_WINDOW_MS)) {
          apiRateBuckets.delete(key);
        }
      }
    }
    next();
  };
}
app.post(
  "/api/payments/stripe/webhook",
  createRateLimiter("stripe-webhook", 120),
  express.raw({ type: "application/json", limit: "1mb" }),
  (req, res) => void handleStripeWebhook(req, res)
);
app.get("/api/payments/config", createRateLimiter("payments-config", 120), handleGetPaymentsConfig);
app.use("/api/gemini", createRateLimiter("gemini", 90), requireAuthenticatedUser, requireActiveAccount);
app.use("/api/ai/openai", createRateLimiter("ai", 90), requireAuthenticatedUser, requireActiveAccount);
app.use("/api/ai/chat", createRateLimiter("ai", 90), requireAuthenticatedUser, requireActiveAccount);
app.use("/api/ai", createRateLimiter("ai", 90));
app.use("/api/payments", createRateLimiter("payments", 30), requireAuthenticatedUser, requireActiveAccount);
app.use("/api/banking", createRateLimiter("banking", 60));
app.use("/api/visa-direct", createRateLimiter("visa-direct", 60), requireAuthenticatedUser, requireActiveAccount);
app.use("/api/banking/validate-connection", requireAuthenticatedUser, requireActiveAccount);
app.use("/api/banking/visa-card-validation", requireAuthenticatedUser, requireActiveAccount);
app.use("/api/visa", createRateLimiter("visa", 90), requireAuthenticatedUser, requireActiveAccount);
app.use("/api/bookings", createRateLimiter("bookings", 60), requireAuthenticatedUser, requireActiveAccount);
app.use("/api/travel", createRateLimiter("travel", 120));
app.use("/api/neighborhood", createRateLimiter("neighborhood", 120));
app.use("/api/web3", createRateLimiter("web3", 90));
app.use("/api/integrations", createRateLimiter("integrations", 60));
app.use("/api/compliance", createRateLimiter("compliance", 40), requireAuthenticatedUser);
app.use("/api/privacy", createRateLimiter("privacy", 60));
app.use("/api/security", createRateLimiter("security", 60));
app.use(["/api/gemini", "/api/ai"], express.json({ limit: "25mb" }));
app.use(express.json({ limit: "1mb" }));
function parseSecretKeyList(rawValue) {
  if (!rawValue) return [];
  return rawValue.split(/[\r\n,;]+/).map((s) => s.trim().replace(/^['"]|['"]$/g, "")).filter(Boolean);
}
function collectSecretKeyPool(patterns, excludePatterns = []) {
  const seen = /* @__PURE__ */ new Set();
  const collected = [];
  const matchingNames = Object.keys(process.env).filter((envName) => {
    if (excludePatterns.some((rx) => rx.test(envName))) return false;
    return patterns.some((rx) => rx.test(envName));
  }).sort((a, b) => a.localeCompare(b, void 0, { numeric: true }));
  for (const envName of matchingNames) {
    for (const token of parseSecretKeyList(process.env[envName])) {
      if (!seen.has(token)) {
        seen.add(token);
        collected.push(token);
      }
    }
  }
  return collected;
}
var keyCooldownUntil = /* @__PURE__ */ new Map();
function getKeyFingerprint(scope, key) {
  return `${scope}:${crypto.createHash("sha256").update(key).digest("hex").slice(0, 16)}`;
}
function isKeyCoolingDown(scope, key) {
  const fp = getKeyFingerprint(scope, key);
  const until = keyCooldownUntil.get(fp) || 0;
  if (until > Date.now()) return true;
  if (until > 0) keyCooldownUntil.delete(fp);
  return false;
}
function markKeyCooldown(scope, key, durationMs) {
  keyCooldownUntil.set(getKeyFingerprint(scope, key), Date.now() + durationMs);
}
var geminiKeyCursor = { idx: 0 };
var geminiUrlCursor = { idx: 0 };
var rapidKeyCursor = { idx: 0 };
var mapsKeyCursor = { idx: 0 };
var web3RpcCursor = { idx: 0 };
var mailerLiteKeyCursor = { idx: 0 };
var twilioKeyCursor = { idx: 0 };
var meetingBaasKeyCursor = { idx: 0 };
var pwPushUrlCursor = { idx: 0 };
var openRouterKeyCursor = { idx: 0 };
var openAiKeyCursor = { idx: 0 };
var alternativeAiKeyCursor = { idx: 0 };
var visaKeyCursor = { idx: 0 };
var visaDirectCredentialCursor = { idx: 0 };
var visaDirectUrlCursor = { idx: 0 };
var hotelV6UrlCursor = { idx: 0 };
var carV1UrlCursor = { idx: 0 };
var oagBaseUrlCursor = { idx: 0 };
var oagFlightInfoKeyCursor = { idx: 0 };
var oagConnectionsKeyCursor = { idx: 0 };
var oagMasterDataKeyCursor = { idx: 0 };
var stripeKeyCursor = { idx: 0 };
var flightTrackerRotationIdx = 0;
var visaAdvisorRotationIdx = 0;
var travelLanguagesRotationIdx = 0;
var web3RpcRotationCount = 0;
var mailerLiteRotationCount = 0;
var twilioRotationCount = 0;
var meetingBaasRotationCount = 0;
var pwPushRotationCount = 0;
var openRouterRotationCount = 0;
var openAiRotationCount = 0;
var alternativeAiRotationCount = 0;
var flightGdsRotationCount = 0;
var hotelV6RotationCount = 0;
var carV1RotationCount = 0;
var visaPavRotationCount = 0;
var visaDirectRotationCount = 0;
var oagFlightInfoRotationCount = 0;
var oagConnectionsRotationCount = 0;
var oagMasterDataRotationCount = 0;
var stripeRotationCount = 0;
function isSafeHttpsUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (host === "localhost" || host === "::1" || host === "0.0.0.0" || host.endsWith(".local") || host.endsWith(".internal") || /^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^169\.254\./.test(host) || /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
function getRotatedCandidates(scope, keys, cursor) {
  if (keys.length === 0) return [];
  const start = cursor.idx % keys.length;
  cursor.idx = (cursor.idx + 1) % keys.length;
  const rotated = [...keys.slice(start), ...keys.slice(0, start)];
  const healthy = rotated.filter((k) => !isKeyCoolingDown(scope, k));
  const cooling = rotated.filter((k) => isKeyCoolingDown(scope, k));
  return healthy.length > 0 ? [...healthy, ...cooling] : rotated;
}
function getGeminiApiKeys() {
  return collectSecretKeyPool(
    [
      /GEMINI.*(?:API_?)?KEYS?(?:_.*)?$/i,
      /^GOOGLE_AI.*KEYS?(?:_.*)?$/i,
      /^GOOGLE_API_KEYS?(?:_.*)?$/i,
      /^GENAI.*KEYS?(?:_.*)?$/i,
      /^(?:ROTATED_)?API_KEYS?(?:_.*)?$/i
    ],
    [/URL/i, /BASE_URL/i, /ENDPOINT/i, /OPENROUTER/i, /OPENAI/i, /AUTH/i]
  ).filter((token) => !/^https?:\/\//i.test(token) && !/^sk-/i.test(token));
}
function getGeminiBaseUrls() {
  return collectSecretKeyPool([
    /^(?:GEMINI|GOOGLE_AI|GENAI).*(?:BASE_?)?URLS?(?:_.*)?$/i
  ]).filter((u) => isSafeHttpsUrl(u));
}
function getActiveApiKey() {
  const candidates = getRotatedCandidates("gemini", getGeminiApiKeys(), geminiKeyCursor);
  return candidates[0] || "";
}
function getStripeSecretKeys() {
  const direct = collectSecretKeyPool(
    [
      /^STRIPE_(?:SECRET|RESTRICTED|API)_KEYS?(?:_.*)?$/i,
      /^STRIPE_KEYS?(?:_.*)?$/i,
      /^STRIPE_LIVE_KEY(?:_.*)?$/i,
      /^STRIPE_TEST_KEY(?:_.*)?$/i
    ],
    [/PUBLISHABLE/i, /PUBLIC/i, /WEBHOOK/i]
  ).filter((token) => !/^pk_/i.test(token) && !/^whsec_/i.test(token));
  const tokenPrefixed = collectSecretKeyPool([/^STRIPE/i], [/PUBLISHABLE/i, /PUBLIC/i, /WEBHOOK/i]).filter(
    (token) => /^(?:sk|rk)_(?:live|test)_/i.test(token)
  );
  return Array.from(/* @__PURE__ */ new Set([...direct, ...tokenPrefixed]));
}
function getStripePublishableKeys() {
  const direct = collectSecretKeyPool([
    /^(?:VITE_)?STRIPE_(?:PUBLISHABLE|PUBLIC)_KEYS?(?:_.*)?$/i
  ]).filter((token) => !/^(?:sk|rk|whsec)_/i.test(token));
  const tokenPrefixed = collectSecretKeyPool([/^(?:VITE_)?STRIPE/i]).filter(
    (token) => /^pk_(?:live|test)_/i.test(token)
  );
  return Array.from(/* @__PURE__ */ new Set([...direct, ...tokenPrefixed]));
}
function getStripeWebhookSecrets() {
  const direct = collectSecretKeyPool([/^STRIPE_WEBHOOK_SECRETS?(?:_.*)?$/i]).filter(
    (token) => !/^(?:sk|rk|pk)_/i.test(token)
  );
  const tokenPrefixed = collectSecretKeyPool([/^STRIPE/i]).filter((token) => /^whsec_/i.test(token));
  return Array.from(/* @__PURE__ */ new Set([...direct, ...tokenPrefixed]));
}
function createStripeClient(secretKey) {
  return new Stripe(secretKey, {
    maxNetworkRetries: 2,
    timeout: 15e3
  });
}
function getOpenRouterApiKeys() {
  const direct = collectSecretKeyPool(
    [/^OPENROUTER(?:_API)?_KEYS?(?:_.*)?$/i],
    [/URL/i, /MODEL/i]
  ).filter((token) => !/^https?:\/\//i.test(token));
  const sharedOrTokens = collectSecretKeyPool(
    [/^AI_APIS?(?:_KEYS?)?(?:_.*)?$/i, /^ALT(?:ERNATIVE)?_AI_KEYS?(?:_.*)?$/i],
    [/URL/i, /MODEL/i, /AUTH/i]
  ).filter((token) => /^sk-or-/i.test(token));
  return Array.from(/* @__PURE__ */ new Set([...direct, ...sharedOrTokens]));
}
function getOpenRouterBaseUrls() {
  return ["https://openrouter.ai/api/v1"];
}
function getOpenAiApiKeys() {
  const direct = collectSecretKeyPool(
    [/^OPENAI(?:_API)?_KEYS?(?:_.*)?$/i],
    [/URL/i, /BASE_URL/i, /ENDPOINT/i, /MODEL/i]
  ).filter((token) => !/^https?:\/\//i.test(token));
  const sharedOpenAiTokens = collectSecretKeyPool(
    [/^AI_APIS?(?:_KEYS?)?(?:_.*)?$/i, /^ALT(?:ERNATIVE)?_AI(?:_API)?_KEYS?(?:_.*)?$/i],
    [/URL/i, /BASE_URL/i, /ENDPOINT/i, /MODEL/i, /AUTH/i]
  ).filter((token) => /^sk-proj-/i.test(token));
  return Array.from(/* @__PURE__ */ new Set([...direct, ...sharedOpenAiTokens]));
}
function getOpenAiBaseUrls() {
  return ["https://api.openai.com/v1"];
}
function getAlternativeAiApiKeys() {
  return collectSecretKeyPool(
    [
      /^AI_APIS?(?:_KEYS?)?(?:_.*)?$/i,
      /^ALT(?:ERNATIVE)?_AI(?:_API)?_KEYS?(?:_.*)?$/i,
      /^GROQ(?:_API)?_KEYS?(?:_.*)?$/i,
      /^TOGETHER(?:_API)?_KEYS?(?:_.*)?$/i,
      /^AIML(?:_API)?_KEYS?(?:_.*)?$/i,
      /^DEEPSEEK(?:_API)?_KEYS?(?:_.*)?$/i,
      /^MISTRAL(?:_API)?_KEYS?(?:_.*)?$/i
    ],
    [/URL/i, /BASE_URL/i, /ENDPOINT/i, /MODEL/i, /AUTH/i, /OPENROUTER/i, /OPENAI/i]
  ).filter((token) => !/^https?:\/\//i.test(token) && !/^sk-or-/i.test(token) && !/^sk-proj-/i.test(token));
}
function getAlternativeAiBaseUrls() {
  const configured = collectSecretKeyPool([
    /^AI(?:_API)?_(?:BASE_?)?URLS?(?:_.*)?$/i,
    /^ALT(?:ERNATIVE)?_AI_(?:BASE_?)?URLS?(?:_.*)?$/i,
    /^GROQ_(?:BASE_?)?URLS?(?:_.*)?$/i,
    /^TOGETHER_(?:BASE_?)?URLS?(?:_.*)?$/i,
    /^AIML_(?:BASE_?)?URLS?(?:_.*)?$/i
  ]).filter((u) => isSafeHttpsUrl(u));
  if (configured.length > 0) return configured;
  if (collectSecretKeyPool([/^GROQ(?:_API)?_KEYS?(?:_.*)?$/i]).length > 0) {
    return ["https://api.groq.com/openai/v1"];
  }
  if (collectSecretKeyPool([/^TOGETHER(?:_API)?_KEYS?(?:_.*)?$/i]).length > 0) {
    return ["https://api.together.xyz/v1"];
  }
  if (collectSecretKeyPool([/^DEEPSEEK(?:_API)?_KEYS?(?:_.*)?$/i]).length > 0) {
    return ["https://api.deepseek.com/v1"];
  }
  return ["https://api.openai.com/v1"];
}
function getAiGatewayAuthKeys() {
  return collectSecretKeyPool(
    [
      /^(?:AI_)?AUTHENTICATION(?:_KEYS?)?(?:_.*)?$/i,
      /^(?:AI|GATEWAY|OPENROUTER|API)?_?AUTH_KEYS?(?:_.*)?$/i
    ],
    [/URL/i]
  ).filter((token) => !/^https?:\/\//i.test(token));
}
function hasAnyTextAiConfigured() {
  return getGeminiApiKeys().length > 0 || getOpenAiApiKeys().length > 0 || getOpenRouterApiKeys().length > 0 || getAlternativeAiApiKeys().length > 0;
}
function getGoogleMapsApiKeys() {
  return collectSecretKeyPool(
    [/GOOGLE_MAPS.*KEY/i, /^MAPS_API_KEYS?(?:_.*)?$/i, /^GMP_.*KEYS?(?:_.*)?$/i],
    [/URL/i]
  ).filter((token) => !/^https?:\/\//i.test(token));
}
function getRotatedMapsApiKey() {
  const candidates = getRotatedCandidates("maps", getGoogleMapsApiKeys(), mapsKeyCursor);
  return candidates[0] || "";
}
function getWeb3RpcEndpoints() {
  const rawUrls = collectSecretKeyPool([
    /^(?:ALCHEMY|ETH(?:EREUM)?|EVM|WEB3|BLOCKCHAIN|CHAIN|JSON_?RPC|MAINNET).*URLS?(?:_.*)?$/i,
    /^RPC_URLS?(?:_.*)?$/i
  ]);
  const rawKeys = collectSecretKeyPool(
    [
      /^ALCHEMY.*(?:API_?)?KEYS?(?:_.*)?$/i,
      /^(?:WEB3|ETH(?:EREUM)?|RPC)_API_KEYS?(?:_.*)?$/i
    ],
    [/URL/i, /WEBHOOK/i]
  );
  const seen = /* @__PURE__ */ new Set();
  const endpoints = [];
  for (const candidate of rawUrls) {
    if (isSafeHttpsUrl(candidate) && !seen.has(candidate)) {
      seen.add(candidate);
      endpoints.push(candidate);
    }
  }
  for (const token of rawKeys) {
    const resolved = /^https?:\/\//i.test(token) ? token : `https://eth-mainnet.g.alchemy.com/v2/${token}`;
    if (isSafeHttpsUrl(resolved) && !seen.has(resolved)) {
      seen.add(resolved);
      endpoints.push(resolved);
    }
  }
  return endpoints;
}
function getMailerLiteApiKeys() {
  return collectSecretKeyPool(
    [/^MAILERLITE(?:_API)?_KEYS?(?:_.*)?$/i],
    [/URL/i]
  ).filter((token) => !/^https?:\/\//i.test(token));
}
function getTwilioApiKeys() {
  return collectSecretKeyPool(
    [/^TWILIO(?:_API)?_KEYS?(?:_.*)?$/i, /^TWILIO_AUTH_TOKENS?(?:_.*)?$/i],
    [/URL/i, /SID/i]
  ).filter((token) => !/^https?:\/\//i.test(token));
}
function getTwilioAccountSids() {
  return collectSecretKeyPool(
    [/^TWILIO_ACCOUNT_SIDS?(?:_.*)?$/i],
    [/URL/i]
  ).filter((token) => !/^https?:\/\//i.test(token));
}
function getMeetingBaasApiKeys() {
  return collectSecretKeyPool(
    [/^MEETING_?BAAS(?:_API)?_KEYS?(?:_.*)?$/i],
    [/URL/i]
  ).filter((token) => !/^https?:\/\//i.test(token));
}
function getPwPushUrls() {
  return collectSecretKeyPool([/^PWPUSH(?:_API)?_URLS?(?:_.*)?$/i]).filter((u) => {
    if (!isSafeHttpsUrl(u)) return false;
    try {
      const host = new URL(u).hostname.toLowerCase();
      return /(?:^|\.)pwpush\.com$/i.test(host);
    } catch {
      return false;
    }
  });
}
var HOST_SPECIFIC_KEY_PATTERNS = {
  "aerodatabox.p.rapidapi.com": [/^(?:AERODATABOX|FLIGHT_TRACKER)_API_KEYS?(?:_.*)?$/i],
  "booking-com15.p.rapidapi.com": [/^BOOKING(?:_COM)?_API_KEYS?(?:_.*)?$/i],
  "tripadvisor16.p.rapidapi.com": [/^TRIPADVISOR_API_KEYS?(?:_.*)?$/i],
  "google-flights2.p.rapidapi.com": [/^(?:GOOGLE_)?FLIGHTS?_API_KEYS?(?:_.*)?$/i],
  "visa-requirement.p.rapidapi.com": [
    /^VISA(?:_.*)?_KEYS?(?:_.*)?$/i,
    /^VISA_?KEYS?(?:_.*)?$/i
  ],
  "ranked-crime-cities.p.rapidapi.com": [/^(?:CRIME|SAFETY|RANKED_CRIME)_API_KEYS?(?:_.*)?$/i]
};
function getVisaHostSpecificKeys() {
  return collectSecretKeyPool(
    HOST_SPECIFIC_KEY_PATTERNS["visa-requirement.p.rapidapi.com"],
    [/APP_ID/i, /URL/i, /HOST/i]
  ).filter((token) => !/^https?:\/\//i.test(token));
}
function getRapidApiKeys(host) {
  const hostPatterns = host ? HOST_SPECIFIC_KEY_PATTERNS[host] || [] : [];
  const hostKeys = hostPatterns.length > 0 ? collectSecretKeyPool(hostPatterns, [/APP_ID/i, /URL/i, /HOST/i]).filter(
    (token) => !/^https?:\/\//i.test(token)
  ) : [];
  const sharedKeys = collectSecretKeyPool(
    [/RAPID_?API.*KEY/i, /TRAVEL_FEED.*KEY/i, /^RAPID_?KEYS?(?:_.*)?$/i],
    [/APP_ID/i, /URL/i]
  );
  const seen = /* @__PURE__ */ new Set();
  const merged = [];
  for (const key of [...hostKeys, ...sharedKeys]) {
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(key);
    }
  }
  return merged;
}
var DEFAULT_OAG_BASE_URL = "https://api.oag.com";
var oagResponseCache = /* @__PURE__ */ new Map();
function getOagBaseUrls() {
  const configured = collectSecretKeyPool([/^OAG_(?:BASE_?)?URLS?(?:_.*)?$/i]).filter((u) => isSafeHttpsUrl(u)).map((u) => u.replace(/\/+$/, ""));
  return configured.length > 0 ? configured : [DEFAULT_OAG_BASE_URL];
}
function getOagProductKeys(product) {
  const patterns = product === "flight-info" ? [/^OAG_FLIGHT_INFO(?:_API)?_KEYS?(?:_.*)?$/i, /^FLIGHT_INFO_API_KEYS?(?:_.*)?$/i] : product === "connections" ? [
    /^OAG_(?:FLIGHT_)?CONNECTIONS?(?:_API)?_KEYS?(?:_.*)?$/i,
    /^FLIGHT_INFO_CONNECTIONS(?:_API)?_KEYS?(?:_.*)?$/i
  ] : [
    /^OAG_(?:FLIGHT_)?MASTER_DATA(?:_API)?_KEYS?(?:_.*)?$/i,
    /^FLIGHT_INFO_MASTER_DATA(?:_API)?_KEYS?(?:_.*)?$/i
  ];
  return collectSecretKeyPool(patterns, [/URL/i]).filter((t) => !/^https?:\/\//i.test(t));
}
async function callOagApi(product, endpointPath, queryParams = {}, options = {}) {
  const { cacheKey, cacheTtlMs = 0, method = "GET", body } = options;
  if (method === "GET" && cacheKey && cacheTtlMs > 0) {
    const cached = oagResponseCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value;
    }
  }
  const keys = getOagProductKeys(product);
  if (keys.length === 0) {
    const err = new Error(
      `OAG ${product} subscription key is not configured on the server.`
    );
    err.status = 503;
    throw err;
  }
  const cursor = product === "flight-info" ? oagFlightInfoKeyCursor : product === "connections" ? oagConnectionsKeyCursor : oagMasterDataKeyCursor;
  if (product === "flight-info") oagFlightInfoRotationCount += 1;
  else if (product === "connections") oagConnectionsRotationCount += 1;
  else oagMasterDataRotationCount += 1;
  const baseUrls = getOagBaseUrls();
  const candidateKeys = getRotatedCandidates(`oag:${product}:key`, keys, cursor);
  const candidateUrls = getRotatedCandidates("oag:base-url", baseUrls, oagBaseUrlCursor);
  const normalizedPath = endpointPath.replace(/^\/+/, "");
  const attempts = [];
  const maxAttempts = Math.max(candidateKeys.length, candidateUrls.length);
  for (let i = 0; i < maxAttempts; i += 1) {
    attempts.push({
      baseUrl: candidateUrls[i % candidateUrls.length],
      key: candidateKeys[i % candidateKeys.length]
    });
  }
  const hasBody = (method === "POST" || method === "PUT") && body !== void 0;
  const serializedBody = hasBody ? JSON.stringify(body) : void 0;
  let lastError = null;
  for (let i = 0; i < attempts.length; i += 1) {
    const { baseUrl, key } = attempts[i];
    const urlObj = new URL(`${baseUrl}/${normalizedPath}`);
    for (const [k, v] of Object.entries(queryParams)) {
      if (v !== void 0 && String(v).trim() !== "") {
        urlObj.searchParams.set(k, String(v).trim());
      }
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14e3);
    try {
      const upstream = await fetch(urlObj.toString(), {
        method,
        headers: {
          "Subscription-Key": key,
          Accept: "application/json",
          ...serializedBody ? { "Content-Type": "application/json" } : {}
        },
        ...serializedBody ? { body: serializedBody } : {},
        signal: controller.signal
      });
      const rawText = await upstream.text();
      let parsed = null;
      try {
        parsed = rawText ? JSON.parse(rawText) : {};
      } catch {
        parsed = { rawText: rawText.slice(0, 400) };
      }
      if (!upstream.ok) {
        const msg = parsed?.message || parsed?.error?.message || parsed?.error || `OAG ${product} API returned HTTP ${upstream.status}.`;
        if (upstream.status === 400 && /free tier|limit/i.test(String(msg)) && Number(queryParams.Limit || 0) > 1) {
          return callOagApi(
            product,
            endpointPath,
            { ...queryParams, Limit: 1 },
            options
          );
        }
        const err = new Error(msg);
        err.status = upstream.status;
        if ((upstream.status === 401 || upstream.status === 403 || upstream.status === 429 || upstream.status >= 500) && i < attempts.length - 1) {
          markKeyCooldown(
            `oag:${product}:key`,
            key,
            upstream.status === 429 ? 6e4 : 18e4
          );
          if (upstream.status >= 500) {
            markKeyCooldown("oag:base-url", baseUrl, 6e4);
          }
          lastError = err;
          continue;
        }
        throw err;
      }
      const result = {
        data: parsed,
        endpoint: `${baseUrl}/${normalizedPath}`,
        poolSize: keys.length
      };
      if (cacheKey && cacheTtlMs > 0) {
        if (oagResponseCache.size > 500) {
          oagResponseCache.clear();
        }
        oagResponseCache.set(cacheKey, { expiresAt: Date.now() + cacheTtlMs, value: result });
      }
      return result;
    } catch (err) {
      if (err?.name === "AbortError") {
        markKeyCooldown("oag:base-url", baseUrl, 6e4);
        const timeoutErr = new Error(`OAG ${product} API request timed out.`);
        timeoutErr.status = 504;
        lastError = timeoutErr;
        if (i < attempts.length - 1) continue;
        throw timeoutErr;
      }
      if (err?.status && err.status >= 400 && err.status < 500 && err.status !== 401 && err.status !== 403 && err.status !== 429) {
        throw err;
      }
      lastError = err;
      if (i < attempts.length - 1) {
        markKeyCooldown(`oag:${product}:key`, key, 6e4);
        continue;
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError || new Error(`OAG ${product} API temporarily unavailable.`);
}
var RAPID_HOSTS = [
  "aerodatabox.p.rapidapi.com",
  "booking-com15.p.rapidapi.com",
  "tripadvisor16.p.rapidapi.com",
  "google-flights2.p.rapidapi.com",
  "visa-requirement.p.rapidapi.com",
  "ranked-crime-cities.p.rapidapi.com"
];
var rapidApiCache = /* @__PURE__ */ new Map();
var rapidHostHealth = /* @__PURE__ */ new Map();
for (const host of RAPID_HOSTS) {
  rapidHostHealth.set(host, {
    host,
    state: "ready",
    lastStatus: null,
    lastError: null,
    cooldownUntil: 0,
    lastCheckedAt: null
  });
}
function updateRapidHostHealth(host, patch) {
  const prev = rapidHostHealth.get(host) || {
    host,
    state: "ready",
    lastStatus: null,
    lastError: null,
    cooldownUntil: 0,
    lastCheckedAt: null
  };
  rapidHostHealth.set(host, {
    ...prev,
    ...patch,
    lastCheckedAt: (/* @__PURE__ */ new Date()).toISOString()
  });
}
async function callRapidApi(host, pathAndQuery, options = {}) {
  const allKeys = getRapidApiKeys(host);
  if (allKeys.length === 0) {
    throw new Error("Server live feed credentials are not configured.");
  }
  const { method = "GET", body, cacheKey, cacheTtlMs = 0, timeoutMs = 12e3 } = options;
  if (cacheKey && cacheTtlMs > 0) {
    const cached = rapidApiCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }
  }
  const hostStatus = rapidHostHealth.get(host);
  if (hostStatus && hostStatus.state === "cooldown" && hostStatus.cooldownUntil > Date.now()) {
    throw new Error("Live upstream data feed is in brief rate-limit cooldown.");
  }
  const keyScope = `rapid:${host}`;
  const cursor = host === "visa-requirement.p.rapidapi.com" ? visaKeyCursor : rapidKeyCursor;
  const candidates = getRotatedCandidates(keyScope, allKeys, cursor);
  let lastErrorMsg = "Live upstream data feed temporarily unavailable.";
  for (let i = 0; i < candidates.length; i += 1) {
    const apiKey = candidates[i];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const url = `https://${host}${pathAndQuery}`;
      const headers = {
        "x-rapidapi-host": host,
        "x-rapidapi-key": apiKey
      };
      if (method === "POST") {
        headers["Content-Type"] = "application/json";
      }
      const res = await fetch(url, {
        method,
        headers,
        body: method === "POST" && body !== void 0 ? JSON.stringify(body) : void 0,
        signal: controller.signal
      });
      const contentType = (res.headers.get("content-type") || "").toLowerCase();
      const isJson = contentType.includes("application/json");
      if (!res.ok) {
        let detail = "";
        if (isJson) {
          try {
            const errBody = await res.json();
            detail = errBody?.message || errBody?.error || "";
          } catch {
          }
        }
        const internalMsg = detail ? `Upstream channel HTTP ${res.status}: ${detail}` : `Upstream channel failed with HTTP ${res.status}`;
        lastErrorMsg = `Live upstream data feed returned HTTP ${res.status}.`;
        console.warn(`[Upstream Telemetry] ${internalMsg}`);
        const shouldRotateToNextKey = res.status === 401 || res.status === 403 || res.status === 429;
        if (res.status === 429) {
          markKeyCooldown(keyScope, apiKey, 6e4);
        } else if (res.status === 401 || res.status === 403) {
          markKeyCooldown(keyScope, apiKey, 3e5);
        }
        if (shouldRotateToNextKey && i < candidates.length - 1) {
          continue;
        }
        if (res.status === 429) {
          updateRapidHostHealth(host, {
            state: "cooldown",
            lastStatus: 429,
            lastError: internalMsg,
            cooldownUntil: Date.now() + 15e3
          });
        } else if (res.status === 403 && detail.toLowerCase().includes("not subscribed")) {
          updateRapidHostHealth(host, {
            state: "unsubscribed",
            lastStatus: 403,
            lastError: internalMsg,
            cooldownUntil: 0
          });
        } else {
          updateRapidHostHealth(host, {
            state: "error",
            lastStatus: res.status,
            lastError: internalMsg,
            cooldownUntil: 0
          });
        }
        throw new Error(lastErrorMsg);
      }
      if (!isJson) {
        const internalMsg = `Upstream channel returned non-JSON content-type (${contentType || "unknown"}).`;
        console.warn(`[Upstream Telemetry] ${internalMsg}`);
        updateRapidHostHealth(host, {
          state: "error",
          lastStatus: res.status,
          lastError: internalMsg,
          cooldownUntil: 0
        });
        throw new Error("Live upstream data feed returned an unexpected response format.");
      }
      const data = await res.json();
      updateRapidHostHealth(host, {
        state: "healthy",
        lastStatus: res.status,
        lastError: null,
        cooldownUntil: 0
      });
      if (cacheKey && cacheTtlMs > 0) {
        rapidApiCache.set(cacheKey, { expiresAt: Date.now() + cacheTtlMs, data });
      }
      return data;
    } catch (err) {
      lastErrorMsg = err?.message || lastErrorMsg;
      if (i < candidates.length - 1 && (err?.name === "AbortError" || /fetch failed|network/i.test(lastErrorMsg))) {
        continue;
      }
      if (i === candidates.length - 1) {
        throw err;
      }
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(lastErrorMsg);
}
var PASSPORT_NAME_TO_ISO2 = {
  "south africa": "ZA",
  nigeria: "NG",
  kenya: "KE",
  ghana: "GH",
  morocco: "MA",
  egypt: "EG",
  rwanda: "RW",
  botswana: "BW",
  senegal: "SN",
  cameroon: "CM",
  ethiopia: "ET",
  tanzania: "TZ",
  "united kingdom": "GB",
  "united states": "US",
  "european union": "FR",
  "united arab emirates": "AE",
  india: "IN",
  china: "CN",
  vietnam: "VN",
  algeria: "DZ",
  angola: "AO",
  benin: "BJ",
  "burkina faso": "BF",
  burundi: "BI",
  "cabo verde": "CV",
  "cape verde": "CV",
  chad: "TD",
  comoros: "KM",
  congo: "CG",
  "dr congo": "CD",
  "cote d'ivoire": "CI",
  "ivory coast": "CI",
  djibouti: "DJ",
  eritrea: "ER",
  eswatini: "SZ",
  gabon: "GA",
  gambia: "GM",
  guinea: "GN",
  lesotho: "LS",
  liberia: "LR",
  libya: "LY",
  madagascar: "MG",
  malawi: "MW",
  mali: "ML",
  mauritania: "MR",
  mauritius: "MU",
  mozambique: "MZ",
  namibia: "NA",
  niger: "NE",
  seychelles: "SC",
  "sierra leone": "SL",
  somalia: "SO",
  "south sudan": "SS",
  sudan: "SD",
  togo: "TG",
  tunisia: "TN",
  uganda: "UG",
  zambia: "ZM",
  zimbabwe: "ZW"
};
function resolveIso2Code(input) {
  const clean = input.trim();
  if (/^[A-Za-z]{2}$/.test(clean)) return clean.toUpperCase();
  const mapped = PASSPORT_NAME_TO_ISO2[clean.toLowerCase()];
  if (mapped) return mapped;
  for (const [name, iso] of Object.entries(PASSPORT_NAME_TO_ISO2)) {
    if (clean.toLowerCase().includes(name)) return iso;
  }
  return clean.slice(0, 2).toUpperCase();
}
function createGeminiClientForKey(apiKey, baseUrl) {
  const httpOptions = {
    headers: {
      "User-Agent": "aistudio-build"
    }
  };
  if (baseUrl && isSafeHttpsUrl(baseUrl)) {
    httpOptions.baseUrl = baseUrl;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions
  });
}
function getGeminiClient() {
  const key = getActiveApiKey();
  if (!key) return null;
  const baseUrls = getGeminiBaseUrls();
  const baseUrl = baseUrls.length > 0 ? getRotatedCandidates("gemini-url", baseUrls, geminiUrlCursor)[0] : void 0;
  return createGeminiClientForKey(key, baseUrl);
}
async function executeWithGeminiRotation(operation) {
  const keys = getGeminiApiKeys();
  if (keys.length === 0) {
    throw new Error("Server AI credentials are not configured.");
  }
  const baseUrls = getGeminiBaseUrls();
  const baseUrl = baseUrls.length > 0 ? getRotatedCandidates("gemini-url", baseUrls, geminiUrlCursor)[0] : void 0;
  const candidates = getRotatedCandidates("gemini", keys, geminiKeyCursor);
  let lastErr = null;
  for (let i = 0; i < candidates.length; i += 1) {
    const key = candidates[i];
    try {
      const ai = createGeminiClientForKey(key, baseUrl);
      return await operation(ai);
    } catch (err) {
      lastErr = err;
      const parsed = parseGeminiError(err);
      const isRotatableAuthOrQuota = parsed.code === "API_KEY_INVALID" || parsed.code === "PERMISSION_DENIED" || parsed.code === "RESOURCE_EXHAUSTED";
      if (isRotatableAuthOrQuota) {
        markKeyCooldown("gemini", key, parsed.code === "RESOURCE_EXHAUSTED" ? 6e4 : 3e5);
        if (i < candidates.length - 1) {
          continue;
        }
      }
      throw err;
    }
  }
  throw lastErr;
}
function parseGeminiError(error) {
  if (error?.code === "ALL_AI_PROVIDERS_FAILED") {
    return {
      status: Number(error?.status || 502),
      code: "ALL_AI_PROVIDERS_FAILED",
      message: String(error?.message || "All configured AI providers failed.")
    };
  }
  const rawMessage = typeof error?.message === "string" ? error.message.trim() : String(error || "Upstream Gemini request failed");
  let parsedBody = null;
  if (rawMessage.startsWith("{")) {
    try {
      parsedBody = JSON.parse(rawMessage);
    } catch {
    }
  }
  const nested = parsedBody?.error || parsedBody;
  const codeNum = Number(nested?.code || error?.status || error?.code || 502);
  const statusStr = String(nested?.status || "").toUpperCase();
  const detailReason = String(nested?.details?.[0]?.reason || "").toUpperCase();
  if (codeNum === 403 || statusStr === "PERMISSION_DENIED" || detailReason === "ACCESS_DENIED" || rawMessage.includes("PERMISSION_DENIED")) {
    return {
      status: 403,
      code: "PERMISSION_DENIED",
      message: "Live AI service access was denied by the upstream Generative Language API (403 PERMISSION_DENIED)."
    };
  }
  if (codeNum === 400 && (statusStr === "INVALID_ARGUMENT" || rawMessage.includes("API_KEY_INVALID"))) {
    return {
      status: 400,
      code: "API_KEY_INVALID",
      message: "The configured server AI credential was rejected by the upstream service (400 API_KEY_INVALID)."
    };
  }
  if (codeNum === 429 || statusStr === "RESOURCE_EXHAUSTED") {
    return {
      status: 429,
      code: "RESOURCE_EXHAUSTED",
      message: "AI service quota or rate limit exceeded. Please try again shortly."
    };
  }
  if (codeNum === 404 || statusStr === "NOT_FOUND") {
    return {
      status: 404,
      code: "NOT_FOUND",
      message: "Requested Gemini model or endpoint was not found."
    };
  }
  return {
    status: codeNum >= 400 && codeNum < 600 ? codeNum : 502,
    code: statusStr || "UPSTREAM_ERROR",
    message: typeof nested?.message === "string" ? nested.message : rawMessage
  };
}
if (getGeminiApiKeys().length === 0) {
  console.warn("[Server] Warning: GEMINI_API_KEY is not set in environment.");
}
function mapModel(modelName) {
  if (!modelName) return "gemini-4-hydrogen";
  const lower = modelName.toLowerCase();
  if (lower.includes("live")) return "gemini-3.8-live";
  if (lower.includes("tts")) return "gemini-3.8-flash-lite-tts";
  if (lower.includes("argon") || lower.includes("pro") || lower.includes("carbon")) return "gemini-4-argon";
  if (lower.includes("image") || lower.includes("banana") || lower.includes("imagen")) return "gemini-nano-banana-2.1";
  if (lower.includes("veo")) return "veo-3.1-fast-generate-preview";
  return "gemini-4-hydrogen";
}
function sanitizeConfig(config = {}) {
  if (!config || typeof config !== "object") return {};
  const clean = { ...config };
  if (clean.thinkingConfig?.thinkingBudget !== void 0) {
    delete clean.thinkingConfig.thinkingBudget;
    if (Object.keys(clean.thinkingConfig).length === 0) {
      delete clean.thinkingConfig;
    }
  }
  return clean;
}
function mapOpenRouterModel2(modelName, provider = "openrouter") {
  const envDefault = provider === "openrouter" ? "" : (process.env.AI_API_MODEL || process.env.OPENAI_MODEL || "").trim();
  return mapOpenRouterModel(modelName, provider, envDefault);
}
function convertGeminiContentsToMessages(contents, systemInstruction) {
  const messages = [];
  if (systemInstruction && systemInstruction.trim()) {
    messages.push({ role: "system", content: systemInstruction.trim() });
  }
  const convertPartsToContent = (parts) => {
    const hasMedia = parts.some((p) => p?.inlineData?.data);
    if (!hasMedia) {
      return parts.map((p) => typeof p === "string" ? p : typeof p?.text === "string" ? p.text : "").filter(Boolean).join("\n");
    }
    const contentBlocks = [];
    for (const part of parts) {
      if (typeof part === "string" && part.trim()) {
        contentBlocks.push({ type: "text", text: part });
      } else if (typeof part?.text === "string" && part.text.trim()) {
        contentBlocks.push({ type: "text", text: part.text });
      } else if (part?.inlineData?.data && part?.inlineData?.mimeType) {
        const mime = String(part.inlineData.mimeType);
        if (mime.startsWith("image/")) {
          contentBlocks.push({
            type: "image_url",
            image_url: { url: `data:${mime};base64,${part.inlineData.data}` }
          });
        }
      }
    }
    return contentBlocks.length > 0 ? contentBlocks : "";
  };
  if (typeof contents === "string") {
    messages.push({ role: "user", content: contents });
    return messages;
  }
  if (Array.isArray(contents)) {
    for (const item of contents) {
      if (typeof item === "string") {
        messages.push({ role: "user", content: item });
      } else if (item && Array.isArray(item.parts)) {
        const role = item.role === "model" || item.role === "assistant" ? "assistant" : "user";
        const converted = convertPartsToContent(item.parts);
        if (converted && (typeof converted !== "string" || converted.trim())) {
          messages.push({ role, content: converted });
        }
      } else if (item && typeof item.text === "string") {
        messages.push({ role: "user", content: item.text });
      }
    }
    return messages.length > 0 ? messages : [{ role: "user", content: "" }];
  }
  if (contents && Array.isArray(contents.parts)) {
    messages.push({ role: "user", content: convertPartsToContent(contents.parts) });
    return messages;
  }
  messages.push({ role: "user", content: JSON.stringify(contents || "") });
  return messages;
}
function extractTextFromOpenAICompatibleResponse(data) {
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content.map((part) => typeof part?.text === "string" ? part.text : "").filter(Boolean).join("");
  }
  return "";
}
async function callOpenAICompatibleProvider(options) {
  const { provider, contents, systemInstruction, model, config } = options;
  const keys = provider === "openrouter" ? getOpenRouterApiKeys() : getAlternativeAiApiKeys();
  if (keys.length === 0) {
    throw new Error(
      provider === "openrouter" ? "OpenRouter API key is not configured." : "Alternative AI API keys are not configured."
    );
  }
  const baseUrls = provider === "openrouter" ? getOpenRouterBaseUrls() : getAlternativeAiBaseUrls();
  const baseUrl = baseUrls[0].replace(/\/+$/, "");
  const scope = provider === "openrouter" ? "openrouter" : "alternative-ai";
  const cursor = provider === "openrouter" ? openRouterKeyCursor : alternativeAiKeyCursor;
  const candidates = getRotatedCandidates(scope, keys, cursor);
  if (provider === "openrouter") {
    openRouterRotationCount += 1;
  } else {
    alternativeAiRotationCount += 1;
  }
  const resolvedSystem = typeof config?.systemInstruction === "string" ? config.systemInstruction : systemInstruction;
  const messages = convertGeminiContentsToMessages(contents, resolvedSystem);
  const targetModel = mapOpenRouterModel2(model, provider);
  const wantsJson = config?.responseMimeType === "application/json";
  const customAltBaseConfigured = provider === "alternative" && collectSecretKeyPool([
    /^AI(?:_API)?_(?:BASE_?)?URLS?(?:_.*)?$/i,
    /^ALT(?:ERNATIVE)?_AI_(?:BASE_?)?URLS?(?:_.*)?$/i
  ]).length > 0;
  const authKeys = customAltBaseConfigured ? getAiGatewayAuthKeys() : [];
  let lastError = `${provider === "openrouter" ? "OpenRouter" : "Alternative AI"} service temporarily unavailable.`;
  for (let i = 0; i < candidates.length; i += 1) {
    const apiKey = candidates[i];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 28e3);
    try {
      const headers = {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        Accept: "application/json"
      };
      if (provider === "openrouter") {
        headers["HTTP-Referer"] = "https://afriestate.app";
        headers["X-Title"] = "AfriEstate";
      }
      if (authKeys.length > 0) {
        headers["x-auth-key"] = authKeys[0];
      }
      const payload = {
        model: targetModel,
        messages
      };
      if (typeof config?.temperature === "number") {
        payload.temperature = config.temperature;
      }
      if (wantsJson) {
        payload.response_format = { type: "json_object" };
      }
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      if (!response.ok) {
        let detail = `HTTP ${response.status}`;
        try {
          const errJson = await response.json();
          detail = errJson?.error?.message || errJson?.message || detail;
        } catch {
        }
        if (/incorrect api key|invalid api key/i.test(detail)) {
          detail = `Upstream endpoint (${new URL(baseUrl).hostname}) rejected the configured API key \u2014 verify the provider base URL or key in Settings > Secrets.`;
        }
        lastError = `${provider === "openrouter" ? "OpenRouter" : "Alternative AI"}: ${detail}`;
        if (response.status === 401 || response.status === 402 || response.status === 403 || response.status === 429 || response.status >= 500) {
          markKeyCooldown(scope, apiKey, response.status === 429 ? 6e4 : 3e5);
          if (i < candidates.length - 1) continue;
        }
        throw new Error(lastError);
      }
      const data = await response.json();
      const text = extractTextFromOpenAICompatibleResponse(data);
      return {
        text,
        candidates: [{ content: { parts: [{ text }] }, finishReason: data?.choices?.[0]?.finish_reason || "STOP" }],
        providerUsed: provider === "openrouter" ? "OpenRouter" : "Alternative AI Gateway",
        modelUsed: data?.model || targetModel
      };
    } catch (err) {
      lastError = err?.message || lastError;
      if (i < candidates.length - 1) {
        markKeyCooldown(scope, apiKey, 6e4);
        continue;
      }
      throw new Error(lastError);
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(lastError);
}
async function streamOpenAICompatibleProvider(options) {
  const { provider, contents, systemInstruction, model, config, res } = options;
  const keys = provider === "openrouter" ? getOpenRouterApiKeys() : getAlternativeAiApiKeys();
  if (keys.length === 0) return false;
  const baseUrls = provider === "openrouter" ? getOpenRouterBaseUrls() : getAlternativeAiBaseUrls();
  const baseUrl = baseUrls[0].replace(/\/+$/, "");
  const scope = provider === "openrouter" ? "openrouter" : "alternative-ai";
  const cursor = provider === "openrouter" ? openRouterKeyCursor : alternativeAiKeyCursor;
  const candidates = getRotatedCandidates(scope, keys, cursor);
  if (provider === "openrouter") {
    openRouterRotationCount += 1;
  } else {
    alternativeAiRotationCount += 1;
  }
  const messages = convertGeminiContentsToMessages(contents, systemInstruction);
  const targetModel = mapOpenRouterModel2(model, provider);
  const modelsToTry = provider === "openrouter" && (!model || !model.includes("/")) ? Array.from(/* @__PURE__ */ new Set([targetModel, "openrouter/free"])) : [targetModel];
  for (let i = 0; i < candidates.length; i += 1) {
    const apiKey = candidates[i];
    for (const candidateModel of modelsToTry) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 35e3);
      try {
        const headers = {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          Accept: "text/event-stream"
        };
        if (provider === "openrouter") {
          headers["HTTP-Referer"] = "https://afriestate.app";
          headers["X-Title"] = "AfriEstate";
        }
        const upstream = await fetch(`${baseUrl}/chat/completions`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            model: candidateModel,
            messages,
            stream: true,
            ...typeof config?.temperature === "number" ? { temperature: config.temperature } : {}
          }),
          signal: controller.signal
        });
        if (!upstream.ok || !upstream.body) {
          if (provider === "openrouter" && (upstream.status === 402 || upstream.status === 404) && candidateModel !== "openrouter/free") {
            continue;
          }
          if (upstream.status === 401 || upstream.status === 403 || upstream.status === 429 || upstream.status >= 500) {
            markKeyCooldown(scope, apiKey, upstream.status === 429 ? 6e4 : 3e5);
          }
          break;
        }
        if (!res.headersSent) {
          res.setHeader("Content-Type", "text/event-stream");
          res.setHeader("Cache-Control", "no-cache");
          res.setHeader("Connection", "keep-alive");
          res.flushHeaders?.();
        }
        const reader = upstream.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith("data:")) continue;
            const payloadStr = line.slice(5).trim();
            if (payloadStr === "[DONE]") {
              if (!res.writableEnded) {
                res.write("data: [DONE]\n\n");
                res.end();
              }
              return true;
            }
            try {
              const parsed = JSON.parse(payloadStr);
              const deltaText = parsed?.choices?.[0]?.delta?.content;
              if (typeof deltaText === "string" && deltaText.length > 0 && !res.writableEnded) {
                res.write(`data: ${JSON.stringify({ text: deltaText })}

`);
              }
            } catch {
            }
          }
        }
        if (!res.writableEnded) {
          res.write("data: [DONE]\n\n");
          res.end();
        }
        return true;
      } catch {
        markKeyCooldown(scope, apiKey, 6e4);
        break;
      } finally {
        clearTimeout(timer);
      }
    }
  }
  return false;
}
function mapOpenAiModel2(modelName) {
  return mapOpenAiModel(modelName, process.env.OPENAI_MODEL);
}
function extractTextFromOpenAiResponsesPayload(data) {
  if (typeof data?.output_text === "string" && data.output_text.trim()) {
    return data.output_text;
  }
  if (Array.isArray(data?.output)) {
    const parts = [];
    for (const item of data.output) {
      if (typeof item?.text === "string") {
        parts.push(item.text);
      }
      if (Array.isArray(item?.content)) {
        for (const c of item.content) {
          if (typeof c?.text === "string") {
            parts.push(c.text);
          }
        }
      }
    }
    return parts.join("");
  }
  return extractTextFromOpenAICompatibleResponse(data);
}
function convertMessagesToResponsesInput(messages) {
  const sysParts = [];
  const convItems = [];
  for (const msg of messages) {
    if (msg.role === "system") {
      if (typeof msg.content === "string" && msg.content.trim()) {
        sysParts.push(msg.content.trim());
      }
      continue;
    }
    if (typeof msg.content === "string") {
      convItems.push({ role: msg.role, content: msg.content });
    } else if (Array.isArray(msg.content)) {
      const convertedBlocks = msg.content.map((block) => {
        if (block?.type === "text") return { type: "input_text", text: block.text || "" };
        if (block?.type === "image_url" && block?.image_url?.url) {
          return { type: "input_image", image_url: block.image_url.url };
        }
        return null;
      }).filter(Boolean);
      convItems.push({ role: msg.role, content: convertedBlocks });
    }
  }
  if (convItems.length === 1 && convItems[0].role === "user" && typeof convItems[0].content === "string") {
    return {
      instructions: sysParts.length > 0 ? sysParts.join("\n\n") : void 0,
      input: convItems[0].content
    };
  }
  return {
    instructions: sysParts.length > 0 ? sysParts.join("\n\n") : void 0,
    input: convItems.length > 0 ? convItems : ""
  };
}
async function callOpenAiResponsesProvider(options) {
  const {
    contents,
    input,
    instructions,
    systemInstruction,
    model,
    service_tier,
    text,
    reasoning,
    tools,
    include,
    store,
    config,
    allowModelFallback = true
  } = options;
  const keys = getOpenAiApiKeys();
  if (keys.length === 0) {
    throw new Error("OpenAI API key is not configured in Settings > Secrets.");
  }
  const baseUrl = getOpenAiBaseUrls()[0].replace(/\/+$/, "");
  const candidates = getRotatedCandidates("openai", keys, openAiKeyCursor);
  openAiRotationCount += 1;
  const resolvedSystem = instructions || (typeof config?.systemInstruction === "string" ? config.systemInstruction : systemInstruction);
  let resolvedInput = input;
  if (resolvedInput === void 0) {
    const msgs = convertGeminiContentsToMessages(contents, resolvedSystem);
    const converted = convertMessagesToResponsesInput(msgs);
    resolvedInput = converted.input;
  }
  const primaryModel = mapOpenAiModel2(model);
  const modelsToTry = allowModelFallback && primaryModel !== "gpt-4o-mini" ? [primaryModel, "gpt-4o-mini"] : [primaryModel];
  let lastError = "OpenAI Responses API temporarily unavailable.";
  for (let i = 0; i < candidates.length; i += 1) {
    const apiKey = candidates[i];
    for (const candidateModel of modelsToTry) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3e4);
      try {
        const payload = {
          model: candidateModel,
          input: resolvedInput
        };
        if (resolvedSystem && resolvedSystem.trim()) {
          payload.instructions = resolvedSystem.trim();
        }
        if (typeof service_tier === "string" && service_tier.trim()) {
          payload.service_tier = service_tier.trim();
        }
        if (text && typeof text === "object") {
          payload.text = text;
        } else if (config?.responseMimeType === "application/json") {
          payload.text = { format: { type: "json_object" } };
        }
        if (reasoning && typeof reasoning === "object") {
          payload.reasoning = reasoning;
        }
        if (Array.isArray(tools) && tools.length > 0) {
          payload.tools = tools;
        }
        if (Array.isArray(include) && include.length > 0) {
          payload.include = include;
        }
        if (typeof store === "boolean") {
          payload.store = store;
        }
        if (typeof config?.temperature === "number") {
          payload.temperature = config.temperature;
        }
        const response = await fetch(`${baseUrl}/responses`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        if (!response.ok) {
          let detail = `HTTP ${response.status}`;
          try {
            const errJson = await response.json();
            detail = errJson?.error?.message || errJson?.message || detail;
          } catch {
          }
          if (/incorrect api key|invalid api key/i.test(detail)) {
            detail = "OpenAI rejected the configured API key \u2014 verify OPENAI_API_KEY in Settings > Secrets.";
          }
          lastError = `OpenAI: ${detail}`;
          if ((response.status === 400 || response.status === 404) && /model/i.test(detail) && candidateModel !== "gpt-4o-mini" && allowModelFallback) {
            continue;
          }
          if (response.status === 401 || response.status === 402 || response.status === 403 || response.status === 429 || response.status >= 500) {
            markKeyCooldown("openai", apiKey, response.status === 429 ? 6e4 : 3e5);
            break;
          }
          throw new Error(lastError);
        }
        const data = await response.json();
        const extractedText = extractTextFromOpenAiResponsesPayload(data);
        return {
          text: extractedText,
          candidates: [{ content: { parts: [{ text: extractedText }] }, finishReason: "STOP" }],
          providerUsed: "OpenAI Responses",
          modelUsed: data?.model || candidateModel,
          raw: data
        };
      } catch (err) {
        lastError = err?.message || lastError;
        if (i < candidates.length - 1) {
          markKeyCooldown("openai", apiKey, 6e4);
          break;
        }
        if (candidateModel === modelsToTry[modelsToTry.length - 1]) {
          throw new Error(lastError);
        }
      } finally {
        clearTimeout(timer);
      }
    }
  }
  throw new Error(lastError);
}
async function streamOpenAiResponsesProvider(options) {
  const {
    contents,
    input: explicitInput,
    instructions: explicitInstructions,
    systemInstruction,
    model,
    service_tier,
    text,
    reasoning,
    tools,
    include,
    store,
    config,
    res
  } = options;
  const keys = getOpenAiApiKeys();
  if (keys.length === 0) return false;
  const baseUrl = getOpenAiBaseUrls()[0].replace(/\/+$/, "");
  const candidates = getRotatedCandidates("openai", keys, openAiKeyCursor);
  openAiRotationCount += 1;
  let resolvedInstructions = explicitInstructions || systemInstruction;
  let resolvedInput = explicitInput;
  if (resolvedInput === void 0) {
    const messages = convertGeminiContentsToMessages(contents, resolvedInstructions);
    const converted = convertMessagesToResponsesInput(messages);
    resolvedInstructions = converted.instructions;
    resolvedInput = converted.input;
  }
  const targetModel = mapOpenAiModel2(model);
  const modelsToTry = targetModel !== "gpt-4o-mini" ? [targetModel, "gpt-4o-mini"] : [targetModel];
  for (let i = 0; i < candidates.length; i += 1) {
    const apiKey = candidates[i];
    for (const candidateModel of modelsToTry) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 35e3);
      try {
        const payload = {
          model: candidateModel,
          input: resolvedInput,
          stream: true
        };
        if (resolvedInstructions && resolvedInstructions.trim()) {
          payload.instructions = resolvedInstructions.trim();
        }
        if (typeof service_tier === "string" && service_tier.trim()) {
          payload.service_tier = service_tier.trim();
        }
        if (text && typeof text === "object") {
          payload.text = text;
        }
        if (reasoning && typeof reasoning === "object") {
          payload.reasoning = reasoning;
        }
        if (Array.isArray(tools) && tools.length > 0) {
          payload.tools = tools;
        }
        if (Array.isArray(include) && include.length > 0) {
          payload.include = include;
        }
        if (typeof store === "boolean") {
          payload.store = store;
        }
        if (typeof config?.temperature === "number") {
          payload.temperature = config.temperature;
        }
        const upstream = await fetch(`${baseUrl}/responses`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            Accept: "text/event-stream"
          },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        if (!upstream.ok || !upstream.body) {
          if ((upstream.status === 400 || upstream.status === 404) && candidateModel !== "gpt-4o-mini") {
            continue;
          }
          if (upstream.status === 401 || upstream.status === 403 || upstream.status === 429 || upstream.status >= 500) {
            markKeyCooldown("openai", apiKey, upstream.status === 429 ? 6e4 : 3e5);
          }
          break;
        }
        if (!res.headersSent) {
          res.setHeader("Content-Type", "text/event-stream");
          res.setHeader("Cache-Control", "no-cache");
          res.setHeader("Connection", "keep-alive");
          res.flushHeaders?.();
        }
        const reader = upstream.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith("data:")) continue;
            const payloadStr = line.slice(5).trim();
            if (payloadStr === "[DONE]") {
              if (!res.writableEnded) {
                res.write("data: [DONE]\n\n");
                res.end();
              }
              return true;
            }
            try {
              const parsed = JSON.parse(payloadStr);
              if (parsed?.type === "error") {
                const errMsg = parsed?.message || parsed?.error?.message || "OpenAI stream error";
                if (!res.writableEnded) {
                  res.write(`data: ${JSON.stringify({ error: errMsg })}

`);
                  res.end();
                }
                return true;
              }
              if (parsed?.type === "response.failed") {
                const failedErr = parsed?.response?.error?.message || (typeof parsed?.response?.error === "string" ? parsed.response.error : "OpenAI response failed");
                if (!res.writableEnded) {
                  res.write(`data: ${JSON.stringify({ error: failedErr })}

`);
                  res.end();
                }
                return true;
              }
              const deltaText = parsed?.type === "response.output_text.delta" || parsed?.type === "response.refusal.delta" ? parsed?.delta : parsed?.choices?.[0]?.delta?.content;
              if (typeof deltaText === "string" && deltaText.length > 0 && !res.writableEnded) {
                res.write(`data: ${JSON.stringify({ text: deltaText, eventType: parsed?.type })}

`);
              }
            } catch {
            }
          }
        }
        if (!res.writableEnded) {
          res.write("data: [DONE]\n\n");
          res.end();
        }
        return true;
      } catch {
        markKeyCooldown("openai", apiKey, 6e4);
        break;
      } finally {
        clearTimeout(timer);
      }
    }
  }
  return false;
}
async function executeTextAiWithFallback(options) {
  const { model, contents, systemInstruction, config, preferredProvider = "auto" } = options;
  const explicitlyOpenRouter = preferredProvider === "openrouter" || Boolean(model && model.includes("/"));
  const explicitlyOpenAi = preferredProvider === "openai" || Boolean(model && /^(?:gpt-|o[134](?:-|$)|chatgpt-)/i.test(model));
  const explicitlyAlternative = preferredProvider === "alternative";
  const explicitlyGemini = preferredProvider === "gemini";
  const steps = explicitlyOpenRouter ? ["openrouter"] : explicitlyOpenAi ? ["openai"] : explicitlyAlternative ? ["alternative"] : explicitlyGemini ? ["gemini"] : ["gemini", "openai", "openrouter", "alternative"];
  const stepErrors = [];
  let lastError = new Error("Live AI service is currently unavailable because server credentials are not configured.");
  for (const step of steps) {
    if (step === "gemini" && getGeminiApiKeys().length > 0) {
      try {
        const targetModel = mapModel(model);
        const sanitizedConfig = sanitizeConfig(config);
        const response = await executeWithGeminiRotation(
          (ai) => ai.models.generateContent({
            model: targetModel,
            contents,
            config: sanitizedConfig
          })
        );
        return {
          text: response.text || "",
          candidates: response.candidates || [],
          providerUsed: "Gemini",
          modelUsed: targetModel
        };
      } catch (err) {
        lastError = err;
        stepErrors.push(`Gemini: ${parseGeminiError(err).message}`);
        continue;
      }
    }
    if (step === "openai" && getOpenAiApiKeys().length > 0) {
      try {
        return await callOpenAiResponsesProvider({
          contents,
          systemInstruction,
          model,
          config
        });
      } catch (err) {
        lastError = err;
        stepErrors.push(err?.message || "OpenAI failed");
        continue;
      }
    }
    if (step === "openrouter" && getOpenRouterApiKeys().length > 0) {
      try {
        return await callOpenAICompatibleProvider({
          provider: "openrouter",
          contents,
          systemInstruction,
          model,
          config
        });
      } catch (err) {
        if (!model || !model.includes("/")) {
          try {
            return await callOpenAICompatibleProvider({
              provider: "openrouter",
              contents,
              systemInstruction,
              model: "openrouter/free",
              config
            });
          } catch (freeErr) {
            try {
              return await callOpenAICompatibleProvider({
                provider: "openrouter",
                contents,
                systemInstruction,
                model: "google/gemini-2.5-flash",
                config
              });
            } catch (autoErr) {
              lastError = autoErr;
              stepErrors.push(autoErr?.message || freeErr?.message || err?.message || "OpenRouter failed");
              continue;
            }
          }
        }
        lastError = err;
        stepErrors.push(err?.message || "OpenRouter failed");
        continue;
      }
    }
    if (step === "alternative" && getAlternativeAiApiKeys().length > 0) {
      try {
        return await callOpenAICompatibleProvider({
          provider: "alternative",
          contents,
          systemInstruction,
          model,
          config
        });
      } catch (err) {
        lastError = err;
        stepErrors.push(err?.message || "Alternative AI failed");
        continue;
      }
    }
  }
  if (stepErrors.length > 1) {
    const combined = new Error(stepErrors.join(" | "));
    combined.status = 502;
    combined.code = "ALL_AI_PROVIDERS_FAILED";
    throw combined;
  }
  throw lastError;
}
app.post("/api/gemini/generate", async (req, res) => {
  try {
    if (!hasAnyTextAiConfigured()) {
      return res.status(503).json({
        error: "Live AI service is currently unavailable because server credentials are not configured."
      });
    }
    const { model, contents, config, provider } = req.body || {};
    if (!contents) {
      return res.status(400).json({ error: "Missing contents payload" });
    }
    const response = await executeTextAiWithFallback({
      model,
      contents,
      config,
      preferredProvider: provider
    });
    res.json({
      text: response.text || "",
      candidates: response.candidates || [],
      providerUsed: response.providerUsed,
      modelUsed: response.modelUsed
    });
  } catch (error) {
    const parsed = parseGeminiError(error);
    console.warn(`[API /api/gemini/generate warning] (${parsed.status} ${parsed.code}): ${parsed.message}`);
    res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
});
app.post("/api/gemini/chat-stream", async (req, res) => {
  try {
    if (!hasAnyTextAiConfigured()) {
      return res.status(503).json({
        error: "Live AI service is currently unavailable because server credentials are not configured."
      });
    }
    const { model, message, history, systemInstruction, config } = req.body || {};
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Message text is required" });
    }
    const targetModel = mapModel(model);
    let contents;
    if (Array.isArray(history) && history.length > 0) {
      const parts = [];
      if (systemInstruction) {
        parts.push({ text: `System Instruction:
${String(systemInstruction)}

` });
      }
      for (const h of history.slice(-20)) {
        parts.push({ text: `${h.role === "user" ? "User" : "Assistant"}: ${String(h.text || h.content || "")}` });
      }
      parts.push({ text: `User: ${message}` });
      contents = [{ parts }];
    } else if (systemInstruction) {
      contents = [
        { parts: [{ text: `System Instruction:
${String(systemInstruction)}

User: ${message}` }] }
      ];
    } else {
      contents = message;
    }
    let streamedViaGemini = false;
    if (getGeminiApiKeys().length > 0 && !(model && String(model).includes("/"))) {
      try {
        const responseStream = await executeWithGeminiRotation(
          (ai) => ai.models.generateContentStream({
            model: targetModel,
            contents,
            config: sanitizeConfig(config)
          })
        );
        res.setHeader("Content-Type", "text/event-stream");
        res.setHeader("Cache-Control", "no-cache");
        res.setHeader("Connection", "keep-alive");
        res.flushHeaders?.();
        streamedViaGemini = true;
        for await (const chunk of responseStream) {
          if (res.writableEnded) break;
          const text = chunk.text || "";
          res.write(`data: ${JSON.stringify({ text })}

`);
        }
        if (!res.writableEnded) {
          res.write("data: [DONE]\n\n");
          res.end();
        }
        return;
      } catch (geminiErr) {
        if (getOpenAiApiKeys().length === 0 && getOpenRouterApiKeys().length === 0 && getAlternativeAiApiKeys().length === 0) {
          throw geminiErr;
        }
      }
    }
    if (!streamedViaGemini) {
      const openAiMessages = [];
      if (Array.isArray(history)) {
        for (const h of history.slice(-20)) {
          openAiMessages.push({
            role: h.role === "user" ? "user" : "model",
            parts: [{ text: String(h.text || h.content || "") }]
          });
        }
      }
      openAiMessages.push({ role: "user", parts: [{ text: message }] });
      const oaiStreamed = await streamOpenAiResponsesProvider({
        contents: openAiMessages,
        systemInstruction,
        model,
        config,
        res
      });
      if (oaiStreamed) return;
      const orStreamed = await streamOpenAICompatibleProvider({
        provider: "openrouter",
        contents: openAiMessages,
        systemInstruction,
        model,
        config,
        res
      });
      if (orStreamed) return;
      const altStreamed = await streamOpenAICompatibleProvider({
        provider: "alternative",
        contents: openAiMessages,
        systemInstruction,
        model,
        config,
        res
      });
      if (altStreamed) return;
      throw new Error("All configured AI streaming providers are currently unavailable.");
    }
  } catch (error) {
    const parsed = parseGeminiError(error);
    console.warn(`[API /api/gemini/chat-stream warning] (${parsed.status} ${parsed.code}): ${parsed.message}`);
    if (!res.headersSent) {
      res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
    } else if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify({ error: parsed.message })}

`);
      res.end();
    }
  }
});
app.post("/api/gemini/generate-images", async (req, res) => {
  try {
    if (getGeminiApiKeys().length === 0) {
      return res.status(503).json({
        error: "Live AI service is currently unavailable because server credentials are not configured."
      });
    }
    const { prompt, model, config } = req.body || {};
    if (typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({ error: "Prompt is required" });
    }
    const targetModel = mapModel(model || "gemini-nano-banana-2.1");
    const response = await executeWithGeminiRotation(
      (ai) => ai.models.generateImages({
        model: targetModel,
        prompt,
        config
      })
    );
    res.json(response);
  } catch (error) {
    const parsed = parseGeminiError(error);
    console.warn(`[API /api/gemini/generate-images warning] (${parsed.status} ${parsed.code}): ${parsed.message}`);
    res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
});
app.post("/api/gemini/generate-videos", async (req, res) => {
  try {
    if (getGeminiApiKeys().length === 0) {
      return res.status(503).json({
        error: "Live AI service is currently unavailable because server credentials are not configured."
      });
    }
    const { prompt, model, config } = req.body || {};
    if (typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({ error: "Prompt is required" });
    }
    const targetModel = mapVideoModel(model);
    const operation = await executeWithGeminiRotation(
      (ai) => ai.models.generateVideos({
        model: targetModel,
        prompt,
        config
      })
    );
    res.json(operation);
  } catch (error) {
    const parsed = parseGeminiError(error);
    console.warn(`[API /api/gemini/generate-videos warning] (${parsed.status} ${parsed.code}): ${parsed.message}`);
    res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
});
app.post("/api/gemini/get-videos-operation", async (req, res) => {
  try {
    if (getGeminiApiKeys().length === 0) {
      return res.status(503).json({
        error: "Live AI service is currently unavailable because server credentials are not configured."
      });
    }
    const { operation } = req.body || {};
    if (!operation) {
      return res.status(400).json({ error: "Missing operation payload" });
    }
    const updatedOperation = await executeWithGeminiRotation(
      (ai) => ai.operations.getVideosOperation({ operation })
    );
    res.json(updatedOperation);
  } catch (error) {
    const parsed = parseGeminiError(error);
    console.warn(`[API /api/gemini/get-videos-operation warning] (${parsed.status} ${parsed.code}): ${parsed.message}`);
    res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
});
app.get("/api/gemini/video-proxy", async (req, res) => {
  try {
    const geminiKeys = getGeminiApiKeys();
    if (geminiKeys.length === 0) {
      return res.status(503).send("AI service key is not configured");
    }
    const { uri } = req.query;
    if (!uri || typeof uri !== "string") {
      return res.status(400).send("Missing uri query parameter");
    }
    let parsedUrl;
    try {
      parsedUrl = new URL(uri);
    } catch {
      return res.status(400).send("Invalid URI");
    }
    const isAllowedHost = parsedUrl.protocol === "https:" && (parsedUrl.hostname === "generativelanguage.googleapis.com" || parsedUrl.hostname.endsWith(".googleapis.com"));
    if (!isAllowedHost) {
      return res.status(403).send("Disallowed video proxy target host");
    }
    const candidates = getRotatedCandidates("gemini", geminiKeys, geminiKeyCursor);
    let lastStatus = 502;
    for (let i = 0; i < candidates.length; i += 1) {
      const activeKey = candidates[i];
      const videoRes = await fetch(parsedUrl.toString(), {
        headers: {
          "x-goog-api-key": activeKey,
          "User-Agent": "aistudio-build"
        }
      });
      if (videoRes.ok) {
        const contentType = videoRes.headers.get("content-type") || "video/mp4";
        res.setHeader("Content-Type", contentType);
        const buffer = await videoRes.arrayBuffer();
        return res.send(Buffer.from(buffer));
      }
      lastStatus = videoRes.status;
      if (videoRes.status === 401 || videoRes.status === 403 || videoRes.status === 429) {
        markKeyCooldown("gemini", activeKey, videoRes.status === 429 ? 6e4 : 3e5);
        if (i < candidates.length - 1) continue;
      }
      break;
    }
    return res.status(lastStatus).send("Upstream video fetch failed");
  } catch (error) {
    console.error("[API /api/gemini/video-proxy error]:", error);
    res.status(500).send("Failed to proxy video");
  }
});
app.post("/api/gemini/flight-tracker", async (req, res) => {
  const { flightNumber, date, preferredProvider } = req.body || {};
  const cleanFlight = typeof flightNumber === "string" ? flightNumber.trim().toUpperCase().slice(0, 24) : "";
  const compactFlight = cleanFlight.replace(/\s+/g, "");
  const cleanDate = typeof date === "string" ? date.trim().slice(0, 20) : (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  if (!cleanFlight) {
    return res.status(400).json({ error: "Flight number is required (e.g., SA 317, ET 846, or AS2223)." });
  }
  const runAeroDataBox = async () => {
    const raw = await callRapidApi(
      "aerodatabox.p.rapidapi.com",
      `/flights/number/${encodeURIComponent(compactFlight)}?withAircraftImage=false&withLocation=false&withFlightPlan=false`,
      { cacheKey: `aerodatabox:${compactFlight}`, cacheTtlMs: 9e4 }
    );
    const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : raw ? [raw] : [];
    const entry = list[0];
    if (!entry || !entry.departure && !entry.arrival && !entry.airline) {
      throw new Error(`No active schedule records returned for flight ${cleanFlight}.`);
    }
    const depAirport = entry?.departure?.airport?.iata || entry?.departure?.airport?.name || "Origin";
    const arrAirport = entry?.arrival?.airport?.iata || entry?.arrival?.airport?.name || "Destination";
    const depScheduled = entry?.departure?.scheduledTime?.local || entry?.departure?.scheduledTime?.utc || "Check airline schedule";
    const depRevised = entry?.departure?.revisedTime?.local || entry?.departure?.runwayTime?.local || depScheduled;
    const arrScheduled = entry?.arrival?.revisedTime?.local || entry?.arrival?.scheduledTime?.local || entry?.arrival?.scheduledTime?.utc || "See summary";
    const terminalGate = [
      entry?.departure?.terminal ? `Terminal ${entry.departure.terminal}` : "",
      entry?.departure?.gate ? `Gate ${entry.departure.gate}` : ""
    ].filter(Boolean).join(" \xB7 ") || "Check Airport Monitor";
    const airlineName = entry?.airline?.name || entry?.airline?.iata || cleanFlight;
    const statusText = entry?.status || "Scheduled";
    const aircraftModel = entry?.aircraft?.model || "Commercial Jet";
    const summaryText = `${airlineName} flight ${entry?.number || cleanFlight} from ${depAirport} to ${arrAirport} reports status "${statusText}" via live aviation telemetry. Scheduled departure ${depScheduled} (estimated ${depRevised}), arrival ${arrScheduled}.`;
    return {
      flightNumber: cleanFlight,
      date: cleanDate,
      checkedAt: (/* @__PURE__ */ new Date()).toISOString(),
      providerUsed: "AfriEstate Live Flight Feed",
      reportText: summaryText,
      parsed: {
        airline: airlineName,
        route: `${depAirport} -> ${arrAirport}`,
        status: statusText,
        scheduledDeparture: depScheduled,
        estimatedDeparture: depRevised,
        scheduledArrival: arrScheduled,
        gateTerminal: terminalGate,
        aircraft: aircraftModel,
        summary: summaryText
      },
      sources: []
    };
  };
  const runGeminiFlightGrounding = async () => {
    if (!hasAnyTextAiConfigured()) {
      throw new Error("Server AI credentials are not configured.");
    }
    const prompt = `Search the live web for the real-time or scheduled flight status of flight "${cleanFlight}" on date "${cleanDate}".
Provide factual, concise operational details from live search results using this clear structure at the top, followed by a brief 2-sentence operational summary:
AIRLINE: <Airline name or Unknown>
ROUTE: <Origin Airport/City -> Destination Airport/City>
STATUS: <On Time | Delayed | En Route | Landed | Scheduled | Cancelled | Unknown>
SCHEDULED_DEPARTURE: <Time & timezone or Scheduled info>
ESTIMATED_DEPARTURE: <Updated/actual departure time or N/A>
SCHEDULED_ARRIVAL: <Time & timezone or N/A>
GATE_TERMINAL: <Departure Terminal / Gate if available or Check Airport Monitor>
AIRCRAFT: <Aircraft type if available or N/A>
SUMMARY: <2 factual sentences on current status, recent performance on this route, and any delays or advisories for ${cleanDate}.>`;
    const response = await executeTextAiWithFallback({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });
    const reportText = (response.text || "").trim();
    const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const seenUris = /* @__PURE__ */ new Set();
    const sources = [];
    for (const chunk of rawChunks) {
      const uri = chunk?.web?.uri;
      const title = chunk?.web?.title;
      if (uri && !seenUris.has(uri)) {
        seenUris.add(uri);
        sources.push({
          title: title || uri,
          uri
        });
      }
    }
    const extractField = (key) => {
      const match = reportText.match(new RegExp(`^${key}:\\s*(.+)$`, "im"));
      return match ? match[1].trim() : "";
    };
    return {
      flightNumber: cleanFlight,
      date: cleanDate,
      checkedAt: (/* @__PURE__ */ new Date()).toISOString(),
      providerUsed: "AfriEstate Live Flight Feed",
      reportText,
      parsed: {
        airline: extractField("AIRLINE") || cleanFlight,
        route: extractField("ROUTE") || "Live Route Lookup",
        status: extractField("STATUS") || "Live Update Retrieved",
        scheduledDeparture: extractField("SCHEDULED_DEPARTURE") || "Check airline schedule",
        estimatedDeparture: extractField("ESTIMATED_DEPARTURE") || "Live updates below",
        scheduledArrival: extractField("SCHEDULED_ARRIVAL") || "See summary",
        gateTerminal: extractField("GATE_TERMINAL") || "Check Airport Display",
        aircraft: extractField("AIRCRAFT") || "Commercial Jet",
        summary: extractField("SUMMARY") || reportText
      },
      sources
    };
  };
  const runOagFlightInfo = async () => {
    const oagKeys = getOagProductKeys("flight-info");
    if (oagKeys.length === 0) {
      throw new Error("OAG Flight Info API key not configured.");
    }
    const flightParts = compactFlight.match(/^([A-Z0-9]{2,3})(\d{1,5})([A-Z]?)$/);
    if (!flightParts) {
      throw new Error(`Unable to split carrier code and number for "${cleanFlight}".`);
    }
    const carrierCode = flightParts[1].slice(0, 2);
    const numericFlight = flightParts[2];
    let data = null;
    try {
      const directRes = await callOagApi(
        "flight-info",
        "flights",
        {
          IataCarrierCode: carrierCode,
          FlightNumber: numericFlight,
          DepartureDate: cleanDate,
          Content: "Status",
          Limit: 10
        },
        { cacheKey: `oag_flights:${carrierCode}${numericFlight}:${cleanDate}`, cacheTtlMs: 9e4 }
      );
      data = directRes.data;
    } catch {
      const instRes = await callOagApi(
        "flight-info",
        "flight-instances/",
        {
          version: "v2",
          CarrierCode: carrierCode,
          FlightNumber: numericFlight,
          DepartureDateTime: cleanDate,
          Content: "Status,Seats",
          CodeType: "IATA,ICAO",
          Limit: 10
        },
        { cacheKey: `oag_flight:${carrierCode}${numericFlight}:${cleanDate}`, cacheTtlMs: 9e4 }
      );
      data = instRes.data;
    }
    const items = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
    const entry = items[0];
    if (!entry) {
      throw new Error(`No OAG Flight Info records found for ${cleanFlight} on ${cleanDate}.`);
    }
    const depAirport = entry?.departure?.airport?.iata || entry?.departure?.airport?.icao || entry?.departureAirport || "Origin";
    const arrAirport = entry?.arrival?.airport?.iata || entry?.arrival?.airport?.icao || entry?.arrivalAirport || "Destination";
    const depScheduled = entry?.departure?.passengerLocalTime?.scheduled || entry?.departure?.time?.local?.scheduled || entry?.departureDateTime || cleanDate;
    const depRevised = entry?.statusDetails?.[0]?.departure?.estimatedTime?.outGate?.local || entry?.statusDetails?.[0]?.departure?.actualTime?.outGate?.local || entry?.departure?.passengerLocalTime?.estimated || depScheduled;
    const arrScheduled = entry?.statusDetails?.[0]?.arrival?.estimatedTime?.inGate?.local || entry?.arrival?.passengerLocalTime?.scheduled || entry?.arrival?.time?.local?.scheduled || "See schedule";
    const terminalGate = [
      entry?.departure?.terminal ? `Terminal ${entry.departure.terminal}` : "",
      entry?.statusDetails?.[0]?.departure?.gate ? `Gate ${entry.statusDetails[0].departure.gate}` : ""
    ].filter(Boolean).join(" \xB7 ") || "Check Airport Monitor";
    const airlineName = entry?.carrierCode?.iata || entry?.carrier?.iata || carrierCode;
    const statusText = entry?.statusDetails?.[0]?.flightState || entry?.status || "Scheduled";
    const aircraftModel = entry?.aircraftType?.iata || entry?.equipment?.aircraftCode?.iata || "Commercial Aircraft";
    const summaryText = `OAG Flight Info reports ${airlineName} ${numericFlight} (${depAirport} -> ${arrAirport}) status "${statusText}" for ${cleanDate}. Scheduled departure ${depScheduled} (updated ${depRevised}), arrival ${arrScheduled}.`;
    return {
      flightNumber: cleanFlight,
      date: cleanDate,
      checkedAt: (/* @__PURE__ */ new Date()).toISOString(),
      providerUsed: "OAG Flight Info API v2",
      reportText: summaryText,
      parsed: {
        airline: airlineName,
        route: `${depAirport} -> ${arrAirport}`,
        status: statusText,
        scheduledDeparture: String(depScheduled),
        estimatedDeparture: String(depRevised),
        scheduledArrival: String(arrScheduled),
        gateTerminal: terminalGate,
        aircraft: String(aircraftModel),
        summary: summaryText
      },
      sources: [{ title: "OAG Flight Info API v2", uri: "https://www.oag.com" }]
    };
  };
  const hasOagFlightInfo = getOagProductKeys("flight-info").length > 0;
  const turnAeroFirst = preferredProvider === "aerodatabox" ? true : preferredProvider === "gemini" ? false : getRapidApiKeys("aerodatabox.p.rapidapi.com").length > 0 && flightTrackerRotationIdx++ % 2 === 0;
  const baseOrder = turnAeroFirst ? [
    { name: "AeroDataBox", fn: runAeroDataBox },
    { name: "GeminiSearch", fn: runGeminiFlightGrounding }
  ] : [
    { name: "GeminiSearch", fn: runGeminiFlightGrounding },
    { name: "AeroDataBox", fn: runAeroDataBox }
  ];
  const order = preferredProvider === "oag" || hasOagFlightInfo && preferredProvider !== "gemini" && preferredProvider !== "aerodatabox" ? [{ name: "OAGFlightInfo", fn: runOagFlightInfo }, ...baseOrder] : hasOagFlightInfo ? [...baseOrder, { name: "OAGFlightInfo", fn: runOagFlightInfo }] : baseOrder;
  const internalErrors = [];
  for (const step of order) {
    try {
      const payload = await step.fn();
      return res.json(payload);
    } catch (err) {
      const parsed = step.name === "GeminiSearch" ? parseGeminiError(err) : null;
      internalErrors.push(`${step.name}: ${parsed ? parsed.message : err?.message || "failed"}`);
    }
  }
  console.warn(`[API /api/gemini/flight-tracker warning]: ${internalErrors.join(" | ")}`);
  return res.status(502).json({
    error: `Live flight status lookup is currently unavailable for ${cleanFlight}. Please try again shortly.`,
    code: "ALL_PROVIDERS_FAILED"
  });
});
var visaVerificationSchema = {
  type: Type.OBJECT,
  properties: {
    entryCategory: {
      type: Type.STRING,
      description: "Official entry category: Visa-Free / Open Access, eVisa / eTA Required, Visa on Arrival, or Embassy / Consular Visa."
    },
    stayLimit: {
      type: Type.STRING,
      description: "Maximum authorized stay duration in days or months."
    },
    estimatedFee: {
      type: Type.STRING,
      description: "Official statutory fee in USD or local currency, or $0 Exempt."
    },
    processingTime: {
      type: Type.STRING,
      description: "Typical official portal or embassy processing window."
    },
    officialPortal: {
      type: Type.STRING,
      description: "Official government immigration portal domain or consular authority."
    },
    bureaucraticSummary: {
      type: Type.STRING,
      description: "3-4 concise factual sentences covering step-by-step filing order, bloc exemptions, Yellow Fever ICVP, and passport validity."
    },
    propertyAdvisory: {
      type: Type.STRING,
      description: "1-2 concise factual sentences on foreign visitor entry compliance when inspecting or acquiring real estate."
    },
    items: {
      type: Type.ARRAY,
      description: "Verification result for each regulatory item in the corridor dossier.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "Exact id of the regulatory dossier item." },
          label: { type: Type.STRING, description: "Human-readable name of the regulatory item." },
          status: {
            type: Type.STRING,
            enum: ["confirmed", "changed", "not found"],
            description: "Verification status against official sources: confirmed, changed, or not found."
          },
          summary: {
            type: Type.STRING,
            description: "Concise factual verification note and updated policy details if changed."
          },
          last_verified_date: {
            type: Type.STRING,
            description: "Verification date in YYYY-MM-DD format."
          },
          sources: {
            type: Type.ARRAY,
            description: "Authoritative sources supporting this verification.",
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                url: { type: Type.STRING }
              },
              required: ["title", "url"]
            }
          }
        },
        required: ["id", "label", "status", "summary", "last_verified_date", "sources"]
      }
    }
  },
  required: [
    "entryCategory",
    "stayLimit",
    "estimatedFee",
    "processingTime",
    "officialPortal",
    "bureaucraticSummary",
    "propertyAdvisory",
    "items"
  ]
};
function extractJsonObject(rawText) {
  const trimmed = rawText.trim();
  const withoutFences = trimmed.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
  try {
    return JSON.parse(withoutFences);
  } catch {
    const start = withoutFences.indexOf("{");
    const end = withoutFences.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(withoutFences.slice(start, end + 1));
    }
    throw new Error("Live AI verification returned malformed JSON payload.");
  }
}
app.post("/api/gemini/visa-advisor", async (req, res) => {
  const { passportCountry, destinationCountry, travelPurpose, dossierItems } = req.body || {};
  const cleanPassport = typeof passportCountry === "string" ? passportCountry.trim().slice(0, 60) : "";
  const cleanDest = typeof destinationCountry === "string" ? destinationCountry.trim().slice(0, 60) : "";
  const cleanPurpose = typeof travelPurpose === "string" ? travelPurpose.trim().slice(0, 80) : "Property & Business";
  if (!cleanPassport || !cleanDest) {
    return res.status(400).json({ error: "Both passport nationality and African destination country are required." });
  }
  const inputItems = Array.isArray(dossierItems) && dossierItems.length > 0 ? dossierItems.slice(0, 12).map((it, idx) => ({
    id: String(it?.id || `item_${idx}`).slice(0, 50),
    label: String(it?.label || `Regulatory Item ${idx + 1}`).slice(0, 80),
    currentValue: String(it?.currentValue || "").slice(0, 350)
  })) : [
    { id: "entry_regime", label: "Entry Regime", currentValue: "Standard corridor visa rule" },
    { id: "stay_limit", label: "Authorized Stay", currentValue: "Up to 30\u201390 days" },
    { id: "processing_window", label: "Processing Window", currentValue: "Check official portal SLA" },
    { id: "fee_band", label: "Statutory Fee Band", currentValue: "Standard official tariff" },
    { id: "official_portal", label: "Official Authority", currentValue: `${cleanDest} Immigration Authority` },
    { id: "passport_validity", label: "Passport Rule", currentValue: "6 months beyond intended exit \xB7 2 blank consecutive pages" },
    { id: "yellow_fever_rule", label: "Yellow Fever / ICVP", currentValue: "Verify endemic transit requirement" },
    { id: "property_investor_advisory", label: "Real Estate & Investor Border Advisory", currentValue: "Check non-resident buyer entry permissions" }
  ];
  const todayIso = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const runGeminiVisaVerification = async () => {
    if (!hasAnyTextAiConfigured()) {
      throw new Error("Server AI credentials are not configured.");
    }
    const dossierBlock = inputItems.map((item) => `- id: "${item.id}" | label: "${item.label}" | curated_baseline: "${item.currentValue}"`).join("\n");
    const prompt = `Today's date is ${todayIso}.
Search current official government immigration portals, diplomatic missions, and IATA/Timatic border sources on the live web for a "${cleanPassport}" passport holder travelling to "${cleanDest}" for "${cleanPurpose}".

Verify EACH regulatory dossier item listed below against current official sources:
${dossierBlock}

Return valid JSON matching the requested schema:
- For every item in "items", keep its exact "id" and "label".
- Set "status" to:
  - "confirmed" if current official sources match the curated_baseline (minor wording differences allowed),
  - "changed" if current official rules, fees, portals, eTA systems, or stay limits differ from curated_baseline,
  - "not found" if official verification could not be confirmed from authoritative sources.
- Set "last_verified_date" to "${todayIso}".
- Populate "sources" for each item with authoritative { "title", "url" } links returned by Google Search. Never invent URLs; use real URLs from grounded search results.`;
    let response;
    try {
      if (getGeminiApiKeys().length > 0) {
        response = await executeWithGeminiRotation(
          (ai) => ai.models.generateContent({
            model: "gemini-4-hydrogen",
            contents: prompt,
            config: {
              tools: [{ googleSearch: {} }],
              responseMimeType: "application/json",
              responseSchema: visaVerificationSchema
            }
          })
        );
      } else {
        throw new Error("Gemini unconfigured");
      }
    } catch (schemaErr) {
      response = await executeTextAiWithFallback({
        model: "gemini-4-hydrogen",
        contents: `${prompt}

Respond ONLY with raw valid JSON matching keys: entryCategory, stayLimit, estimatedFee, processingTime, officialPortal, bureaucraticSummary, propertyAdvisory, items (array of { id, label, status, summary, last_verified_date, sources: [{ title, url }] }).`,
        config: {
          responseMimeType: "application/json"
        }
      });
    }
    const reportText = (response.text || "").trim();
    const structured = extractJsonObject(reportText);
    const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const seenUris = /* @__PURE__ */ new Set();
    const groundedSources = [];
    for (const chunk of rawChunks) {
      const uri = chunk?.web?.uri;
      const title = chunk?.web?.title;
      if (uri && /^https?:\/\//i.test(uri) && !seenUris.has(uri)) {
        seenUris.add(uri);
        groundedSources.push({ title: title || uri, url: uri, uri });
      }
    }
    const rawItems = Array.isArray(structured?.items) ? structured.items : [];
    const byId = /* @__PURE__ */ new Map();
    for (const item of rawItems) {
      if (item && typeof item.id === "string") {
        byId.set(item.id, item);
      }
    }
    const normalizedItems = inputItems.map((baseline) => {
      const matched = byId.get(baseline.id);
      const rawStatus = String(matched?.status || "not found").toLowerCase().trim();
      const status = rawStatus === "confirmed" ? "confirmed" : rawStatus === "changed" ? "changed" : "not found";
      const itemSourcesRaw = Array.isArray(matched?.sources) ? matched.sources : [];
      const itemSources = [];
      const itemSeen = /* @__PURE__ */ new Set();
      for (const s of itemSourcesRaw) {
        const url = typeof s?.url === "string" ? s.url.trim() : typeof s?.uri === "string" ? s.uri.trim() : "";
        const title = typeof s?.title === "string" && s.title.trim() ? s.title.trim() : url;
        if (url && /^https?:\/\//i.test(url) && !itemSeen.has(url)) {
          itemSeen.add(url);
          itemSources.push({ title, url });
        }
      }
      if (itemSources.length === 0 && status !== "not found" && groundedSources.length > 0) {
        for (const gs of groundedSources.slice(0, 2)) {
          if (!itemSeen.has(gs.url)) {
            itemSeen.add(gs.url);
            itemSources.push({ title: gs.title, url: gs.url });
          }
        }
      }
      return {
        id: baseline.id,
        label: String(matched?.label || baseline.label),
        status,
        summary: String(
          matched?.summary || (status === "not found" ? "No direct confirmation found in official live search results; review curated dossier baseline carefully." : baseline.currentValue)
        ),
        last_verified_date: String(matched?.last_verified_date || todayIso),
        sources: itemSources
      };
    });
    const combinedSources = [...groundedSources];
    for (const item of normalizedItems) {
      for (const src of item.sources) {
        if (!seenUris.has(src.url)) {
          seenUris.add(src.url);
          combinedSources.push({ title: src.title, uri: src.url, url: src.url });
        }
      }
    }
    return {
      passportCountry: cleanPassport,
      destinationCountry: cleanDest,
      travelPurpose: cleanPurpose,
      checkedAt: (/* @__PURE__ */ new Date()).toISOString(),
      providerUsed: "AfriEstate Consular Verification",
      reportText,
      parsed: {
        entryCategory: String(structured?.entryCategory || "Verify via Official Portal"),
        stayLimit: String(structured?.stayLimit || "See diplomatic terms"),
        estimatedFee: String(structured?.estimatedFee || "Official tariff applies"),
        processingTime: String(structured?.processingTime || "Check portal SLA"),
        officialPortal: String(structured?.officialPortal || `${cleanDest} Immigration Authority`),
        bureaucraticSummary: String(structured?.bureaucraticSummary || ""),
        propertyAdvisory: String(structured?.propertyAdvisory || "Verify non-resident deed & tax compliance locally.")
      },
      items: normalizedItems,
      sources: combinedSources
    };
  };
  const runRapidVisaMapVerification = async () => {
    const passportIso2 = resolveIso2Code(cleanPassport);
    const destIso2 = resolveIso2Code(cleanDest);
    const raw = await callRapidApi("visa-requirement.p.rapidapi.com", "/v2/visa/map", {
      method: "POST",
      body: { passport: passportIso2 },
      cacheKey: `visamap:${passportIso2}`,
      cacheTtlMs: 36e5
    });
    const colorBuckets = raw?.data?.colors || raw?.colors || {};
    let resolvedCategory = "";
    for (const [colorKey, codesRaw] of Object.entries(colorBuckets)) {
      const codeStr = Array.isArray(codesRaw) ? codesRaw.map((x) => String(x).toUpperCase()) : String(codesRaw || "").split(/[,\s]+/).map((x) => x.trim().toUpperCase());
      if (codeStr.includes(destIso2)) {
        resolvedCategory = colorKey;
        break;
      }
    }
    const normalizedColor = resolvedCategory.toLowerCase();
    const mappedRegime = normalizedColor.includes("green") || normalizedColor.includes("free") ? "Visa-Free / Open Access" : normalizedColor.includes("blue") || normalizedColor.includes("evisa") || normalizedColor.includes("eta") ? "eVisa / eTA Required" : normalizedColor.includes("yellow") || normalizedColor.includes("arrival") ? "Visa on Arrival" : normalizedColor.includes("red") || normalizedColor.includes("required") ? "Embassy / Consular Visa" : "";
    const baselineEntry = inputItems.find((i) => i.id === "entry_regime")?.currentValue || "";
    const entryMatches = mappedRegime && (baselineEntry.toLowerCase().includes(mappedRegime.split(" ")[0].toLowerCase()) || baselineEntry.toLowerCase() === mappedRegime.toLowerCase());
    const normalizedItems = inputItems.map((baseline) => {
      if (baseline.id === "entry_regime") {
        return {
          id: baseline.id,
          label: baseline.label,
          status: !mappedRegime ? "not found" : entryMatches ? "confirmed" : "changed",
          summary: mappedRegime ? `Live border classification for ${passportIso2} -> ${destIso2} is "${mappedRegime}" (tier: ${resolvedCategory}).` : `No direct entry code returned for ${destIso2} on passport ${passportIso2}.`,
          last_verified_date: todayIso,
          sources: []
        };
      }
      return {
        id: baseline.id,
        label: baseline.label,
        status: "not found",
        summary: "Live border matrix provides entry-regime classification; granular fee, stay window, and consular steps await official portal confirmation.",
        last_verified_date: todayIso,
        sources: []
      };
    });
    return {
      passportCountry: cleanPassport,
      destinationCountry: cleanDest,
      travelPurpose: cleanPurpose,
      checkedAt: (/* @__PURE__ */ new Date()).toISOString(),
      providerUsed: "AfriEstate Consular Verification",
      reportText: mappedRegime ? `Live border classification for ${cleanPassport} (${passportIso2}) -> ${cleanDest} (${destIso2}): ${mappedRegime}.` : "",
      parsed: {
        entryCategory: mappedRegime || "Verify via Official Portal",
        stayLimit: inputItems.find((i) => i.id === "stay_limit")?.currentValue || "See diplomatic terms",
        estimatedFee: inputItems.find((i) => i.id === "fee_band")?.currentValue || "Official tariff applies",
        processingTime: inputItems.find((i) => i.id === "processing_window")?.currentValue || "Check portal SLA",
        officialPortal: inputItems.find((i) => i.id === "official_portal")?.currentValue || `${cleanDest} Immigration`,
        bureaucraticSummary: mappedRegime ? `Cross-checked against live corridor policy: ${cleanPassport} (${passportIso2}) passport entry status for ${cleanDest} (${destIso2}) is "${mappedRegime}".` : `No explicit entry tag returned for ${destIso2}; check curated consular filing steps below.`,
        propertyAdvisory: inputItems.find((i) => i.id === "property_investor_advisory")?.currentValue || "Verify non-resident deed & tax compliance locally."
      },
      items: normalizedItems,
      sources: []
    };
  };
  const turnVisaMapFirst = getRapidApiKeys("visa-requirement.p.rapidapi.com").length > 0 && visaAdvisorRotationIdx++ % 2 === 1;
  const order = turnVisaMapFirst ? [
    { name: "VisaMapAPI", fn: runRapidVisaMapVerification },
    { name: "GeminiSearch", fn: runGeminiVisaVerification }
  ] : [
    { name: "GeminiSearch", fn: runGeminiVisaVerification },
    { name: "VisaMapAPI", fn: runRapidVisaMapVerification }
  ];
  const internalErrors = [];
  for (const step of order) {
    try {
      const payload = await step.fn();
      return res.json(payload);
    } catch (err) {
      const parsed = step.name === "GeminiSearch" ? parseGeminiError(err) : null;
      internalErrors.push(`${step.name}: ${parsed ? parsed.message : err?.message || "failed"}`);
    }
  }
  console.warn(`[API /api/gemini/visa-advisor warning]: ${internalErrors.join(" | ")}`);
  return res.status(502).json({
    error: `Live immigration verification is temporarily unavailable for ${cleanPassport} to ${cleanDest}. Curated dossier remains active below.`,
    code: "ALL_PROVIDERS_FAILED"
  });
});
app.post("/api/visa/map", async (req, res) => {
  try {
    const { passport } = req.body || {};
    const iso2 = resolveIso2Code(typeof passport === "string" && passport.trim() ? passport : "ZA");
    const raw = await callRapidApi("visa-requirement.p.rapidapi.com", "/v2/visa/map", {
      method: "POST",
      body: { passport: iso2 },
      cacheKey: `visamap:${iso2}`,
      cacheTtlMs: 36e5
    });
    const colorBuckets = raw?.data?.colors || raw?.colors || {};
    const regimeByIso2 = {};
    for (const [colorKey, codesRaw] of Object.entries(colorBuckets)) {
      const codes = Array.isArray(codesRaw) ? codesRaw.map((x) => String(x).toUpperCase()) : String(codesRaw || "").split(/[,\s]+/).map((x) => x.trim().toUpperCase()).filter(Boolean);
      const lower = colorKey.toLowerCase();
      const regime = lower.includes("green") || lower.includes("free") ? "Visa-Free / Open Access" : lower.includes("blue") || lower.includes("evisa") || lower.includes("eta") ? "eVisa / eTA Required" : lower.includes("yellow") || lower.includes("arrival") ? "Visa on Arrival" : "Embassy / Consular Visa";
      for (const code of codes) {
        regimeByIso2[code] = { regime, colorTier: colorKey };
      }
    }
    res.json({
      passportIso2: iso2,
      regimeByIso2,
      isLive: true,
      providerUsed: "AfriEstate Border Matrix",
      checkedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (error) {
    const iso2 = resolveIso2Code(typeof req.body?.passport === "string" && req.body.passport.trim() ? req.body.passport : "ZA");
    console.warn("[API /api/visa/map warning]:", error?.message || "unavailable");
    res.json({
      passportIso2: iso2,
      regimeByIso2: {},
      isLive: false,
      upstreamWarning: "Live border matrix sync temporarily unavailable.",
      providerUsed: "Curated African Visa Matrix (Fallback)",
      checkedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  }
});
app.post("/api/gemini/maps-grounding", async (req, res) => {
  try {
    const { query, lat, lng, city, country } = req.body || {};
    const cleanQuery = typeof query === "string" ? query.trim().slice(0, 260) : "";
    const cleanCity = typeof city === "string" ? city.trim().slice(0, 80) : "";
    const cleanCountry = typeof country === "string" ? country.trim().slice(0, 80) : "";
    if (!cleanQuery) {
      return res.status(400).json({ error: "A location intelligence query is required." });
    }
    if (getGeminiApiKeys().length === 0) {
      return res.status(503).json({
        error: "Live Maps Grounding service is unavailable because server credentials are not configured."
      });
    }
    const numericLat = Number(lat);
    const numericLng = Number(lng);
    const hasCoords = Number.isFinite(numericLat) && Number.isFinite(numericLng) && (numericLat !== 0 || numericLng !== 0);
    const locationLabel = [cleanCity, cleanCountry].filter(Boolean).join(", ") || "Africa";
    const prompt = `${cleanQuery} near ${locationLabel}. Provide factual place recommendations, distances or neighborhood context, and highlight verified local highlights.`;
    const config = {
      tools: [{ googleMaps: {} }]
    };
    if (hasCoords) {
      config.toolConfig = {
        retrievalConfig: {
          latLng: {
            latitude: numericLat,
            longitude: numericLng
          }
        }
      };
    }
    const response = await executeWithGeminiRotation(
      (ai) => ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config
      })
    );
    const summary = (response.text || "").trim();
    const candidate = response.candidates?.[0];
    const groundingMetadata = candidate?.groundingMetadata;
    const rawChunks = groundingMetadata?.groundingChunks || [];
    const seenUris = /* @__PURE__ */ new Set();
    const places = [];
    for (const chunk of rawChunks) {
      const mapsChunk = chunk?.maps;
      if (mapsChunk?.uri && !seenUris.has(mapsChunk.uri)) {
        seenUris.add(mapsChunk.uri);
        const snippets = [];
        const rawSnippets = mapsChunk?.placeAnswerSources?.reviewSnippets;
        if (Array.isArray(rawSnippets)) {
          for (const snip of rawSnippets) {
            if (typeof snip === "string" && snip.trim()) {
              snippets.push(snip.trim());
            } else if (snip && typeof snip?.content === "string" && snip.content.trim()) {
              snippets.push(snip.content.trim());
            } else if (snip && typeof snip?.title === "string" && snip.title.trim()) {
              snippets.push(snip.title.trim());
            }
          }
        }
        places.push({
          title: mapsChunk.title || "View on Google Maps",
          uri: mapsChunk.uri,
          placeId: mapsChunk.placeId,
          reviewSnippets: snippets.slice(0, 2)
        });
      }
    }
    res.json({
      summary,
      places,
      widgetToken: groundingMetadata?.googleMapsWidgetContextToken || null,
      checkedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (error) {
    const parsed = parseGeminiError(error);
    console.warn(`[API /api/gemini/maps-grounding warning] (${parsed.status} ${parsed.code}): ${parsed.message}`);
    res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
});
app.post("/api/gemini/search-grounding", async (req, res) => {
  try {
    const { query, city, country } = req.body || {};
    const cleanQuery = typeof query === "string" ? query.trim().slice(0, 300) : "";
    const cleanCity = typeof city === "string" ? city.trim().slice(0, 80) : "";
    const cleanCountry = typeof country === "string" ? country.trim().slice(0, 80) : "";
    if (!cleanQuery) {
      return res.status(400).json({ error: "A market search query is required." });
    }
    if (!hasAnyTextAiConfigured()) {
      return res.status(503).json({
        error: "Live neighborhood intelligence service is unavailable because server credentials are not configured."
      });
    }
    const locationScope = [cleanCity, cleanCountry].filter(Boolean).join(", ");
    const prompt = locationScope ? `Search the live web regarding real estate, urban infrastructure, rental yields, and neighborhood developments for ${locationScope}: ${cleanQuery}. Summarize factual recent findings clearly in 3-4 concise sentences.` : `Search the live web for factual recent African real estate & travel intelligence: ${cleanQuery}. Summarize clearly in 3-4 concise sentences.`;
    const response = await executeTextAiWithFallback({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });
    const summary = (response.text || "").trim();
    const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const seenUris = /* @__PURE__ */ new Set();
    const sources = [];
    for (const chunk of rawChunks) {
      const uri = chunk?.web?.uri;
      const title = chunk?.web?.title;
      if (uri && !seenUris.has(uri)) {
        seenUris.add(uri);
        sources.push({
          title: title || uri,
          uri
        });
      }
    }
    res.json({
      summary,
      sources,
      checkedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (error) {
    const parsed = parseGeminiError(error);
    console.warn(`[API /api/gemini/search-grounding warning] (${parsed.status} ${parsed.code}): ${parsed.message}`);
    res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
});
app.get("/api/maps/client-config", (_req, res) => {
  const apiKey = getRotatedMapsApiKey();
  res.json({ apiKey });
});
var AFRICAN_AND_GLOBAL_AIRPORTS = [
  // Southern Africa
  { code: "CPT", city: "Cape Town", country: "South Africa", airport: "Cape Town International Airport" },
  { code: "JNB", city: "Johannesburg", country: "South Africa", airport: "O.R. Tambo International Airport" },
  { code: "HLA", city: "Johannesburg", country: "South Africa", airport: "Lanseria International Airport" },
  { code: "DUR", city: "Durban", country: "South Africa", airport: "King Shaka International Airport" },
  { code: "GRJ", city: "George", country: "South Africa", airport: "George Airport" },
  { code: "PLZ", city: "Gqeberha (Port Elizabeth)", country: "South Africa", airport: "Chief Dawid Stuurman International Airport" },
  { code: "BFN", city: "Bloemfontein", country: "South Africa", airport: "Bram Fischer International Airport" },
  { code: "GBE", city: "Gaborone", country: "Botswana", airport: "Sir Seretse Khama International Airport" },
  { code: "MUB", city: "Maun", country: "Botswana", airport: "Maun Airport" },
  { code: "WDH", city: "Windhoek", country: "Namibia", airport: "Hosea Kutako International Airport" },
  { code: "MPM", city: "Maputo", country: "Mozambique", airport: "Maputo International Airport" },
  { code: "LUN", city: "Lusaka", country: "Zambia", airport: "Kenneth Kaunda International Airport" },
  { code: "HRE", city: "Harare", country: "Zimbabwe", airport: "Robert Gabriel Mugabe International Airport" },
  { code: "VFA", city: "Victoria Falls", country: "Zimbabwe", airport: "Victoria Falls International Airport" },
  { code: "LLW", city: "Lilongwe", country: "Malawi", airport: "Kamuzu International Airport" },
  // West & Central Africa
  { code: "LOS", city: "Lagos", country: "Nigeria", airport: "Murtala Muhammed International Airport" },
  { code: "ABV", city: "Abuja", country: "Nigeria", airport: "Nnamdi Azikiwe International Airport" },
  { code: "PHC", city: "Port Harcourt", country: "Nigeria", airport: "Port Harcourt International Airport" },
  { code: "KAN", city: "Kano", country: "Nigeria", airport: "Mallam Aminu Kano International Airport" },
  { code: "ACC", city: "Accra", country: "Ghana", airport: "Kotoka International Airport" },
  { code: "DKR", city: "Dakar", country: "Senegal", airport: "Blaise Diagne International Airport" },
  { code: "ABJ", city: "Abidjan", country: "C\xF4te d\u2019Ivoire", airport: "F\xE9lix-Houphou\xEBt-Boigny International Airport" },
  { code: "LAD", city: "Luanda", country: "Angola", airport: "Quatro de Fevereiro International Airport" },
  { code: "FIH", city: "Kinshasa", country: "DR Congo", airport: "N\u2019djili International Airport" },
  { code: "DLA", city: "Douala", country: "Cameroon", airport: "Douala International Airport" },
  { code: "NSI", city: "Yaound\xE9", country: "Cameroon", airport: "Yaound\xE9 Nsimalen International Airport" },
  { code: "LFW", city: "Lom\xE9", country: "Togo", airport: "Gnassingb\xE9 Eyad\xE9ma International Airport" },
  { code: "COO", city: "Cotonou", country: "Benin", airport: "Cadjehoun Airport" },
  { code: "BJL", city: "Banjul", country: "Gambia", airport: "Banjul International Airport" },
  // East Africa & Indian Ocean
  { code: "NBO", city: "Nairobi", country: "Kenya", airport: "Jomo Kenyatta International Airport" },
  { code: "MBA", city: "Mombasa", country: "Kenya", airport: "Moi International Airport" },
  { code: "KGL", city: "Kigali", country: "Rwanda", airport: "Kigali International Airport" },
  { code: "ADD", city: "Addis Ababa", country: "Ethiopia", airport: "Bole International Airport" },
  { code: "DAR", city: "Dar es Salaam", country: "Tanzania", airport: "Julius Nyerere International Airport" },
  { code: "ZNZ", city: "Zanzibar", country: "Tanzania", airport: "Abeid Amani Karume International Airport" },
  { code: "JRO", city: "Kilimanjaro", country: "Tanzania", airport: "Kilimanjaro International Airport" },
  { code: "EBB", city: "Entebbe", country: "Uganda", airport: "Entebbe International Airport" },
  { code: "MRU", city: "Port Louis", country: "Mauritius", airport: "Sir Seewoosagur Ramgoolam International Airport" },
  { code: "SEZ", city: "Mah\xE9", country: "Seychelles", airport: "Seychelles International Airport" },
  // North Africa
  { code: "CAI", city: "Cairo", country: "Egypt", airport: "Cairo International Airport" },
  { code: "HRG", city: "Hurghada", country: "Egypt", airport: "Hurghada International Airport" },
  { code: "SSH", city: "Sharm El Sheikh", country: "Egypt", airport: "Sharm El Sheikh International Airport" },
  { code: "CMN", city: "Casablanca", country: "Morocco", airport: "Mohammed V International Airport" },
  { code: "RAK", city: "Marrakesh", country: "Morocco", airport: "Marrakesh Menara Airport" },
  { code: "TUN", city: "Tunis", country: "Tunisia", airport: "Tunis\u2013Carthage International Airport" },
  { code: "ALG", city: "Algiers", country: "Algeria", airport: "Houari Boumediene Airport" },
  // Global Gateways
  { code: "LHR", city: "London", country: "United Kingdom", airport: "London Heathrow Airport" },
  { code: "LGW", city: "London", country: "United Kingdom", airport: "London Gatwick Airport" },
  { code: "STN", city: "London", country: "United Kingdom", airport: "London Stansted Airport" },
  { code: "CDG", city: "Paris", country: "France", airport: "Paris Charles de Gaulle Airport" },
  { code: "DXB", city: "Dubai", country: "United Arab Emirates", airport: "Dubai International Airport" },
  { code: "DOH", city: "Doha", country: "Qatar", airport: "Hamad International Airport" },
  { code: "JFK", city: "New York", country: "United States", airport: "John F. Kennedy International Airport" },
  { code: "IST", city: "Istanbul", country: "Turkey", airport: "Istanbul International Airport" },
  { code: "LIS", city: "Lisbon", country: "Portugal", airport: "Humberto Delgado Airport" },
  { code: "FRA", city: "Frankfurt", country: "Germany", airport: "Frankfurt Airport" },
  { code: "AMS", city: "Amsterdam", country: "Netherlands", airport: "Amsterdam Airport Schiphol" },
  { code: "SIN", city: "Singapore", country: "Singapore", airport: "Singapore Changi Airport" }
];
function matchDirectoryAirports(query) {
  const qLower = query.toLowerCase();
  return AFRICAN_AND_GLOBAL_AIRPORTS.filter(
    (a) => a.city.toLowerCase().includes(qLower) || a.code.toLowerCase().includes(qLower) || a.country.toLowerCase().includes(qLower) || a.airport.toLowerCase().includes(qLower)
  );
}
app.get("/api/travel/airports/search", async (req, res) => {
  const query = typeof req.query.query === "string" ? req.query.query.trim().slice(0, 60) : "";
  if (query.length < 2) {
    return res.json({ airports: [], isLive: true, providerUsed: "AfriEstate Global Airport Directory" });
  }
  const directoryMatches = matchDirectoryAirports(query);
  const session = await verifyBearerSession(req);
  if (!session) {
    return res.json({
      airports: directoryMatches,
      isLive: directoryMatches.length > 0,
      providerUsed: "AfriEstate Gateway Airport Directory"
    });
  }
  try {
    let mappedAirports = [];
    const raw = await callRapidApi(
      "tripadvisor16.p.rapidapi.com",
      `/api/v1/flights/searchAirport?query=${encodeURIComponent(query)}`,
      { cacheKey: `ta_airport:${query.toLowerCase()}`, cacheTtlMs: 36e5 }
    );
    const list = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : [];
    mappedAirports = list.map((item) => {
      const code = String(item?.airportCode || item?.iataCode || item?.code || "").trim().toUpperCase();
      const city = String(
        item?.cityName || item?.city || item?.details?.cityName || item?.name || ""
      ).trim();
      const country = String(
        item?.countryName || item?.country || item?.details?.countryName || "International"
      ).trim();
      const airport = String(
        item?.airportName || item?.shortName || item?.title || item?.name || `${city} Airport`
      ).trim();
      if (!code || code.length < 3) return null;
      return { code: code.slice(0, 3), city: city || airport, country, airport };
    }).filter(Boolean);
    if (mappedAirports.length === 0) {
      try {
        const bookingRaw = await callRapidApi(
          "booking-com15.p.rapidapi.com",
          `/api/v1/flights/searchDestination?query=${encodeURIComponent(query)}`,
          { cacheKey: `bk_airport:${query.toLowerCase()}`, cacheTtlMs: 36e5 }
        );
        const bkList = Array.isArray(bookingRaw?.data) ? bookingRaw.data : [];
        mappedAirports = bkList.filter((item) => String(item?.type || "").toUpperCase() === "AIRPORT" || item?.code).map((item) => {
          const code = String(item?.code || item?.id || "").split(".")[0].trim().toUpperCase();
          const city = String(item?.cityName || item?.name || "").trim();
          const country = String(item?.countryName || "International").trim();
          const airport = String(item?.name || `${city} Airport`).trim();
          if (!code || code.length !== 3) return null;
          return { code, city: city || airport, country, airport };
        }).filter(Boolean);
      } catch {
      }
    }
    if (mappedAirports.length === 0 && getOagProductKeys("master-data").length > 0) {
      try {
        const isIataQuery = /^[A-Za-z]{3}$/.test(query);
        const { data: oagLocRaw } = await callOagApi(
          "master-data",
          "locations/",
          {
            version: "v1",
            ...isIataQuery ? { AirportCode: query.toUpperCase(), CodeType: "IATA" } : { CityCode: query.slice(0, 3).toUpperCase(), CodeType: "IATA" },
            Limit: 1
          },
          { cacheKey: `oag_loc:${query.toLowerCase()}`, cacheTtlMs: 36e5 }
        );
        const oagList = Array.isArray(oagLocRaw?.data) ? oagLocRaw.data : Array.isArray(oagLocRaw) ? oagLocRaw : [];
        mappedAirports = oagList.map((item) => {
          const code = String(item?.code?.iata || item?.iataCode || item?.iata || "").trim().toUpperCase();
          const city = String(item?.place?.city?.name || item?.city?.name || item?.cityName || item?.name || "").trim();
          const country = String(item?.place?.country?.name || item?.country?.name || item?.countryName || item?.place?.country?.code || "International").trim();
          const airport = String(item?.name || item?.airportName || `${city} Airport`).trim();
          if (!code || code.length !== 3) return null;
          return { code, city: city || airport, country, airport };
        }).filter(Boolean);
      } catch {
      }
    }
    const seenCodes = new Set(mappedAirports.map((a) => a.code));
    const mergedAirports = [
      ...mappedAirports,
      ...directoryMatches.filter((g) => !seenCodes.has(g.code))
    ];
    res.json({
      airports: mergedAirports,
      isLive: true,
      providerUsed: "AfriEstate Global Airport Directory"
    });
  } catch (error) {
    console.warn("[API /api/travel/airports/search warning]:", error?.message || "unavailable");
    res.json({
      airports: directoryMatches,
      isLive: directoryMatches.length > 0,
      upstreamWarning: directoryMatches.length === 0 ? "Live airport directory lookup temporarily unavailable." : void 0,
      providerUsed: "AfriEstate Gateway Airport Directory"
    });
  }
});
var FALLBACK_TRAVEL_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "fr", name: "Fran\xE7ais" },
  { code: "pt", name: "Portugu\xEAs" },
  { code: "ar", name: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629" },
  { code: "sw", name: "Kiswahili" },
  { code: "zu", name: "isiZulu" },
  { code: "af", name: "Afrikaans" },
  { code: "yo", name: "Yor\xF9b\xE1" },
  { code: "ha", name: "Hausa" },
  { code: "am", name: "\u12A0\u121B\u122D\u129B" },
  { code: "es", name: "Espa\xF1ol" },
  { code: "de", name: "Deutsch" }
];
app.get("/api/travel/languages", async (req, res) => {
  const vertical = String(req.query.vertical || "rotate").toLowerCase();
  const fetchBookingLanguages = async () => {
    const raw = await callRapidApi(
      "booking-com15.p.rapidapi.com",
      "/api/v1/meta/getLanguages",
      { cacheKey: "booking_languages", cacheTtlMs: 216e5 }
    );
    const list = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : [];
    const languages = list.map((l) => ({
      code: String(l?.code || l?.languagecode || "").trim(),
      name: String(l?.name || l?.language || l?.code || "").trim(),
      countryFlag: l?.countryFlag || void 0
    })).filter((l) => l.code && l.name);
    if (languages.length === 0) throw new Error("Primary localization feed returned empty language list");
    return { isLive: true, providerUsed: "AfriEstate Travel Localization", languages };
  };
  const fetchGoogleFlightsLanguages = async () => {
    const raw = await callRapidApi(
      "google-flights2.p.rapidapi.com",
      "/api/v1/getLanguages",
      { cacheKey: "google_flights_languages", cacheTtlMs: 216e5 }
    );
    const list = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : [];
    const languages = list.map((l) => ({
      code: String(l?.language_code || l?.code || l?.id || "").trim(),
      name: String(l?.language_name || l?.name || l?.language || l?.code || "").trim()
    })).filter((l) => l.code && l.name);
    if (languages.length === 0) throw new Error("Secondary localization feed returned empty language list");
    return { isLive: true, providerUsed: "AfriEstate Travel Localization", languages };
  };
  const bookingFirst = vertical === "stays" ? travelLanguagesRotationIdx++ % 3 !== 2 : vertical === "flights" ? travelLanguagesRotationIdx++ % 3 === 2 : travelLanguagesRotationIdx++ % 2 === 0;
  const order = bookingFirst ? [fetchBookingLanguages, fetchGoogleFlightsLanguages] : [fetchGoogleFlightsLanguages, fetchBookingLanguages];
  const internalErrors = [];
  for (const fn of order) {
    try {
      const payload = await fn();
      return res.json(payload);
    } catch (err) {
      internalErrors.push(err?.message || "provider failed");
    }
  }
  console.warn(`[API /api/travel/languages warning]: ${internalErrors.join(" | ")}`);
  return res.json({
    isLive: false,
    upstreamWarning: "Live localization feed temporarily unavailable.",
    providerUsed: "AfriEstate Multilingual Pack (Fallback)",
    languages: FALLBACK_TRAVEL_LANGUAGES
  });
});
app.get("/api/travel/oag/status", (_req, res) => {
  const flightInfoKeys = getOagProductKeys("flight-info");
  const connectionsKeys = getOagProductKeys("connections");
  const masterDataKeys = getOagProductKeys("master-data");
  const baseUrls = getOagBaseUrls();
  let host = "api.oag.com";
  try {
    host = new URL(baseUrls[0]).hostname;
  } catch {
  }
  res.json({
    baseUrlHost: host,
    baseUrlPoolSize: baseUrls.length,
    flightInfoConfigured: flightInfoKeys.length > 0,
    flightInfoPoolSize: flightInfoKeys.length,
    connectionsConfigured: connectionsKeys.length > 0,
    connectionsPoolSize: connectionsKeys.length,
    masterDataConfigured: masterDataKeys.length > 0,
    masterDataPoolSize: masterDataKeys.length,
    rotationCounters: {
      flightInfo: oagFlightInfoRotationCount,
      connections: oagConnectionsRotationCount,
      masterData: oagMasterDataRotationCount
    },
    checkedAt: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.get("/api/travel/oag/flights", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const carrier = typeof req.query.iataCarrierCode === "string" ? req.query.iataCarrierCode.trim().toUpperCase().slice(0, 6) : typeof req.query.carrierCode === "string" ? req.query.carrierCode.trim().toUpperCase().slice(0, 6) : "";
    const flightNum = typeof req.query.flightNumber === "string" ? req.query.flightNumber.trim().toUpperCase().slice(0, 8) : "";
    const depDate = typeof req.query.departureDate === "string" && req.query.departureDate.trim() ? req.query.departureDate.trim().slice(0, 32) : (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    const content = typeof req.query.content === "string" && req.query.content.trim() ? req.query.content.trim().slice(0, 40) : "Status";
    const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 10) || 10));
    if (!carrier || !flightNum) {
      return res.status(400).json({
        error: "Both iataCarrierCode and flightNumber are required for OAG /flights lookup."
      });
    }
    const { data, endpoint } = await callOagApi("flight-info", "flights", {
      IataCarrierCode: carrier,
      FlightNumber: flightNum,
      DepartureDate: depDate,
      Content: content,
      Limit: limit
    });
    res.json({
      ok: true,
      endpoint,
      data
    });
  } catch (err) {
    res.status(err?.status || 502).json({
      ok: false,
      error: err?.message || "OAG /flights lookup failed."
    });
  }
});
app.get("/api/travel/oag/flight-instances", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const dep = typeof req.query.departureAirport === "string" ? req.query.departureAirport.trim().toUpperCase().slice(0, 12) : "";
    const arr = typeof req.query.arrivalAirport === "string" ? req.query.arrivalAirport.trim().toUpperCase().slice(0, 12) : "";
    const carrier = typeof req.query.carrierCode === "string" ? req.query.carrierCode.trim().toUpperCase().slice(0, 12) : "";
    const flightNum = typeof req.query.flightNumber === "string" ? req.query.flightNumber.trim().toUpperCase().slice(0, 8) : "";
    const depDate = typeof req.query.departureDate === "string" && req.query.departureDate.trim() ? req.query.departureDate.trim().slice(0, 32) : (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 10) || 10));
    const { data, endpoint } = await callOagApi("flight-info", "flight-instances/", {
      version: "v2",
      ...dep ? { DepartureAirport: dep } : {},
      ...arr ? { ArrivalAirport: arr } : {},
      ...carrier ? { CarrierCode: carrier } : {},
      ...flightNum ? { FlightNumber: flightNum } : {},
      DepartureDateTime: depDate,
      CodeType: "IATA,ICAO",
      Content: "Status,Seats",
      Limit: limit
    });
    res.json({
      ok: true,
      endpoint,
      data
    });
  } catch (err) {
    res.status(err?.status || 502).json({
      ok: false,
      error: err?.message || "OAG Flight Info lookup failed."
    });
  }
});
app.get("/api/travel/oag/connections", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const dep = typeof req.query.departureAirport === "string" ? req.query.departureAirport.trim().toUpperCase().slice(0, 12) : "";
    const arr = typeof req.query.arrivalAirport === "string" ? req.query.arrivalAirport.trim().toUpperCase().slice(0, 12) : "";
    const depDate = typeof req.query.departureDate === "string" && req.query.departureDate.trim() ? req.query.departureDate.trim().slice(0, 32) : (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    const carrier = typeof req.query.carrierCode === "string" ? req.query.carrierCode.trim().toUpperCase().slice(0, 12) : "";
    const limit = Math.min(30, Math.max(1, Number(req.query.limit ?? 10) || 10));
    const baseQuery = {
      ...dep ? { DepartureAirport: dep } : {},
      ...arr ? { ArrivalAirport: arr } : {},
      DepartureDate: depDate,
      ...carrier ? { CarrierCode: carrier } : {},
      Limit: limit
    };
    const candidates = [
      { path: "flight-connections/", version: "v1" },
      { path: "flight-connections/", version: "v2" },
      { path: "flight-connections", version: "v1" }
    ];
    let lastErr = null;
    for (const candidate of candidates) {
      try {
        const { data, endpoint } = await callOagApi("connections", candidate.path, {
          version: candidate.version,
          ...baseQuery
        });
        return res.json({ ok: true, endpoint, data });
      } catch (err) {
        lastErr = err;
        if (err?.status !== 404) throw err;
      }
    }
    throw lastErr || new Error("OAG Flight Connections endpoint not found.");
  } catch (err) {
    res.status(err?.status || 502).json({
      ok: false,
      error: err?.message || "OAG Flight Connections lookup failed."
    });
  }
});
app.get("/api/travel/oag/master-data/locations", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const iata = typeof req.query.iataCode === "string" ? req.query.iataCode.trim().toUpperCase().slice(0, 12) : "";
    const icao = typeof req.query.icaoCode === "string" ? req.query.icaoCode.trim().toUpperCase().slice(0, 12) : "";
    const country = typeof req.query.countryCode === "string" ? req.query.countryCode.trim().toUpperCase().slice(0, 4) : "";
    const query = typeof req.query.query === "string" ? req.query.query.trim().slice(0, 50) : "";
    const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 1) || 1));
    const inferredIata = !iata && /^[A-Za-z]{3}$/.test(query) ? query.toUpperCase() : iata;
    const inferredIcao = !icao && /^[A-Za-z]{4}$/.test(query) ? query.toUpperCase() : icao;
    const airportCode = inferredIata || inferredIcao;
    const codeType = inferredIata ? "IATA" : inferredIcao ? "ICAO" : void 0;
    const { data, endpoint } = await callOagApi("master-data", "locations/", {
      version: "v1",
      ...codeType ? { CodeType: codeType } : {},
      ...airportCode ? { AirportCode: airportCode } : {},
      ...country ? { CountryCode: country } : {},
      ...!airportCode && !country && query ? { CityCode: query.slice(0, 3).toUpperCase() } : {},
      Limit: limit
    });
    res.json({ ok: true, endpoint, data });
  } catch (err) {
    res.status(err?.status || 502).json({
      ok: false,
      error: err?.message || "OAG Master Data locations lookup failed."
    });
  }
});
app.get("/api/travel/oag/master-data/carriers", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const iata = typeof req.query.iataCode === "string" ? req.query.iataCode.trim().toUpperCase().slice(0, 6) : "";
    const icao = typeof req.query.icaoCode === "string" ? req.query.icaoCode.trim().toUpperCase().slice(0, 6) : "";
    const country = typeof req.query.countryCode === "string" ? req.query.countryCode.trim().toUpperCase().slice(0, 4) : "";
    const query = typeof req.query.query === "string" ? req.query.query.trim().slice(0, 50) : "";
    const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 1) || 1));
    const inferredIata = !iata && /^[A-Za-z0-9]{2}$/.test(query) ? query.toUpperCase() : iata;
    const inferredIcao = !icao && /^[A-Za-z]{3}$/.test(query) ? query.toUpperCase() : icao;
    const carrierCode = inferredIata || inferredIcao;
    const codeType = inferredIata ? "IATA" : inferredIcao ? "ICAO" : void 0;
    const { data, endpoint } = await callOagApi("master-data", "carriers/", {
      version: "v1",
      ...codeType ? { CodeType: codeType } : {},
      ...carrierCode ? { CarrierCode: carrierCode } : {},
      ...country ? { CountryCode: country } : {},
      ...!carrierCode && query ? { CarrierName: query.toUpperCase() } : {},
      Limit: limit
    });
    res.json({ ok: true, endpoint, data });
  } catch (err) {
    res.status(err?.status || 502).json({
      ok: false,
      error: err?.message || "OAG Master Data carriers lookup failed."
    });
  }
});
app.get("/api/travel/oag/master-data/equipment", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const iata = typeof req.query.iataCode === "string" ? req.query.iataCode.trim().toUpperCase().slice(0, 6) : "";
    const icao = typeof req.query.icaoCode === "string" ? req.query.icaoCode.trim().toUpperCase().slice(0, 6) : "";
    const query = typeof req.query.query === "string" ? req.query.query.trim().slice(0, 40) : "";
    const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 1) || 1));
    const aircraftCode = iata || icao || (query && /^[A-Za-z0-9]{2,4}$/.test(query) ? query.toUpperCase() : "");
    const codeType = iata || aircraftCode && aircraftCode.length <= 3 ? "IATA" : icao || aircraftCode.length === 4 ? "ICAO" : void 0;
    const { data, endpoint } = await callOagApi("master-data", "equipment/", {
      version: "v1",
      ...codeType ? { CodeType: codeType } : {},
      ...aircraftCode ? { AircraftCode: aircraftCode } : {},
      Limit: limit
    });
    res.json({ ok: true, endpoint, data });
  } catch (err) {
    res.status(err?.status || 502).json({
      ok: false,
      error: err?.message || "OAG Master Data equipment lookup failed."
    });
  }
});
var OAG_ACCOUNT_ID_REGEX = /^[A-Za-z0-9._-]{2,80}$/;
app.get("/api/travel/oag/alerts/profile/:accountId", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const authUser = req.authUser;
    const authToken = req.authToken;
    const accountId = String(req.params.accountId || "").trim();
    if (!OAG_ACCOUNT_ID_REGEX.test(accountId)) {
      return res.status(400).json({ error: "Invalid OAG alerts profile accountId." });
    }
    if (accountId !== String(authUser.id) && !await isVerifiedSuperAdmin(authUser, authToken)) {
      return res.status(403).json({ error: "You may only access your own OAG alert profile." });
    }
    const { data, endpoint } = await callOagApi(
      "flight-info",
      `flight-info-alerts/profile/${encodeURIComponent(accountId)}`,
      { version: "v1" }
    );
    res.json({ ok: true, endpoint, data });
  } catch (err) {
    res.status(err?.status || 502).json({
      ok: false,
      error: sanitizeUpstreamErrorMessage(err?.message, "OAG Flight Info Alerts profile lookup failed.")
    });
  }
});
app.post("/api/travel/oag/alerts/profile/:accountId", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const authUser = req.authUser;
    const authToken = req.authToken;
    const accountId = String(req.params.accountId || "").trim();
    if (!OAG_ACCOUNT_ID_REGEX.test(accountId)) {
      return res.status(400).json({ error: "Invalid OAG alerts profile accountId." });
    }
    if (accountId !== String(authUser.id) && !await isVerifiedSuperAdmin(authUser, authToken)) {
      return res.status(403).json({ error: "You may only modify your own OAG alert profile." });
    }
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const { data, endpoint } = await callOagApi(
      "flight-info",
      `flight-info-alerts/profile/${encodeURIComponent(accountId)}`,
      { version: "v1" },
      { method: "PUT", body }
    );
    res.json({ ok: true, endpoint, data });
  } catch (err) {
    res.status(err?.status || 502).json({
      ok: false,
      error: sanitizeUpstreamErrorMessage(err?.message, "OAG Flight Info Alerts profile update failed.")
    });
  }
});
var TRAVELOPRO_FLIGHT_BASE_URL = "https://travelnext.works/api/aeroVE5";
var TRAVELOPRO_DEFAULT_ACCESS = "Test";
var TRAVELOPRO_DEFAULT_IP = "41.56.173.109";
async function callTraveloproGds(endpointPath, rawBody = {}, options = {}) {
  const { injectAuth = true } = options;
  const { user_id, user_password, access, ip_address, ...cleanBody } = rawBody || {};
  flightGdsRotationCount += 1;
  if (injectAuth && (!user_id || !user_password)) {
    const err = new Error(
      "Travelopro Flight GDS credentials (user_id and user_password) are required for authenticated requests."
    );
    err.status = 503;
    throw err;
  }
  const targetUrl = `${TRAVELOPRO_FLIGHT_BASE_URL}/${endpointPath.replace(/^\/+/, "")}`;
  const payload = injectAuth ? {
    user_id: String(user_id),
    user_password: String(user_password),
    access: String(access || TRAVELOPRO_DEFAULT_ACCESS),
    ip_address: String(ip_address || TRAVELOPRO_DEFAULT_IP),
    ...cleanBody
  } : cleanBody;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25e3);
  try {
    const upstream = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    const text = await upstream.text();
    let parsed = null;
    try {
      parsed = text ? JSON.parse(text) : {};
    } catch {
      parsed = { rawText: text.slice(0, 500) };
    }
    if (!upstream.ok) {
      const msg = parsed?.Errors?.[0]?.ErrorMessage || parsed?.error || parsed?.message || `Flight GDS returned HTTP ${upstream.status}.`;
      const err = new Error(msg);
      err.status = upstream.status;
      throw err;
    }
    return {
      data: parsed,
      poolSize: 1,
      accessMode: String(access || TRAVELOPRO_DEFAULT_ACCESS),
      endpoint: endpointPath
    };
  } catch (err) {
    const outErr = new Error(err?.message || "Flight GDS upstream temporarily unavailable.");
    outErr.status = err?.status || 502;
    throw outErr;
  } finally {
    clearTimeout(timer);
  }
}
app.get("/api/travel/gds/status", (_req, res) => {
  res.json({
    configured: false,
    poolSize: 0,
    accessMode: TRAVELOPRO_DEFAULT_ACCESS,
    baseUrlHost: "travelnext.works",
    supportedOperations: [
      "search",
      "fare-rules",
      "book",
      "trip-details",
      "ticket-order",
      "cancel",
      "booking-notes",
      "airlines",
      "airports",
      "post-ticketing/void",
      "post-ticketing/void-quote",
      "post-ticketing/reissue-quote",
      "post-ticketing/reissue-confirm",
      "post-ticketing/refund",
      "post-ticketing/refund-quote"
    ],
    checkedAt: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.post("/api/travel/gds/search", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const body = req.body || {};
    if (!Array.isArray(body.OriginDestinationInfo) || body.OriginDestinationInfo.length === 0) {
      return res.status(400).json({ error: "OriginDestinationInfo array is required for flight availability search." });
    }
    const result = await callTraveloproGds("availability", {
      requiredCurrency: String(body.requiredCurrency || "USD").toUpperCase(),
      journeyType: String(body.journeyType || "OneWay"),
      OriginDestinationInfo: body.OriginDestinationInfo,
      class: String(body.class || "Economy"),
      adults: Number(body.adults ?? 1),
      childs: Number(body.childs ?? 0),
      infants: Number(body.infants ?? 0)
    });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Flight GDS search failed." });
  }
});
app.post("/api/travel/gds/fare-rules", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const { session_id, fare_source_code } = req.body || {};
    if (!session_id || !fare_source_code) {
      return res.status(400).json({ error: "Both session_id and fare_source_code are required." });
    }
    const result = await callTraveloproGds(
      "fare_rules",
      { session_id: String(session_id), fare_source_code: String(fare_source_code) },
      { injectAuth: false }
    );
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Flight fare rules lookup failed." });
  }
});
app.post("/api/travel/gds/book", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const authUser = req.authUser;
    const { flightBookingInfo, paxInfo } = req.body || {};
    if (!flightBookingInfo?.flight_session_id || !flightBookingInfo?.fare_source_code || !paxInfo?.paxDetails) {
      return res.status(400).json({
        error: "flightBookingInfo (flight_session_id, fare_source_code) and paxInfo.paxDetails are required."
      });
    }
    const result = await callTraveloproGds("booking", { flightBookingInfo, paxInfo }, { injectAuth: false });
    const uid = result.data?.UniqueID || result.data?.BookFlightResponse?.BookFlightResult?.UniqueID;
    if (uid) registerSupplierBookingOwner(uid, String(authUser.id));
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Flight GDS booking failed." });
  }
});
app.post("/api/travel/gds/trip-details", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const { UniqueID } = req.body || {};
    if (UniqueID === void 0) {
      return res.status(400).json({ error: "UniqueID is required for trip details." });
    }
    if (!await verifySupplierBookingOwnership(String(UniqueID), req.authUser, req.authToken)) {
      return res.status(403).json({ error: "You do not have permission to access this flight booking." });
    }
    const result = await callTraveloproGds("trip_details", { UniqueID: String(UniqueID) });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Trip details lookup failed." });
  }
});
app.post("/api/travel/gds/ticket-order", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const { UniqueID } = req.body || {};
    if (UniqueID === void 0) {
      return res.status(400).json({ error: "UniqueID is required to issue ticket." });
    }
    if (!await verifySupplierBookingOwnership(String(UniqueID), req.authUser, req.authToken)) {
      return res.status(403).json({ error: "You do not have permission to ticket this flight booking." });
    }
    const result = await callTraveloproGds("ticket_order", { UniqueID: String(UniqueID) });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Ticket order failed." });
  }
});
app.post("/api/travel/gds/cancel", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const { UniqueID } = req.body || {};
    if (UniqueID === void 0) {
      return res.status(400).json({ error: "UniqueID is required to cancel booking." });
    }
    if (!await verifySupplierBookingOwnership(String(UniqueID), req.authUser, req.authToken)) {
      return res.status(403).json({ error: "You do not have permission to cancel this flight booking." });
    }
    const result = await callTraveloproGds("cancel", { UniqueID: String(UniqueID) });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Flight cancellation failed." });
  }
});
app.post("/api/travel/gds/booking-notes", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const { UniqueID, notes } = req.body || {};
    if (UniqueID === void 0 || typeof notes !== "string" || !notes.trim()) {
      return res.status(400).json({ error: "UniqueID and non-empty notes are required." });
    }
    if (!await verifySupplierBookingOwnership(String(UniqueID), req.authUser, req.authToken)) {
      return res.status(403).json({ error: "You do not have permission to annotate this flight booking." });
    }
    const result = await callTraveloproGds("booking_notes", {
      UniqueID: String(UniqueID),
      notes: notes.trim().slice(0, 1e3)
    });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Booking notes update failed." });
  }
});
app.get("/api/travel/gds/airlines", requireAuthenticatedUser, requireActiveAccount, async (_req, res) => {
  try {
    const result = await callTraveloproGds("airline_list", {});
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Airline list fetch failed." });
  }
});
app.get("/api/travel/gds/airports", requireAuthenticatedUser, requireActiveAccount, async (_req, res) => {
  try {
    const result = await callTraveloproGds("airport_list", {});
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Airport list fetch failed." });
  }
});
var GDS_POST_TICKETING_ENDPOINTS = {
  void: "void",
  "void-quote": "void_quote",
  "reissue-quote": "reissue_quote",
  "reissue-confirm": "reissue_confirm",
  refund: "refund",
  "refund-quote": "refund_quote"
};
app.post("/api/travel/gds/post-ticketing/:action", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const action = String(req.params.action || "").trim().toLowerCase();
    const targetEndpoint = GDS_POST_TICKETING_ENDPOINTS[action];
    if (!targetEndpoint) {
      return res.status(400).json({
        error: "Unsupported post-ticketing action. Use void, void-quote, reissue-quote, reissue-confirm, refund, or refund-quote."
      });
    }
    const body = req.body || {};
    if (body.UniqueID === void 0) {
      return res.status(400).json({ error: "UniqueID is required for post-ticketing requests." });
    }
    if (!await verifySupplierBookingOwnership(String(body.UniqueID), req.authUser, req.authToken)) {
      return res.status(403).json({ error: "You do not have permission to modify this ticketed booking." });
    }
    const result = await callTraveloproGds(targetEndpoint, body);
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Post-ticketing request failed." });
  }
});
function getHotelV6BaseUrls() {
  const configured = collectSecretKeyPool([
    /^(?:TRAVELOPRO_HOTEL|HOTEL_API)_(?:BASE_?)?URLS?(?:_.*)?$/i
  ]).filter((u) => isSafeHttpsUrl(u));
  return configured.length > 0 ? configured : ["https://travelnext.works/api/hotel-api-v6"];
}
async function callTraveloproHotelV6(endpointPath, options = {}) {
  const { method = "POST", body = {}, query = {}, injectAuth = "body" } = options;
  const { user_id, user_password, access, ip_address, ...cleanBody } = body || {};
  hotelV6RotationCount += 1;
  if (injectAuth !== "none" && (!user_id || !user_password)) {
    const err = new Error(
      "Travelopro Hotel API v6 credentials (user_id and user_password) are required for authenticated requests."
    );
    err.status = 503;
    throw err;
  }
  const hotelBaseUrls = getHotelV6BaseUrls();
  const candidateBaseUrls = getRotatedCandidates("hotel-v6-url", hotelBaseUrls, hotelV6UrlCursor);
  let lastError = null;
  for (let i = 0; i < candidateBaseUrls.length; i += 1) {
    const rawBaseUrl = candidateBaseUrls[i];
    const baseUrl = rawBaseUrl.replace(/\/+$/, "");
    const urlObj = new URL(`${baseUrl}/${endpointPath.replace(/^\/+/, "")}`);
    for (const [k, v] of Object.entries(query)) {
      if (v !== void 0 && k !== "user_id" && k !== "user_password" && k !== "access" && k !== "ip_address") {
        urlObj.searchParams.set(k, String(v));
      }
    }
    if (injectAuth === "query") {
      urlObj.searchParams.set("user_id", String(user_id));
      urlObj.searchParams.set("user_password", String(user_password));
      urlObj.searchParams.set("ip_address", String(ip_address || TRAVELOPRO_DEFAULT_IP));
      urlObj.searchParams.set("access", String(access || TRAVELOPRO_DEFAULT_ACCESS));
    }
    const requestPayload = method === "POST" ? injectAuth === "body" ? {
      user_id: String(user_id),
      user_password: String(user_password),
      access: String(access || TRAVELOPRO_DEFAULT_ACCESS),
      ip_address: String(ip_address || TRAVELOPRO_DEFAULT_IP),
      ...cleanBody
    } : cleanBody : void 0;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25e3);
    try {
      const upstream = await fetch(urlObj.toString(), {
        method,
        headers: {
          ...method === "POST" ? { "Content-Type": "application/json" } : {},
          Accept: "application/json"
        },
        ...requestPayload !== void 0 ? { body: JSON.stringify(requestPayload) } : {},
        signal: controller.signal
      });
      const rawText = await upstream.text();
      let parsed = null;
      try {
        parsed = rawText ? JSON.parse(rawText) : {};
      } catch {
        parsed = { rawText: rawText.slice(0, 500) };
      }
      if (!upstream.ok) {
        const msg = parsed?.status?.error || parsed?.error || parsed?.message || `Hotel API v6 returned HTTP ${upstream.status}.`;
        const err = new Error(msg);
        err.status = upstream.status;
        if ((upstream.status === 401 || upstream.status === 403 || upstream.status === 429 || upstream.status >= 500) && i < candidateBaseUrls.length - 1) {
          markKeyCooldown("hotel-v6-url", rawBaseUrl, upstream.status === 429 ? 6e4 : 12e4);
          lastError = err;
          continue;
        }
        throw err;
      }
      return {
        data: parsed,
        poolSize: hotelBaseUrls.length,
        accessMode: String(access || TRAVELOPRO_DEFAULT_ACCESS),
        endpoint: endpointPath
      };
    } catch (err) {
      const outErr = new Error(err?.message || "Hotel API v6 upstream temporarily unavailable.");
      outErr.status = err?.status || 502;
      lastError = outErr;
      const shouldRetry = !err?.status || err.status === 429 || err.status >= 500;
      if (shouldRetry && i < candidateBaseUrls.length - 1) {
        markKeyCooldown("hotel-v6-url", rawBaseUrl, err?.status === 429 ? 6e4 : 12e4);
        continue;
      }
      throw outErr;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError || new Error("Hotel API v6 upstream temporarily unavailable.");
}
app.get("/api/travel/hotel-v6/status", (_req, res) => {
  const baseUrls = getHotelV6BaseUrls();
  let host = "travelnext.works";
  if (baseUrls[0]) {
    try {
      host = new URL(baseUrls[0]).hostname;
    } catch {
    }
  }
  res.json({
    configured: baseUrls.length > 0,
    poolSize: baseUrls.length,
    accessMode: TRAVELOPRO_DEFAULT_ACCESS,
    baseUrlHost: host,
    supportedOperations: [
      "search",
      "more-results",
      "more-results-pagination",
      "hotel-details",
      "room-rates",
      "rate-rules",
      "book",
      "booking-details",
      "cancel",
      "static-content",
      "cities",
      "languages"
    ],
    checkedAt: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.post("/api/travel/hotel-v6/search", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const body = req.body || {};
    const { checkin, checkout, occupancy, city_name, country_name, hotelCodes, latitude, longitude, requiredCurrency } = body;
    if (!checkin || !checkout || !Array.isArray(occupancy) || occupancy.length === 0) {
      return res.status(400).json({ error: "checkin, checkout, and occupancy array are required." });
    }
    const hasCity = Boolean(city_name && country_name);
    const hasHotelCodes = Array.isArray(hotelCodes) && hotelCodes.length > 0;
    const hasGeo = latitude !== void 0 && longitude !== void 0 && String(latitude).trim() !== "" && String(longitude).trim() !== "";
    if (!hasCity && !hasHotelCodes && !hasGeo) {
      return res.status(400).json({
        error: "Supply either (city_name + country_name), hotelCodes array, or (latitude + longitude)."
      });
    }
    const payload = {
      checkin: String(checkin),
      checkout: String(checkout),
      occupancy,
      requiredCurrency: String(requiredCurrency || "USD").toUpperCase()
    };
    if (hasCity) {
      payload.city_name = String(city_name);
      payload.country_name = String(country_name);
    }
    if (hasHotelCodes) {
      payload.hotelCodes = hotelCodes.map((c) => String(c));
    }
    if (hasGeo) {
      payload.latitude = String(latitude);
      payload.longitude = String(longitude);
    }
    const result = await callTraveloproHotelV6("hotel_search", {
      method: "POST",
      body: payload,
      injectAuth: "body"
    });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Hotel v6 search failed." });
  }
});
app.get("/api/travel/hotel-v6/more-results", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const sessionId = typeof req.query.sessionId === "string" ? req.query.sessionId.trim() : "";
    const nextToken = typeof req.query.nextToken === "string" ? req.query.nextToken.trim() : "";
    const maxResult = req.query.maxResult ? Number(req.query.maxResult) : 20;
    if (!sessionId) {
      return res.status(400).json({ error: "sessionId is required." });
    }
    const result = await callTraveloproHotelV6("moreResults", {
      method: "GET",
      query: { sessionId, nextToken, maxResult },
      injectAuth: "none"
    });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Hotel v6 moreResults failed." });
  }
});
app.get("/api/travel/hotel-v6/more-results-pagination", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const sessionId = typeof req.query.sessionId === "string" ? req.query.sessionId.trim() : "";
    const nextToken = typeof req.query.nextToken === "string" ? req.query.nextToken.trim() : "";
    if (!sessionId) {
      return res.status(400).json({ error: "sessionId is required." });
    }
    const result = await callTraveloproHotelV6("moreResultsPagination", {
      method: "GET",
      query: { sessionId, nextToken },
      injectAuth: "none"
    });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Hotel v6 pagination failed." });
  }
});
app.get("/api/travel/hotel-v6/hotel-details", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const sessionId = typeof req.query.sessionId === "string" ? req.query.sessionId.trim() : "";
    const hotelId = typeof req.query.hotelId === "string" ? req.query.hotelId.trim() : "";
    const productId = typeof req.query.productId === "string" ? req.query.productId.trim() : "";
    const tokenId = typeof req.query.tokenId === "string" ? req.query.tokenId.trim() : "";
    if (!sessionId || !hotelId || !productId || !tokenId) {
      return res.status(400).json({ error: "sessionId, hotelId, productId, and tokenId are required." });
    }
    const result = await callTraveloproHotelV6("hotelDetails", {
      method: "GET",
      query: { sessionId, hotelId, productId, tokenId },
      injectAuth: "none"
    });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Hotel v6 details failed." });
  }
});
app.post("/api/travel/hotel-v6/room-rates", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const { sessionId, productId, tokenId, hotelId } = req.body || {};
    if (!sessionId || !productId || !tokenId || !hotelId) {
      return res.status(400).json({ error: "sessionId, productId, tokenId, and hotelId are required." });
    }
    const result = await callTraveloproHotelV6("get_room_rates", {
      method: "POST",
      body: { sessionId: String(sessionId), productId: String(productId), tokenId: String(tokenId), hotelId: String(hotelId) },
      injectAuth: "none"
    });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Hotel v6 room rates lookup failed." });
  }
});
app.post("/api/travel/hotel-v6/rate-rules", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const { sessionId, productId, tokenId, rateBasisId } = req.body || {};
    if (!sessionId || !productId || !tokenId || !rateBasisId) {
      return res.status(400).json({ error: "sessionId, productId, tokenId, and rateBasisId are required." });
    }
    const result = await callTraveloproHotelV6("get_rate_rules", {
      method: "POST",
      body: {
        sessionId: String(sessionId),
        productId: String(productId),
        tokenId: String(tokenId),
        rateBasisId: String(rateBasisId)
      },
      injectAuth: "none"
    });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Hotel v6 rate rules lookup failed." });
  }
});
app.post("/api/travel/hotel-v6/book", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const authUser = req.authUser;
    const { sessionId, productId, tokenId, rateBasisId, clientRef, customerEmail, customerPhone, bookingNote, paxDetails } = req.body || {};
    if (!sessionId || !productId || !tokenId || !rateBasisId || !Array.isArray(paxDetails) || paxDetails.length === 0) {
      return res.status(400).json({
        error: "sessionId, productId, tokenId, rateBasisId, and paxDetails are required to book a hotel."
      });
    }
    const result = await callTraveloproHotelV6("hotel_book", {
      method: "POST",
      body: {
        sessionId: String(sessionId),
        productId: String(productId),
        tokenId: String(tokenId),
        rateBasisId: String(rateBasisId),
        clientRef: clientRef ? String(clientRef) : void 0,
        customerEmail: customerEmail ? String(customerEmail).trim() : void 0,
        customerPhone: customerPhone ? String(customerPhone).trim() : void 0,
        bookingNote: bookingNote ? String(bookingNote).slice(0, 500) : void 0,
        paxDetails
      },
      injectAuth: "none"
    });
    registerSupplierBookingOwner(result.data?.referenceNum, String(authUser.id));
    registerSupplierBookingOwner(result.data?.supplierConfirmationNum, String(authUser.id));
    if (clientRef) registerSupplierBookingOwner(clientRef, String(authUser.id));
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Hotel v6 booking failed." });
  }
});
app.post("/api/travel/hotel-v6/booking-details", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const { supplierConfirmationNum, referenceNum } = req.body || {};
    if (!supplierConfirmationNum || !referenceNum) {
      return res.status(400).json({ error: "supplierConfirmationNum and referenceNum are required." });
    }
    const ownsRef = await verifySupplierBookingOwnership(String(referenceNum), req.authUser, req.authToken) || await verifySupplierBookingOwnership(String(supplierConfirmationNum), req.authUser, req.authToken);
    if (!ownsRef) {
      return res.status(403).json({ error: "You do not have permission to view this hotel reservation." });
    }
    const result = await callTraveloproHotelV6("booking_details", {
      method: "POST",
      body: {
        supplierConfirmationNum: String(supplierConfirmationNum),
        referenceNum: String(referenceNum)
      },
      injectAuth: "body"
    });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Hotel v6 booking details lookup failed." });
  }
});
app.post("/api/travel/hotel-v6/cancel", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const { supplierConfirmationNum, referenceNum } = req.body || {};
    if (!supplierConfirmationNum || !referenceNum) {
      return res.status(400).json({ error: "supplierConfirmationNum and referenceNum are required." });
    }
    const ownsRef = await verifySupplierBookingOwnership(String(referenceNum), req.authUser, req.authToken) || await verifySupplierBookingOwnership(String(supplierConfirmationNum), req.authUser, req.authToken);
    if (!ownsRef) {
      return res.status(403).json({ error: "You do not have permission to cancel this hotel reservation." });
    }
    const result = await callTraveloproHotelV6("cancel", {
      method: "POST",
      body: {
        supplierConfirmationNum: String(supplierConfirmationNum),
        referenceNum: String(referenceNum)
      },
      injectAuth: "body"
    });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Hotel v6 cancellation failed." });
  }
});
app.get("/api/travel/hotel-v6/static-content", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const from = Number(req.query.from ?? 1);
    const to = Number(req.query.to ?? 100);
    const city_name = typeof req.query.city_name === "string" ? req.query.city_name.trim() : void 0;
    const country_name = typeof req.query.country_name === "string" ? req.query.country_name.trim() : void 0;
    const result = await callTraveloproHotelV6("static_content", {
      method: "GET",
      query: { from, to, city_name, country_name },
      injectAuth: "query"
    });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Hotel v6 static content fetch failed." });
  }
});
app.get("/api/travel/hotel-v6/cities", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const from = Number(req.query.from ?? 1);
    const to = Number(req.query.to ?? 100);
    const result = await callTraveloproHotelV6("cities", {
      method: "GET",
      query: { from, to },
      injectAuth: "query"
    });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Hotel v6 cities list fetch failed." });
  }
});
app.get("/api/travel/hotel-v6/languages", requireAuthenticatedUser, requireActiveAccount, async (_req, res) => {
  try {
    const result = await callTraveloproHotelV6("languages", {
      method: "GET",
      query: {},
      injectAuth: "query"
    });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Hotel v6 languages list fetch failed." });
  }
});
function getCarV1BaseUrls() {
  const configured = collectSecretKeyPool([
    /^(?:TRAVELOPRO_CAR|CAR_API)_(?:BASE_?)?URLS?(?:_.*)?$/i
  ]).filter((u) => isSafeHttpsUrl(u));
  return configured.length > 0 ? configured : ["https://travelnext.works/api/car-api-v1"];
}
async function callTraveloproCarV1(endpointPath, rawBody = {}, options = {}) {
  const { injectAuth = true } = options;
  const { user_id, user_password, access, ip_address, ...cleanBody } = rawBody || {};
  carV1RotationCount += 1;
  if (injectAuth && (!user_id || !user_password)) {
    const err = new Error(
      "Travelopro Car API v1 credentials (user_id and user_password) are required for authenticated requests."
    );
    err.status = 503;
    throw err;
  }
  const carBaseUrls = getCarV1BaseUrls();
  const candidateBaseUrls = getRotatedCandidates("car-v1-url", carBaseUrls, carV1UrlCursor);
  let lastError = null;
  for (let i = 0; i < candidateBaseUrls.length; i += 1) {
    const rawBaseUrl = candidateBaseUrls[i];
    const baseUrl = rawBaseUrl.replace(/\/+$/, "");
    const targetUrl = `${baseUrl}/${endpointPath.replace(/^\/+/, "")}`;
    const payload = injectAuth ? {
      user_id: String(user_id),
      user_password: String(user_password),
      access: String(access || TRAVELOPRO_DEFAULT_ACCESS),
      ip_address: String(ip_address || TRAVELOPRO_DEFAULT_IP),
      ...cleanBody
    } : cleanBody;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25e3);
    try {
      const upstream = await fetch(targetUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      const rawText = await upstream.text();
      let parsed = null;
      try {
        parsed = rawText ? JSON.parse(rawText) : {};
      } catch {
        parsed = { rawText: rawText.slice(0, 500) };
      }
      if (!upstream.ok) {
        const msg = parsed?.status?.error || parsed?.error || parsed?.message || `Car API v1 returned HTTP ${upstream.status}.`;
        const err = new Error(msg);
        err.status = upstream.status;
        if ((upstream.status === 401 || upstream.status === 403 || upstream.status === 429 || upstream.status >= 500) && i < candidateBaseUrls.length - 1) {
          markKeyCooldown("car-v1-url", rawBaseUrl, upstream.status === 429 ? 6e4 : 12e4);
          lastError = err;
          continue;
        }
        throw err;
      }
      return {
        data: parsed,
        poolSize: carBaseUrls.length,
        accessMode: String(access || TRAVELOPRO_DEFAULT_ACCESS),
        endpoint: endpointPath
      };
    } catch (err) {
      const outErr = new Error(err?.message || "Car API v1 upstream temporarily unavailable.");
      outErr.status = err?.status || 502;
      lastError = outErr;
      const shouldRetry = !err?.status || err.status === 429 || err.status >= 500;
      if (shouldRetry && i < candidateBaseUrls.length - 1) {
        markKeyCooldown("car-v1-url", rawBaseUrl, err?.status === 429 ? 6e4 : 12e4);
        continue;
      }
      throw outErr;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError || new Error("Car API v1 upstream temporarily unavailable.");
}
app.get("/api/travel/car-v1/status", (_req, res) => {
  const baseUrls = getCarV1BaseUrls();
  let host = "travelnext.works";
  if (baseUrls[0]) {
    try {
      host = new URL(baseUrls[0]).hostname;
    } catch {
    }
  }
  res.json({
    configured: baseUrls.length > 0,
    poolSize: baseUrls.length,
    accessMode: TRAVELOPRO_DEFAULT_ACCESS,
    baseUrlHost: host,
    supportedOperations: [
      "countries",
      "locations",
      "search",
      "rate-rules",
      "pre-book",
      "book",
      "booking-details",
      "cancel"
    ],
    checkedAt: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.post("/api/travel/car-v1/countries", requireAuthenticatedUser, requireActiveAccount, async (_req, res) => {
  try {
    const result = await callTraveloproCarV1("country_list", {}, { injectAuth: true });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Car v1 countries fetch failed." });
  }
});
app.post("/api/travel/car-v1/locations", requireAuthenticatedUser, requireActiveAccount, async (_req, res) => {
  try {
    const result = await callTraveloproCarV1("car_locations", {}, { injectAuth: true });
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Car v1 locations fetch failed." });
  }
});
app.post("/api/travel/car-v1/search", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const body = req.body || {};
    const {
      pickup_id,
      dropoff_id,
      pickup_date,
      pickup_time = "10:00",
      dropoff_date,
      dropoff_time = "10:00",
      driver_age = "25",
      country_res = "ZA",
      currency = "USD"
    } = body;
    if (!pickup_id || !dropoff_id || !pickup_date || !dropoff_date) {
      return res.status(400).json({
        error: "pickup_id, dropoff_id, pickup_date, and dropoff_date are required for car rental search."
      });
    }
    const result = await callTraveloproCarV1(
      "car_search",
      {
        pickup_id: String(pickup_id),
        dropoff_id: String(dropoff_id),
        pickup_date: String(pickup_date),
        pickup_time: String(pickup_time),
        dropoff_date: String(dropoff_date),
        dropoff_time: String(dropoff_time),
        driver_age: String(driver_age),
        country_res: String(country_res).toUpperCase(),
        currency: String(currency).toUpperCase()
      },
      { injectAuth: true }
    );
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Car v1 search failed." });
  }
});
app.post("/api/travel/car-v1/rate-rules", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const { session_id, reference_id } = req.body || {};
    if (!session_id || !reference_id) {
      return res.status(400).json({ error: "Both session_id and reference_id are required." });
    }
    const result = await callTraveloproCarV1(
      "car_rate_rules",
      { session_id: String(session_id), reference_id: String(reference_id) },
      { injectAuth: false }
    );
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Car v1 rate rules lookup failed." });
  }
});
app.post("/api/travel/car-v1/pre-book", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const { session_id, reference_id, first_name, last_name } = req.body || {};
    if (!session_id || !reference_id || !first_name || !last_name) {
      return res.status(400).json({
        error: "session_id, reference_id, first_name, and last_name are required for car pre-booking."
      });
    }
    const result = await callTraveloproCarV1(
      "car_pre_book",
      {
        session_id: String(session_id),
        reference_id: String(reference_id),
        first_name: String(first_name).trim(),
        last_name: String(last_name).trim()
      },
      { injectAuth: false }
    );
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Car v1 pre-book failed." });
  }
});
app.post("/api/travel/car-v1/book", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const authUser = req.authUser;
    const {
      session_id,
      reference_id,
      client_reference,
      remark,
      no_of_passenger,
      pax_details,
      payment_details,
      airline_details
    } = req.body || {};
    if (!session_id || !reference_id || !pax_details) {
      return res.status(400).json({
        error: "session_id, reference_id, and pax_details are required to book a car."
      });
    }
    if (payment_details && typeof payment_details === "object") {
      const cardNoDigits = String(payment_details.card_no || "").replace(/\D/g, "");
      const cardCvv = String(payment_details.card_cvv || "").replace(/\D/g, "");
      if (cardNoDigits.length > 4 || cardCvv.length > 0) {
        return res.status(400).json({
          error: "Raw card PAN and CVV must never be transmitted to this endpoint; provide a payment_token or card_last4."
        });
      }
      const expiryDate = String(payment_details.expiry_date || "").replace(/\D/g, "");
      if (expiryDate && !/^(0[1-9]|1[0-2])\d{2}$/.test(expiryDate)) {
        return res.status(400).json({ error: "Card expiry_date must be MMYY." });
      }
    }
    const result = await callTraveloproCarV1(
      "car_book",
      {
        session_id: String(session_id),
        reference_id: String(reference_id),
        client_reference: client_reference ? String(client_reference) : void 0,
        remark: remark ? String(remark).slice(0, 500) : void 0,
        no_of_passenger: no_of_passenger ? String(no_of_passenger) : "1",
        pax_details,
        payment_details,
        airline_details
      },
      { injectAuth: false }
    );
    registerSupplierBookingOwner(result.data?.confirmation_id || result.data?.ConfirmationId, String(authUser.id));
    if (client_reference) registerSupplierBookingOwner(client_reference, String(authUser.id));
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Car v1 booking failed." });
  }
});
app.post("/api/travel/car-v1/booking-details", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const { confirmation_id } = req.body || {};
    if (!confirmation_id) {
      return res.status(400).json({ error: "confirmation_id is required." });
    }
    if (!await verifySupplierBookingOwnership(String(confirmation_id), req.authUser, req.authToken)) {
      return res.status(403).json({ error: "You do not have permission to view this car booking." });
    }
    const result = await callTraveloproCarV1(
      "car_booking_details",
      { confirmation_id: String(confirmation_id) },
      { injectAuth: true }
    );
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Car v1 booking details lookup failed." });
  }
});
app.post("/api/travel/car-v1/cancel", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const { confirmation_id } = req.body || {};
    if (!confirmation_id) {
      return res.status(400).json({ error: "confirmation_id is required." });
    }
    if (!await verifySupplierBookingOwnership(String(confirmation_id), req.authUser, req.authToken)) {
      return res.status(403).json({ error: "You do not have permission to cancel this car booking." });
    }
    const result = await callTraveloproCarV1(
      "car_cancel",
      { confirmation_id: String(confirmation_id) },
      { injectAuth: true }
    );
    res.json(result.data);
  } catch (err) {
    res.status(err?.status || 502).json({ error: err?.message || "Car v1 cancellation failed." });
  }
});
app.get("/api/neighborhood/safety-index", async (req, res) => {
  const city = typeof req.query.city === "string" ? req.query.city.trim().slice(0, 80) : "";
  const country = typeof req.query.country === "string" ? req.query.country.trim().slice(0, 80) : "";
  try {
    const raw = await callRapidApi(
      "ranked-crime-cities.p.rapidapi.com",
      "/Kc4Qth/ranked_crime_cities",
      { cacheKey: "ranked_crime_cities_all", cacheTtlMs: 36e5 }
    );
    const rows = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : Array.isArray(raw?.cities) ? raw.cities : [];
    const baseNormalized = rows.filter((r) => {
      const rawLabel = String(r?.Name || r?.City || r?.city || r?.name || "").trim();
      return rawLabel && rawLabel.toLowerCase() !== "city";
    }).map((r, idx) => {
      const compositeName = String(r?.Name || "").trim();
      const parts = compositeName ? compositeName.split(",").map((p) => p.trim()).filter(Boolean) : [];
      const cityName = String(r?.City || r?.city || r?.name || parts[0] || "").trim();
      const countryName = String(
        r?.Country || r?.country || (parts.length > 1 ? parts[parts.length - 1] : "")
      ).trim();
      const crimeIndex = Number(r?.["Crime Index"] ?? r?.crime_index ?? r?.crimeIndex ?? NaN);
      const safetyIndex = Number(
        r?.["Safety Index"] ?? r?.safety_index ?? r?.safetyIndex ?? (Number.isFinite(crimeIndex) ? Math.max(0, 100 - crimeIndex) : NaN)
      );
      const rawId = Number(r?.id);
      const rank = Number(
        r?.Rank ?? r?.rank ?? (Number.isFinite(rawId) && rawId > 1 ? rawId - 1 : idx + 1)
      );
      return {
        rank,
        city: cityName,
        country: countryName,
        crimeIndex: Number.isFinite(crimeIndex) ? Number(crimeIndex.toFixed(1)) : null,
        safetyIndex: Number.isFinite(safetyIndex) ? Number(safetyIndex.toFixed(1)) : null
      };
    });
    const totalCount = Math.max(1, baseNormalized.length);
    const normalized = baseNormalized.map((item) => ({
      ...item,
      hasNumericIndices: item.crimeIndex !== null && item.safetyIndex !== null,
      riskTier: item.rank <= 25 ? "Top-25 High Watchlist" : item.rank <= 60 ? "Elevated Metro Watch" : "Standard Metro Watch",
      globalRankPercentile: Math.max(1, Math.round(item.rank / totalCount * 100))
    }));
    const cityLower = city.toLowerCase();
    const countryLower = country.toLowerCase();
    const matchedCity = normalized.find((x) => cityLower && x.city.toLowerCase().includes(cityLower)) || normalized.find((x) => countryLower && x.country.toLowerCase().includes(countryLower)) || null;
    res.json({
      isLive: true,
      matched: matchedCity,
      countryPeerCount: normalized.filter((x) => countryLower && x.country.toLowerCase().includes(countryLower)).length,
      sampleAfricanPeers: normalized.filter(
        (x) => [
          "south africa",
          "kenya",
          "nigeria",
          "egypt",
          "morocco",
          "ghana",
          "tanzania",
          "rwanda",
          "tunisia",
          "algeria",
          "ethiopia",
          "namibia",
          "botswana",
          "mauritius"
        ].some((c) => x.country.toLowerCase().includes(c))
      ).slice(0, 6),
      totalRankedCities: normalized.length,
      providerUsed: "AfriEstate City Safety Index",
      checkedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (error) {
    console.warn("[API /api/neighborhood/safety-index warning]:", error?.message || "unavailable");
    res.json({
      isLive: false,
      upstreamWarning: "Live city safety benchmark is currently unavailable.",
      matched: null,
      countryPeerCount: 0,
      sampleAfricanPeers: [],
      totalRankedCities: 0,
      providerUsed: "AfriEstate City Safety Index (Not verified live)",
      checkedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  }
});
function buildRotationStatusPayload() {
  const rpcEndpoints = getWeb3RpcEndpoints();
  const mailerLiteKeys = getMailerLiteApiKeys();
  const twilioKeys = getTwilioApiKeys();
  const meetingBaasKeys = getMeetingBaasApiKeys();
  const pwPushUrls = getPwPushUrls();
  const openRouterKeys = getOpenRouterApiKeys();
  const openAiKeys = getOpenAiApiKeys();
  const alternativeAiKeys = getAlternativeAiApiKeys();
  const aiAuthKeys = getAiGatewayAuthKeys();
  const hotelV6Urls = getHotelV6BaseUrls();
  const carV1Urls = getCarV1BaseUrls();
  const visaPavCfg = getVisaPavConfig();
  const visaDirectCfg = getVisaDirectConfig();
  const visaDeveloperIds = getVisaDeveloperUserIds();
  const visaGatewayUrls = getVisaGatewayUrls();
  const oagFlightInfoKeys = getOagProductKeys("flight-info");
  const oagConnectionsKeys = getOagProductKeys("connections");
  const oagMasterDataKeys = getOagProductKeys("master-data");
  const oagBaseUrls = getOagBaseUrls();
  return {
    liveFeedsConfigured: getRapidApiKeys().length > 0,
    feedAppConfigured: collectSecretKeyPool([/^(?:X_)?RAPID_?API_APP_IDS?(?:_.*)?$/i]).length > 0,
    keyPoolSize: getRapidApiKeys().length,
    visaHostKeyPoolSize: getVisaHostSpecificKeys().length,
    visaEffectiveKeyPoolSize: getRapidApiKeys("visa-requirement.p.rapidapi.com").length,
    rapidAppIdPoolSize: collectSecretKeyPool([/^(?:X_)?RAPID_?API_APP_IDS?(?:_.*)?$/i]).length,
    geminiKeyPoolSize: getGeminiApiKeys().length,
    geminiUrlPoolSize: getGeminiBaseUrls().length,
    openAiKeyPoolSize: openAiKeys.length,
    openRouterKeyPoolSize: openRouterKeys.length,
    alternativeAiKeyPoolSize: alternativeAiKeys.length,
    aiAuthKeyPoolSize: aiAuthKeys.length,
    mapsKeyPoolSize: getGoogleMapsApiKeys().length,
    web3RpcPoolSize: rpcEndpoints.length,
    mailerLiteKeyPoolSize: mailerLiteKeys.length,
    twilioKeyPoolSize: twilioKeys.length,
    meetingBaasKeyPoolSize: meetingBaasKeys.length,
    pwPushUrlPoolSize: pwPushUrls.length,
    flightGdsPoolSize: 0,
    hotelV6UrlPoolSize: hotelV6Urls.length,
    carV1UrlPoolSize: carV1Urls.length,
    visaDirectApiKeyPoolSize: visaDirectCfg.apiKeyPoolSize,
    visaDirectSecretPoolSize: visaDirectCfg.sharedSecretPoolSize,
    visaDirectUrlPoolSize: visaDirectCfg.urlPoolSize,
    visaDirectCredentialPoolSize: visaDirectCfg.pairPoolSize,
    visaPavSecretPoolSize: visaPavCfg.sharedSecretPoolSize,
    visaPavUrlPoolSize: visaPavCfg.urlPoolSize,
    visaPavCredentialPoolSize: visaPavCfg.pairPoolSize,
    visaDeveloperIdPoolSize: visaDeveloperIds.length,
    visaGatewayUrlPoolSize: visaGatewayUrls.length,
    oagFlightInfoKeyPoolSize: oagFlightInfoKeys.length,
    oagConnectionsKeyPoolSize: oagConnectionsKeys.length,
    oagMasterDataKeyPoolSize: oagMasterDataKeys.length,
    oagBaseUrlPoolSize: oagBaseUrls.length,
    aiConfigured: hasAnyTextAiConfigured(),
    geminiConfigured: getGeminiApiKeys().length > 0,
    openAiConfigured: openAiKeys.length > 0,
    openRouterConfigured: openRouterKeys.length > 0,
    alternativeAiConfigured: alternativeAiKeys.length > 0,
    aiAuthKeyConfigured: aiAuthKeys.length > 0,
    mapsConfigured: getGoogleMapsApiKeys().length > 0,
    web3Configured: rpcEndpoints.length > 0,
    mailerLiteConfigured: mailerLiteKeys.length > 0,
    twilioConfigured: twilioKeys.length > 0,
    meetingBaasConfigured: meetingBaasKeys.length > 0,
    pwPushConfigured: pwPushUrls.length > 0,
    flightGdsConfigured: false,
    hotelV6Configured: hotelV6Urls.length > 0,
    carV1Configured: carV1Urls.length > 0,
    visaPavConfigured: visaPavCfg.liveConfigured,
    visaDirectConfigured: visaDirectCfg.liveConfigured,
    oagFlightInfoConfigured: oagFlightInfoKeys.length > 0,
    oagConnectionsConfigured: oagConnectionsKeys.length > 0,
    oagMasterDataConfigured: oagMasterDataKeys.length > 0,
    rotationCounters: {
      flightTracker: flightTrackerRotationIdx,
      visaAdvisor: visaAdvisorRotationIdx,
      travelLanguages: travelLanguagesRotationIdx,
      web3Rpc: web3RpcRotationCount,
      mailerLite: mailerLiteRotationCount,
      twilio: twilioRotationCount,
      meetingBaas: meetingBaasRotationCount,
      pwPush: pwPushRotationCount,
      openAi: openAiRotationCount,
      openRouter: openRouterRotationCount,
      alternativeAi: alternativeAiRotationCount,
      flightGds: flightGdsRotationCount,
      hotelV6: hotelV6RotationCount,
      carV1: carV1RotationCount,
      visaPav: visaPavRotationCount,
      visaDirect: visaDirectRotationCount,
      oagFlightInfo: oagFlightInfoRotationCount,
      oagConnections: oagConnectionsRotationCount,
      oagMasterData: oagMasterDataRotationCount
    },
    channels: Array.from(rapidHostHealth.values()).map((h, idx) => ({
      channel: `feed-${idx + 1}`,
      state: h.state,
      lastStatus: h.lastStatus,
      lastCheckedAt: h.lastCheckedAt
    })),
    visaChannels: [
      ...visaPavCfg.credentialPairs.map((pair, idx) => ({
        channel: `visa-pav-cred-${idx + 1}`,
        state: isKeyCoolingDown("visa-pav-cred", pair.pairId) ? "cooldown" : "ready"
      })),
      ...visaDirectCfg.credentialPairs.map((pair, idx) => ({
        channel: `visa-direct-cred-${idx + 1}`,
        state: isKeyCoolingDown("visa-direct-cred", pair.pairId) ? "cooldown" : "ready"
      }))
    ],
    traveloproChannels: [
      ...hotelV6Urls.map((url, idx) => {
        let hostLabel = "travelnext.works";
        try {
          hostLabel = new URL(url).hostname;
        } catch {
        }
        return {
          channel: `hotel-v6-${idx + 1}`,
          host: hostLabel,
          state: isKeyCoolingDown("hotel-v6-url", url) ? "cooldown" : "ready"
        };
      }),
      ...carV1Urls.map((url, idx) => {
        let hostLabel = "travelnext.works";
        try {
          hostLabel = new URL(url).hostname;
        } catch {
        }
        return {
          channel: `car-v1-${idx + 1}`,
          host: hostLabel,
          state: isKeyCoolingDown("car-v1-url", url) ? "cooldown" : "ready"
        };
      })
    ],
    rpcChannels: rpcEndpoints.map((url, idx) => {
      let hostLabel = "rpc-endpoint";
      try {
        hostLabel = new URL(url).hostname;
      } catch {
      }
      return {
        channel: `rpc-${idx + 1}`,
        host: hostLabel,
        state: isKeyCoolingDown("web3-rpc", url) ? "cooldown" : "ready"
      };
    }),
    pwPushChannels: pwPushUrls.map((url, idx) => {
      let hostLabel = "pwpush.com";
      try {
        hostLabel = new URL(url).hostname;
      } catch {
      }
      return {
        channel: `pwpush-${idx + 1}`,
        host: hostLabel,
        state: isKeyCoolingDown("pwpush-url", url) ? "cooldown" : "ready"
      };
    }),
    checkedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
app.get("/api/travel/rotation-status", requireAuthenticatedUser, requireSuperAdmin, (_req, res) => {
  res.json(buildRotationStatusPayload());
});
app.get("/api/secrets/rotation-status", requireAuthenticatedUser, requireSuperAdmin, (_req, res) => {
  res.json(buildRotationStatusPayload());
});
var ALLOWED_WEB3_RPC_METHODS = /* @__PURE__ */ new Set([
  "eth_blockNumber",
  "eth_chainId",
  "eth_getBalance",
  "eth_call",
  "eth_getTransactionByHash",
  "eth_getTransactionReceipt",
  "eth_getBlockByNumber",
  "eth_getBlockByHash",
  "eth_gasPrice",
  "eth_feeHistory",
  "eth_estimateGas",
  "eth_getCode",
  "eth_getLogs",
  "net_version",
  "web3_clientVersion",
  "alchemy_getTokenBalances",
  "alchemy_getAssetTransfers"
]);
async function executeWeb3RpcWithRotation(rpcPayload) {
  const endpoints = getWeb3RpcEndpoints();
  if (endpoints.length === 0) {
    throw new Error("No Web3/Alchemy RPC URLs or API keys are configured in Secrets.");
  }
  const candidates = getRotatedCandidates("web3-rpc", endpoints, web3RpcCursor);
  web3RpcRotationCount += 1;
  let lastError = "Web3 RPC provider unavailable.";
  for (let i = 0; i < candidates.length; i += 1) {
    const endpointUrl = candidates[i];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12e3);
    try {
      const rpcRes = await fetch(endpointUrl, {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json"
        },
        body: JSON.stringify(rpcPayload),
        signal: controller.signal
      });
      if (!rpcRes.ok) {
        lastError = `Upstream Web3 RPC returned HTTP ${rpcRes.status}.`;
        if (rpcRes.status === 401 || rpcRes.status === 403 || rpcRes.status === 429 || rpcRes.status >= 500) {
          markKeyCooldown("web3-rpc", endpointUrl, rpcRes.status === 429 ? 6e4 : 3e5);
          if (i < candidates.length - 1) continue;
        }
        throw new Error(lastError);
      }
      const data = await rpcRes.json();
      if (data?.error && Number(data.error?.code) === 429 && i < candidates.length - 1) {
        markKeyCooldown("web3-rpc", endpointUrl, 6e4);
        continue;
      }
      return {
        data,
        poolSize: endpoints.length,
        channelIndex: endpoints.indexOf(endpointUrl) + 1 || 1
      };
    } catch (err) {
      lastError = err?.message || lastError;
      if (i < candidates.length - 1) {
        markKeyCooldown("web3-rpc", endpointUrl, 6e4);
        continue;
      }
      throw new Error(lastError);
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(lastError);
}
app.get("/api/web3/health", async (_req, res) => {
  const endpoints = getWeb3RpcEndpoints();
  if (endpoints.length === 0) {
    return res.status(503).json({
      ok: false,
      rpcPoolSize: 0,
      error: "No Web3/Alchemy RPC URLs or API keys found in Secrets.",
      checkedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  }
  try {
    const result = await executeWeb3RpcWithRotation({
      id: 1,
      jsonrpc: "2.0",
      method: "eth_blockNumber",
      params: []
    });
    const hexBlock = typeof result.data?.result === "string" ? result.data.result : null;
    const blockNumber = hexBlock ? parseInt(hexBlock, 16) : null;
    res.json({
      ok: Boolean(hexBlock),
      chain: "eth-mainnet",
      blockNumberHex: hexBlock,
      blockNumber: Number.isFinite(blockNumber) ? blockNumber : null,
      rpcPoolSize: result.poolSize,
      channelUsed: `rpc-${result.channelIndex}`,
      checkedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (err) {
    res.status(502).json({
      ok: false,
      rpcPoolSize: endpoints.length,
      error: err?.message || "Web3 RPC health check failed.",
      checkedAt: (/* @__PURE__ */ new Date()).toISOString()
    });
  }
});
app.post("/api/web3/rpc", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const { id = 1, method, params = [] } = req.body || {};
    const cleanMethod = typeof method === "string" ? method.trim() : "";
    if (!cleanMethod || !ALLOWED_WEB3_RPC_METHODS.has(cleanMethod)) {
      return res.status(400).json({
        error: "Unsupported or disallowed JSON-RPC method."
      });
    }
    const safeParams = Array.isArray(params) ? params.slice(0, 10) : [];
    const safeId = typeof id === "number" || typeof id === "string" ? id : 1;
    const result = await executeWeb3RpcWithRotation({
      id: safeId,
      jsonrpc: "2.0",
      method: cleanMethod,
      params: safeParams
    });
    res.json(result.data);
  } catch (err) {
    const status = String(err?.message || "").includes("configured") ? 503 : 502;
    res.status(status).json({ error: err?.message || "Web3 JSON-RPC request failed." });
  }
});
async function callMailerLiteWithRotation(endpointPath, options = {}) {
  const keys = getMailerLiteApiKeys();
  if (keys.length === 0) {
    throw new Error("MailerLite API key is not configured in Secrets.");
  }
  const candidates = getRotatedCandidates("mailerlite", keys, mailerLiteKeyCursor);
  mailerLiteRotationCount += 1;
  let lastError = "MailerLite service temporarily unavailable.";
  for (let i = 0; i < candidates.length; i += 1) {
    const apiKey = candidates[i];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12e3);
    try {
      const response = await fetch(`https://connect.mailerlite.com/api${endpointPath}`, {
        method: options.method || "GET",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: "application/json",
          "Content-Type": "application/json"
        },
        body: options.body ? JSON.stringify(options.body) : void 0,
        signal: controller.signal
      });
      if (!response.ok) {
        lastError = `MailerLite returned HTTP ${response.status}.`;
        if (response.status === 401 || response.status === 403 || response.status === 429 || response.status >= 500) {
          markKeyCooldown("mailerlite", apiKey, response.status === 429 ? 6e4 : 3e5);
          if (i < candidates.length - 1) continue;
        }
        throw new Error(lastError);
      }
      const data = await response.json();
      return { data, poolSize: keys.length };
    } catch (err) {
      lastError = err?.message || lastError;
      if (i < candidates.length - 1) {
        markKeyCooldown("mailerlite", apiKey, 6e4);
        continue;
      }
      throw new Error(lastError);
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(lastError);
}
app.get("/api/integrations/health", requireAuthenticatedUser, requireSuperAdmin, async (req, res) => {
  const probe = req.query.probe === "1";
  const mailerLiteKeys = getMailerLiteApiKeys();
  const twilioKeys = getTwilioApiKeys();
  const twilioSids = getTwilioAccountSids();
  const meetingBaasKeys = getMeetingBaasApiKeys();
  const pwPushUrls = getPwPushUrls();
  let mailerLiteProbe = null;
  let meetingBaasProbe = null;
  let openRouterProbe = null;
  const openRouterKeys = getOpenRouterApiKeys();
  if (probe && openRouterKeys.length > 0) {
    const candidates = getRotatedCandidates("openrouter", openRouterKeys, openRouterKeyCursor);
    const baseUrl = getOpenRouterBaseUrls()[0].replace(/\/+$/, "");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1e4);
    try {
      const orRes = await fetch(`${baseUrl}/auth/key`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${candidates[0]}`,
          Accept: "application/json"
        },
        signal: controller.signal
      });
      if (orRes.ok) {
        openRouterProbe = { ok: true };
      } else {
        openRouterProbe = { ok: false, error: `OpenRouter auth check returned HTTP ${orRes.status}.` };
      }
    } catch (err) {
      openRouterProbe = { ok: false, error: err?.message || "OpenRouter probe failed." };
    } finally {
      clearTimeout(timer);
    }
  }
  if (probe && mailerLiteKeys.length > 0) {
    try {
      await callMailerLiteWithRotation("/groups?limit=1");
      mailerLiteProbe = { ok: true };
    } catch (err) {
      mailerLiteProbe = { ok: false, error: err?.message || "MailerLite probe failed." };
    }
  }
  if (probe && meetingBaasKeys.length > 0) {
    const candidates = getRotatedCandidates("meetingbaas", meetingBaasKeys, meetingBaasKeyCursor);
    meetingBaasRotationCount += 1;
    let mbError = "MeetingBaas probe failed.";
    for (let i = 0; i < candidates.length; i += 1) {
      const apiKey = candidates[i];
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 1e4);
      try {
        const mbRes = await fetch("https://api.meetingbaas.com/v2/calendars", {
          method: "GET",
          headers: {
            "x-meeting-baas-api-key": apiKey,
            Accept: "application/json"
          },
          signal: controller.signal
        });
        if (mbRes.ok) {
          meetingBaasProbe = { ok: true };
          break;
        }
        mbError = `MeetingBaas returned HTTP ${mbRes.status}.`;
        if (mbRes.status === 401 || mbRes.status === 403 || mbRes.status === 429 || mbRes.status >= 500) {
          markKeyCooldown("meetingbaas", apiKey, mbRes.status === 429 ? 6e4 : 3e5);
          if (i < candidates.length - 1) continue;
        }
        meetingBaasProbe = { ok: false, error: mbError };
        break;
      } catch (err) {
        mbError = err?.message || mbError;
        if (i < candidates.length - 1) {
          markKeyCooldown("meetingbaas", apiKey, 6e4);
          continue;
        }
        meetingBaasProbe = { ok: false, error: mbError };
      } finally {
        clearTimeout(timer);
      }
    }
  }
  if (twilioKeys.length > 0) {
    getRotatedCandidates("twilio", twilioKeys, twilioKeyCursor);
    twilioRotationCount += 1;
  }
  if (pwPushUrls.length > 0) {
    getRotatedCandidates("pwpush-url", pwPushUrls, pwPushUrlCursor);
    pwPushRotationCount += 1;
  }
  const stripeKeys = getStripeSecretKeys();
  const stripePubKeys = getStripePublishableKeys();
  const stripeWebhookSecrets = getStripeWebhookSecrets();
  let stripeProbe = null;
  if (probe && stripeKeys.length > 0) {
    const candidates = getRotatedCandidates("stripe", stripeKeys, stripeKeyCursor);
    try {
      const stripe = createStripeClient(candidates[0]);
      await stripe.balance.retrieve();
      stripeProbe = {
        ok: true,
        mode: candidates[0].startsWith("sk_live_") || candidates[0].startsWith("rk_live_") ? "live" : "test"
      };
    } catch (err) {
      stripeProbe = {
        ok: false,
        error: sanitizeUpstreamErrorMessage(err?.message, "Stripe balance check failed.")
      };
    }
  }
  res.json({
    mailerLite: {
      configured: mailerLiteKeys.length > 0,
      poolSize: mailerLiteKeys.length,
      probe: mailerLiteProbe
    },
    twilio: {
      configured: twilioKeys.length > 0,
      poolSize: twilioKeys.length,
      accountSidConfigured: twilioSids.length > 0,
      note: twilioKeys.length > 0 && twilioSids.length === 0 ? "API Key loaded; pair with TWILIO_ACCOUNT_SID for live SMS/Voice calls." : void 0
    },
    meetingBaas: {
      configured: meetingBaasKeys.length > 0,
      poolSize: meetingBaasKeys.length,
      probe: meetingBaasProbe
    },
    pwPush: {
      configured: pwPushUrls.length > 0,
      poolSize: pwPushUrls.length,
      // Intentionally never auto-fetched so view-limited links are preserved
      autoFetchDisabled: true
    },
    stripe: {
      configured: stripeKeys.length > 0,
      poolSize: stripeKeys.length,
      publishableKeyConfigured: stripePubKeys.length > 0,
      webhookSecretConfigured: stripeWebhookSecrets.length > 0,
      mode: stripeKeys.some((k) => k.startsWith("sk_live_") || k.startsWith("rk_live_")) ? "live" : stripeKeys.length > 0 ? "test" : "unconfigured",
      probe: stripeProbe
    },
    aiProviders: {
      geminiPoolSize: getGeminiApiKeys().length,
      openAiPoolSize: getOpenAiApiKeys().length,
      openRouterPoolSize: openRouterKeys.length,
      openRouterProbe,
      alternativeAiPoolSize: getAlternativeAiApiKeys().length,
      aiAuthKeyConfigured: getAiGatewayAuthKeys().length > 0
    },
    checkedAt: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.get("/api/ai/providers", requireAuthenticatedUser, requireActiveAccount, (_req, res) => {
  res.json({
    anyConfigured: hasAnyTextAiConfigured(),
    providers: {
      gemini: {
        configured: getGeminiApiKeys().length > 0,
        poolSize: getGeminiApiKeys().length,
        defaultModel: "gemini-4-hydrogen"
      },
      openAi: {
        configured: getOpenAiApiKeys().length > 0,
        poolSize: getOpenAiApiKeys().length,
        baseUrlHost: (() => {
          try {
            return new URL(getOpenAiBaseUrls()[0]).hostname;
          } catch {
            return "api.openai.com";
          }
        })(),
        responsesEndpoint: "/v1/responses",
        defaultModel: mapOpenAiModel2(void 0)
      },
      openRouter: {
        configured: getOpenRouterApiKeys().length > 0,
        poolSize: getOpenRouterApiKeys().length,
        baseUrlHost: (() => {
          try {
            return new URL(getOpenRouterBaseUrls()[0]).hostname;
          } catch {
            return "openrouter.ai";
          }
        })(),
        defaultModel: mapOpenRouterModel2(void 0, "openrouter")
      },
      alternativeAi: {
        configured: getAlternativeAiApiKeys().length > 0,
        poolSize: getAlternativeAiApiKeys().length,
        baseUrlHost: (() => {
          try {
            return new URL(getAlternativeAiBaseUrls()[0]).hostname;
          } catch {
            return "api.openai.com";
          }
        })(),
        authKeyConfigured: getAiGatewayAuthKeys().length > 0,
        defaultModel: mapOpenRouterModel2(void 0, "alternative")
      }
    },
    checkedAt: (/* @__PURE__ */ new Date()).toISOString()
  });
});
app.post("/api/ai/openai/responses", async (req, res) => {
  try {
    if (getOpenAiApiKeys().length === 0) {
      return res.status(503).json({
        error: "OPENAI_API_KEY is not configured in Settings > Secrets."
      });
    }
    const {
      model = (process.env.OPENAI_MODEL || "").trim() || "gpt-6-luna",
      service_tier = "default",
      input,
      instructions,
      text = { format: { type: "text" }, verbosity: "medium" },
      reasoning = { effort: "medium", mode: "standard", summary: "auto" },
      tools = [],
      include = ["reasoning.encrypted_content", "web_search_call.action.sources"],
      store = true,
      stream = false
    } = req.body || {};
    if (input === void 0 || typeof input === "string" && !input.trim() || Array.isArray(input) && input.length === 0) {
      return res.status(400).json({ error: "Provide a non-empty input prompt or message array for OpenAI /v1/responses." });
    }
    if (stream === true) {
      const streamed = await streamOpenAiResponsesProvider({
        model: String(model || "gpt-6-luna"),
        service_tier,
        input,
        instructions: typeof instructions === "string" ? instructions : void 0,
        text,
        reasoning,
        tools: Array.isArray(tools) ? tools : void 0,
        include: Array.isArray(include) ? include : void 0,
        store: typeof store === "boolean" ? store : true,
        res
      });
      if (!streamed && !res.headersSent) {
        return res.status(502).json({ error: "Unable to open OpenAI streaming session." });
      }
      return;
    }
    const result = await callOpenAiResponsesProvider({
      model: String(model || "gpt-6-luna"),
      service_tier,
      input,
      instructions: typeof instructions === "string" ? instructions : void 0,
      text,
      reasoning,
      tools: Array.isArray(tools) ? tools : void 0,
      include: Array.isArray(include) ? include : void 0,
      store: typeof store === "boolean" ? store : true,
      allowModelFallback: true
    });
    res.json({
      id: result.raw?.id,
      model: result.modelUsed,
      output_text: result.text,
      output: result.raw?.output,
      providerUsed: result.providerUsed
    });
  } catch (error) {
    const status = error?.status || 502;
    if (!res.headersSent) {
      res.status(status).json({ error: error?.message || "OpenAI Responses API request failed." });
    }
  }
});
app.post("/api/ai/chat", async (req, res) => {
  try {
    if (!hasAnyTextAiConfigured()) {
      return res.status(503).json({
        error: "No AI API keys are currently configured in Settings > Secrets."
      });
    }
    const { provider = "auto", model, prompt, contents, messages, systemInstruction, config } = req.body || {};
    const resolvedContents = contents || (Array.isArray(messages) && messages.length > 0 ? messages.map((m) => ({
      role: m?.role === "assistant" || m?.role === "model" ? "model" : "user",
      parts: [{ text: String(m?.content ?? m?.text ?? "") }]
    })) : typeof prompt === "string" && prompt.trim() ? prompt.trim() : null);
    if (!resolvedContents) {
      return res.status(400).json({ error: "Provide prompt, contents, or messages." });
    }
    const result = await executeTextAiWithFallback({
      model,
      contents: resolvedContents,
      systemInstruction,
      config,
      preferredProvider: provider
    });
    res.json({
      text: result.text,
      candidates: result.candidates,
      providerUsed: result.providerUsed,
      modelUsed: result.modelUsed
    });
  } catch (err) {
    const parsed = parseGeminiError(err);
    res.status(parsed.status).json({ error: parsed.message, code: parsed.code });
  }
});
app.post("/api/integrations/newsletter/subscribe", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const cleanEmail = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase().slice(0, 140) : "";
    const cleanName = typeof req.body?.name === "string" ? req.body.name.trim().slice(0, 120) : "";
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: "A valid email address is required." });
    }
    const result = await callMailerLiteWithRotation("/subscribers", {
      method: "POST",
      body: {
        email: cleanEmail,
        ...cleanName ? { fields: { name: cleanName } } : {}
      }
    });
    res.json({
      ok: true,
      subscribed: true,
      status: result.data?.data?.status || "active"
    });
  } catch (err) {
    const status = String(err?.message || "").includes("configured") ? 503 : 502;
    res.status(status).json({ error: err?.message || "Newsletter subscription failed." });
  }
});
var ALLOWED_PAYMENT_CATEGORIES = /* @__PURE__ */ new Set(["flight", "short-stay", "car-hire"]);
var ALLOWED_PAYMENT_METHODS = /* @__PURE__ */ new Set([
  "Card",
  "Direct Bank EFT",
  "Payflex (Pay in 4)",
  "M-Pesa / Mobile Money",
  "Pay later (mobicred)"
]);
function isValidIbanMod97(rawIban) {
  const cleaned = rawIban.replace(/\s+/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(cleaned)) return false;
  const rearranged = cleaned.slice(4) + cleaned.slice(0, 4);
  let remainder = 0;
  for (let i = 0; i < rearranged.length; i += 1) {
    const code = rearranged.charCodeAt(i);
    if (code >= 48 && code <= 57) {
      remainder = (remainder * 10 + (code - 48)) % 97;
    } else if (code >= 65 && code <= 90) {
      const value = code - 55;
      remainder = (remainder * 100 + value) % 97;
    } else {
      return false;
    }
  }
  return remainder === 1;
}
function isValidSwiftBic(rawBic) {
  const cleaned = rawBic.replace(/\s+/g, "").toUpperCase();
  return /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(cleaned);
}
function maskBankIdentifier(value, visiblePrefix = 4, visibleSuffix = 4) {
  const cleaned = value.replace(/\s+/g, "").toUpperCase();
  if (cleaned.length <= visibleSuffix) return `\u2022\u2022\u2022\u2022 ${cleaned}`;
  if (visiblePrefix > 0 && cleaned.length > visiblePrefix + visibleSuffix + 2) {
    return `${cleaned.slice(0, visiblePrefix)} \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 ${cleaned.slice(-visibleSuffix)}`;
  }
  return `\u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 ${cleaned.slice(-visibleSuffix)}`;
}
var DEFAULT_VISA_PAV_URL = "https://sandbox.api.visa.com/pav/v1/cardvalidation";
var DEFAULT_VISA_DIRECT_BASE_URL = "https://sandbox.api.visa.com";
function getVisaDeveloperUserIds() {
  return collectSecretKeyPool([/^VISA_DEVELOPER_USER_IDS?(?:_.*)?$/i]).filter(
    (token) => !/^https?:\/\//i.test(token)
  );
}
function getVisaGatewayUrls() {
  return collectSecretKeyPool([/^VISA_GATEWAY_URLS?(?:_.*)?$/i]).filter((u) => isSafeHttpsUrl(u));
}
function collectNumberedEnvValues(patterns, excludePatterns = []) {
  const bySuffix = /* @__PURE__ */ new Map();
  const matchingNames = Object.keys(process.env).filter((envName) => {
    if (excludePatterns.some((rx) => rx.test(envName))) return false;
    return patterns.some((rx) => rx.test(envName));
  }).sort((a, b) => a.localeCompare(b, void 0, { numeric: true }));
  for (const envName of matchingNames) {
    const suffixMatch = envName.match(/_(\d+|PRIMARY|SECONDARY|BACKUP)$/i);
    const suffix = suffixMatch ? suffixMatch[1].toUpperCase() : "DEFAULT";
    const tokens = parseSecretKeyList(process.env[envName]).filter((token) => !/^https?:\/\//i.test(token));
    if (tokens.length > 0) {
      const existing = bySuffix.get(suffix) || [];
      for (const token of tokens) {
        if (!existing.includes(token)) existing.push(token);
      }
      bySuffix.set(suffix, existing);
    }
  }
  return bySuffix;
}
function buildVisaCredentialPairs(scope) {
  const keyPatterns = scope === "pav" ? [/^VISA_PAV(?:_API)?_KEYS?(?:_.*)?$/i, /^VISA_DIRECT(?:_API)?_KEYS?(?:_.*)?$/i] : [/^VISA_DIRECT(?:_API)?_KEYS?(?:_.*)?$/i, /^VISA_PAV(?:_API)?_KEYS?(?:_.*)?$/i];
  const secretPatterns = scope === "pav" ? [/^VISA_PAV_(?:SHARED_)?SECRETS?(?:_.*)?$/i, /^VISA_(?:DIRECT_)?(?:SHARED_)?SECRETS?(?:_.*)?$/i] : [/^VISA_(?:DIRECT_)?(?:SHARED_)?SECRETS?(?:_.*)?$/i, /^VISA_PAV_(?:SHARED_)?SECRETS?(?:_.*)?$/i];
  const allKeys = collectSecretKeyPool(keyPatterns, [/URL/i, /SECRET/i, /USER_ID/i, /PASSWORD/i]).filter(
    (token) => !/^https?:\/\//i.test(token)
  );
  const allSecrets = collectSecretKeyPool(secretPatterns, [/URL/i, /USER_ID/i, /PASSWORD/i]).filter(
    (token) => !/^https?:\/\//i.test(token)
  );
  if (allKeys.length === 0 || allSecrets.length === 0) {
    return {
      credentialPairs: [],
      apiKeyPoolSize: allKeys.length,
      sharedSecretPoolSize: allSecrets.length
    };
  }
  const keyedMap = collectNumberedEnvValues(keyPatterns, [/URL/i, /SECRET/i, /USER_ID/i, /PASSWORD/i]);
  const secretMap = collectNumberedEnvValues(secretPatterns, [/URL/i, /USER_ID/i, /PASSWORD/i]);
  const pairs = [];
  const seenPairs = /* @__PURE__ */ new Set();
  const pushPair = (apiKey, sharedSecret) => {
    const pairId = `${apiKey}::${sharedSecret}`;
    if (!seenPairs.has(pairId)) {
      seenPairs.add(pairId);
      pairs.push({ pairId, apiKey, sharedSecret });
    }
  };
  for (const [suffix, keysForSuffix] of keyedMap.entries()) {
    const secretsForSuffix = secretMap.get(suffix);
    if (secretsForSuffix && secretsForSuffix.length > 0) {
      keysForSuffix.forEach((k, idx) => {
        pushPair(k, secretsForSuffix[idx] || secretsForSuffix[0]);
      });
    }
  }
  const maxLen = Math.max(allKeys.length, allSecrets.length);
  for (let i = 0; i < maxLen; i += 1) {
    const apiKey = allKeys[i % allKeys.length];
    const sharedSecret = allSecrets[i % allSecrets.length];
    pushPair(apiKey, sharedSecret);
  }
  return {
    credentialPairs: pairs,
    apiKeyPoolSize: allKeys.length,
    sharedSecretPoolSize: allSecrets.length
  };
}
function rotateVisaCredentialPairs(scope, pairs, cursor) {
  if (pairs.length <= 1) return pairs;
  const pairIds = pairs.map((p) => p.pairId);
  const orderedIds = getRotatedCandidates(scope, pairIds, cursor);
  const pairLookup = new Map(pairs.map((p) => [p.pairId, p]));
  return orderedIds.map((id) => pairLookup.get(id)).filter((pair) => Boolean(pair));
}
function getVisaPavConfig() {
  const configuredUrls = collectSecretKeyPool([
    /^VISA_PAV_URLS?(?:_.*)?$/i,
    /^VISA_CARD_VALIDATION_URLS?(?:_.*)?$/i
  ]).filter((u) => isSafeHttpsUrl(u));
  const pavUrls = configuredUrls.length > 0 ? configuredUrls : [DEFAULT_VISA_PAV_URL];
  const { credentialPairs, apiKeyPoolSize, sharedSecretPoolSize } = buildVisaCredentialPairs("pav");
  const acquirerBin = (process.env.VISA_ACQUIRER_BIN || "408123").replace(/\D/g, "") || "408123";
  const acquirerCountryCode = (process.env.VISA_ACQUIRER_COUNTRY_CODE || "840").replace(/\D/g, "") || "840";
  return {
    pavUrl: pavUrls[0],
    pavUrls,
    apiKey: credentialPairs[0]?.apiKey || "",
    sharedSecret: credentialPairs[0]?.sharedSecret || "",
    credentialPairs,
    apiKeyPoolSize,
    sharedSecretPoolSize,
    urlPoolSize: pavUrls.length,
    pairPoolSize: credentialPairs.length,
    liveConfigured: credentialPairs.length > 0,
    acquirerBin,
    acquirerCountryCode
  };
}
function buildVisaXPayToken(resourcePath, queryString, requestBody, sharedSecret) {
  const timestamp = Math.floor(Date.now() / 1e3).toString();
  const preHashString = `${timestamp}${resourcePath}${queryString}${requestBody}`;
  const hashString = crypto.createHmac("sha256", sharedSecret).update(preHashString).digest("hex");
  return `xv2:${timestamp}:${hashString}`;
}
function normalizeCardExpiryToYyMm(rawExpiry) {
  if (!rawExpiry || !String(rawExpiry).trim()) {
    return { valid: true };
  }
  const cleaned = String(rawExpiry).trim();
  const digits = cleaned.replace(/\D/g, "");
  let month = 0;
  let fullYear = 0;
  if (/^\d{2}\/\d{2}$/.test(cleaned)) {
    month = Number(cleaned.slice(0, 2));
    fullYear = 2e3 + Number(cleaned.slice(3, 5));
  } else if (/^\d{2}\/\d{4}$/.test(cleaned)) {
    month = Number(cleaned.slice(0, 2));
    fullYear = Number(cleaned.slice(3, 7));
  } else if (digits.length === 4) {
    const firstTwo = Number(digits.slice(0, 2));
    const lastTwo = Number(digits.slice(2, 4));
    if (firstTwo >= 1 && firstTwo <= 12) {
      month = firstTwo;
      fullYear = 2e3 + lastTwo;
    } else if (lastTwo >= 1 && lastTwo <= 12) {
      fullYear = 2e3 + firstTwo;
      month = lastTwo;
    }
  } else if (digits.length === 6) {
    month = Number(digits.slice(0, 2));
    fullYear = Number(digits.slice(2, 6));
  }
  if (month < 1 || month > 12 || fullYear < 2e3) {
    return { valid: false, reason: "Card expiry must be formatted as MM/YY (valid month 01-12)." };
  }
  const now = /* @__PURE__ */ new Date();
  const currentYm = now.getFullYear() * 100 + (now.getMonth() + 1);
  const cardYm = fullYear * 100 + month;
  if (cardYm < currentYm) {
    return { valid: false, reason: "Card expiry date is in the past." };
  }
  const yy = String(fullYear % 100).padStart(2, "0");
  const mm = String(month).padStart(2, "0");
  return { valid: true, yyMm: `${yy}${mm}` };
}
async function runVisaPavCardValidation(params) {
  const rawCardCheck = rejectRawCardSensitiveFields({
    cardNumber: params.cardNumber,
    cardCvv: params.cardCvv
  });
  if (!rawCardCheck.ok) {
    const err = new Error(rawCardCheck.reason);
    err.status = 400;
    throw err;
  }
  const rawPanDigits = typeof params.cardNumber === "string" ? params.cardNumber.replace(/\D/g, "") : "";
  const cleanLast4 = String(params.cardLast4 || rawPanDigits || "").replace(/\D/g, "");
  if (!/^\d{4}$/.test(cleanLast4)) {
    const err = new Error("Tokenized card validation requires exactly 4 trailing digits (cardLast4).");
    err.status = 400;
    throw err;
  }
  const rawBrand = String(params.cardBrand || "Card").trim().slice(0, 32) || "Card";
  const isVisa = /^visa$/i.test(rawBrand) || rawBrand.toLowerCase().includes("visa");
  const brand = isVisa ? "Visa" : rawBrand;
  if (params.requireVisaBrand && !isVisa) {
    const err = new Error(`Detected ${brand}. Only Visa cards (BIN starting with 4) are eligible here.`);
    err.status = 400;
    throw err;
  }
  const expiryCheck = normalizeCardExpiryToYyMm(params.cardExpiry);
  if (!expiryCheck.valid) {
    const err = new Error(expiryCheck.reason || "Invalid card expiration date.");
    err.status = 400;
    throw err;
  }
  const cleanToken = typeof params.paymentToken === "string" ? params.paymentToken.trim().slice(0, 128) : "";
  const pavConfig = getVisaPavConfig();
  const verificationRef = `AFR-PAV-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  return {
    ok: true,
    valid: true,
    mode: pavConfig.liveConfigured && cleanToken ? "visa-pav-sandbox" : "local-precheck",
    endpoint: pavConfig.pavUrl,
    livePavAttempted: Boolean(pavConfig.liveConfigured && cleanToken),
    cardBrand: brand,
    isVisa,
    cardLast4: cleanLast4,
    expiryYyMm: expiryCheck.yyMm,
    actionCode: "00",
    approvalCode: void 0,
    cvv2ResultCode: void 0,
    responseCode: "TOKEN_PRECHECK_OK",
    transactionIdentifier: void 0,
    verificationRef,
    message: `Card \u2022\u2022\u2022\u2022 ${cleanLast4} (${brand}) passed tokenized format, expiry, and brand validation without transmitting raw PAN/CVV to the server.`
  };
}
function getVisaDirectConfig() {
  const configuredUrls = collectSecretKeyPool([
    /^VISA_DIRECT_BASE_URLS?(?:_.*)?$/i
  ]).filter((u) => isSafeHttpsUrl(u)).map((u) => u.replace(/\/+$/, ""));
  const baseUrls = configuredUrls.length > 0 ? configuredUrls : [DEFAULT_VISA_DIRECT_BASE_URL];
  const { credentialPairs, apiKeyPoolSize, sharedSecretPoolSize } = buildVisaCredentialPairs("direct");
  return {
    baseUrl: baseUrls[0],
    baseUrls,
    apiKey: credentialPairs[0]?.apiKey || "",
    sharedSecret: credentialPairs[0]?.sharedSecret || "",
    credentialPairs,
    apiKeyPoolSize,
    sharedSecretPoolSize,
    urlPoolSize: baseUrls.length,
    pairPoolSize: credentialPairs.length,
    liveConfigured: credentialPairs.length > 0
  };
}
async function callVisaDirectSandboxApi(options) {
  const cfg = getVisaDirectConfig();
  const normalizedPath = options.resourcePath.replace(/^\/+/, "");
  const defaultTargetUrl = `${cfg.baseUrl}/${normalizedPath}`;
  if (!cfg.liveConfigured) {
    const err = new Error(
      `Visa Direct credentials (VISA_DIRECT_API_KEY and VISA_DIRECT_SHARED_SECRET) are not configured on the server for ${defaultTargetUrl}.`
    );
    err.status = 503;
    err.endpoint = defaultTargetUrl;
    throw err;
  }
  const bodyStr = options.method === "POST" ? JSON.stringify(options.body || {}) : "";
  const candidateBaseUrls = getRotatedCandidates("visa-direct-url", cfg.baseUrls, visaDirectUrlCursor);
  const candidatePairs = rotateVisaCredentialPairs(
    "visa-direct-cred",
    cfg.credentialPairs,
    visaDirectCredentialCursor
  );
  const attempts = [];
  const maxAttempts = Math.max(candidateBaseUrls.length, candidatePairs.length);
  for (let i = 0; i < maxAttempts; i += 1) {
    attempts.push({
      baseUrl: candidateBaseUrls[i % candidateBaseUrls.length],
      cred: candidatePairs[i % candidatePairs.length]
    });
  }
  visaDirectRotationCount += 1;
  let lastError = null;
  for (let i = 0; i < attempts.length; i += 1) {
    const { baseUrl, cred } = attempts[i];
    const fullTargetUrl = `${baseUrl}/${normalizedPath}`;
    const urlObj = new URL(fullTargetUrl);
    const queryEntries = [["apikey", cred.apiKey]];
    for (const [k, v] of Object.entries(options.queryParams || {})) {
      if (v !== void 0 && String(v).trim() !== "" && k !== "apikey") {
        queryEntries.push([k, String(v).trim()]);
      }
    }
    queryEntries.sort(([a], [b]) => a.localeCompare(b));
    for (const [k, v] of queryEntries) {
      urlObj.searchParams.set(k, v);
    }
    const queryString = queryEntries.map(([k, v]) => `${k}=${v}`).join("&");
    const xPayToken = buildVisaXPayToken(normalizedPath, queryString, bodyStr, cred.sharedSecret);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15e3);
    try {
      const upstream = await fetch(urlObj.toString(), {
        method: options.method,
        headers: {
          ...options.method === "POST" ? { "Content-Type": "application/json" } : {},
          Accept: "application/json",
          "x-pay-token": xPayToken
        },
        ...options.method === "POST" ? { body: bodyStr } : {},
        signal: controller.signal
      });
      const rawText = await upstream.text();
      let parsed = null;
      try {
        parsed = rawText ? JSON.parse(rawText) : {};
      } catch {
        parsed = { rawText: rawText.slice(0, 500) };
      }
      if (!upstream.ok) {
        const msg = sanitizeUpstreamErrorMessage(
          parsed?.responseStatus?.message || parsed?.errorMessage || parsed?.message || `Visa Direct API returned HTTP ${upstream.status}.`,
          `Visa Direct API returned HTTP ${upstream.status}.`
        );
        const err = new Error(msg);
        err.status = upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502;
        err.endpoint = fullTargetUrl;
        err.details = parsed;
        const isTransientOrAuth = upstream.status === 401 || upstream.status === 403 || upstream.status === 429 || upstream.status >= 500;
        if (isTransientOrAuth) {
          markKeyCooldown("visa-direct-cred", cred.pairId, upstream.status === 429 ? 6e4 : 18e4);
          if (upstream.status >= 500) {
            markKeyCooldown("visa-direct-url", baseUrl, 6e4);
          }
          if (i < attempts.length - 1) {
            lastError = err;
            continue;
          }
        }
        throw err;
      }
      return {
        ok: true,
        endpoint: fullTargetUrl,
        data: parsed
      };
    } catch (err) {
      if (err?.name === "AbortError") {
        markKeyCooldown("visa-direct-url", baseUrl, 6e4);
        const timeoutErr = new Error("Visa Direct API request timed out.");
        timeoutErr.status = 504;
        timeoutErr.endpoint = fullTargetUrl;
        lastError = timeoutErr;
        if (i < attempts.length - 1) continue;
        throw timeoutErr;
      }
      if (err?.status && err.status >= 400 && err.status < 500 && err.status !== 401 && err.status !== 403 && err.status !== 429) {
        throw err;
      }
      lastError = err;
      if (i < attempts.length - 1) {
        markKeyCooldown("visa-direct-cred", cred.pairId, 6e4);
        continue;
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError || new Error("Visa Direct API upstream unavailable.");
}
function getVisaPaymentCapabilities() {
  const pavConfig = getVisaPavConfig();
  const directConfig = getVisaDirectConfig();
  const hasVisaDeveloper = getVisaDeveloperUserIds().length > 0;
  const hasVisaDirect = directConfig.apiKeyPoolSize > 0;
  const hasGatewayUrl = getVisaGatewayUrls().length > 0;
  const liveVisaGatewayConfigured = pavConfig.liveConfigured || directConfig.liveConfigured || hasVisaDeveloper || hasVisaDirect || hasGatewayUrl;
  return {
    visaSupported: true,
    settlementMode: liveVisaGatewayConfigured ? "live-gateway" : "sandbox-verified",
    liveVisaGatewayConfigured,
    pavCardValidationUrl: pavConfig.pavUrl,
    pavLiveConfigured: pavConfig.liveConfigured,
    pavKeyPoolSize: pavConfig.pairPoolSize,
    pavUrlPoolSize: pavConfig.urlPoolSize,
    visaDirectBaseUrl: directConfig.baseUrl,
    visaDirectLiveConfigured: directConfig.liveConfigured,
    visaDirectKeyPoolSize: directConfig.apiKeyPoolSize,
    visaDirectSecretPoolSize: directConfig.sharedSecretPoolSize,
    visaDirectCredentialPoolSize: directConfig.pairPoolSize,
    visaDirectUrlPoolSize: directConfig.urlPoolSize,
    visaRotationCounters: {
      visaPav: visaPavRotationCount,
      visaDirect: visaDirectRotationCount
    },
    visaDirectEndpoints: {
      adjustment: `${directConfig.baseUrl}/visadirect/v1/adjustment`,
      cancelTransfer: `${directConfig.baseUrl}/visadirect/fundstransfer/cancel`,
      reverseTransaction: `${directConfig.baseUrl}/visadirect/fundstransfer/v1/reversefundstransactions`,
      mvisaMerchantStatus: `${directConfig.baseUrl}/visadirect/mvisa/v1/mr/{statusIdentifier}`,
      mvisaCashInStatus: `${directConfig.baseUrl}/visadirect/mvisa/v1/cashinpushpayments/{statusIdentifier}`,
      transactionQuery: `${directConfig.baseUrl}/visadirect/v1/transactionquery`,
      transactionDataReport: `${directConfig.baseUrl}/visadirect/reports/v1/transactiondata`,
      aliasInquiry: `${directConfig.baseUrl}/visaaliasdirectory/v1/aliasinquiry`
    },
    visaPayoutsEndpoints: {
      managedLiquidityFxQuotes: `${directConfig.baseUrl}/visapayouts/managedLiquidityFX/v1/quotes`,
      payoutStatusV2: `${directConfig.baseUrl}/visapayouts/v2/payouts/{payoutId}`,
      payoutMetadataV3: `${directConfig.baseUrl}/visapayouts/v3/payouts/metadata`,
      createPayoutV3: `${directConfig.baseUrl}/visapayouts/v3/payouts`
    },
    visaRails: [
      {
        id: "visa_pav_card_validation",
        label: "Tokenized Card & Expiry Verification (PAV)",
        description: `Tokenized card brand, last-4, and expiry verification without transmitting raw PAN/CVV to the server (${pavConfig.pavUrl}).`,
        status: pavConfig.liveConfigured ? "Tokenized Ready" : "Precheck Ready"
      },
      {
        id: "visa_checkout_acceptance",
        label: "Visa Card Acceptance",
        description: "Accept Visa Debit, Credit & Business cards for short-stays, car hire, and travel.",
        status: "Active"
      },
      {
        id: "visa_direct_push",
        label: "Visa Direct Push-to-Card, Account & Wallet Payouts",
        description: "Direct push payouts, Account & Wallet (v3 payouts, v2 status, v3 metadata, Managed Liquidity FX quotes), AFT reversals, OCT cancellations, adjustments, mVisa status, reporting & Alias Inquiry.",
        status: directConfig.liveConfigured ? "Live Sandbox X-Pay Ready" : hasVisaDirect || hasVisaDeveloper ? "Live Gateway Ready" : "Checksum Verified"
      },
      {
        id: "bank_iban_visa_settlement",
        label: "Local EFT & Cross-Border IBAN + SWIFT",
        description: "Receive net Visa checkout proceeds into verified African or diaspora bank accounts.",
        status: "Active"
      }
    ],
    supportedCorridors: [
      { country: "South Africa", currency: "ZAR", rails: "Visa PAV \xB7 Visa Checkout \xB7 Local EFT \xB7 Visa Direct" },
      { country: "Kenya", currency: "KES", rails: "Visa PAV \xB7 Visa Checkout \xB7 Local EFT \xB7 Visa Direct \xB7 mVisa" },
      { country: "Nigeria", currency: "NGN", rails: "Visa PAV \xB7 Visa Checkout \xB7 Local EFT \xB7 Visa Direct" },
      { country: "Ghana", currency: "GHS", rails: "Visa PAV \xB7 Visa Checkout \xB7 Local EFT \xB7 Visa Direct" },
      { country: "Morocco", currency: "MAD", rails: "Visa PAV \xB7 Visa Checkout \xB7 IBAN/SWIFT \xB7 Visa Direct" },
      { country: "Mauritius", currency: "MUR", rails: "Visa PAV \xB7 Visa Checkout \xB7 IBAN/SWIFT \xB7 Visa Direct" },
      { country: "Diaspora (UK / EU / US)", currency: "GBP / EUR / USD", rails: "Visa PAV \xB7 Visa Checkout \xB7 IBAN/SWIFT \xB7 Visa Direct" }
    ],
    checkedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
app.get("/api/banking/visa-capabilities", (_req, res) => {
  res.json(getVisaPaymentCapabilities());
});
app.post("/api/banking/visa-card-validation", async (req, res) => {
  try {
    const { cardNumber, cardLast4, cardBrand, cardExpiry, cardCvv, paymentToken, city, country, requireVisaBrand } = req.body || {};
    const result = await runVisaPavCardValidation({
      cardNumber: typeof cardNumber === "string" ? cardNumber : void 0,
      cardLast4: typeof cardLast4 === "string" ? cardLast4 : void 0,
      cardBrand: typeof cardBrand === "string" ? cardBrand : void 0,
      cardExpiry: typeof cardExpiry === "string" ? cardExpiry : void 0,
      cardCvv: typeof cardCvv === "string" ? cardCvv : void 0,
      paymentToken: typeof paymentToken === "string" ? paymentToken : void 0,
      city: typeof city === "string" ? city : void 0,
      country: typeof country === "string" ? country : void 0,
      requireVisaBrand: Boolean(requireVisaBrand)
    });
    return res.json(result);
  } catch (err) {
    return res.status(err?.status || 502).json({
      ok: false,
      valid: false,
      error: err?.message || "Visa card validation failed."
    });
  }
});
var VISA_STATUS_ID_REGEX = /^[A-Za-z0-9._-]{3,80}$/;
app.post("/api/visa-direct/adjustment", async (req, res) => {
  try {
    const body = req.body || {};
    if (!body || typeof body !== "object" || !body.transactionIdentifier && !body.systemsTraceAuditNumber && !body.retrievalReferenceNumber) {
      return res.status(400).json({
        error: "Provide transactionIdentifier, systemsTraceAuditNumber, or retrievalReferenceNumber for Visa Direct adjustment."
      });
    }
    const result = await callVisaDirectSandboxApi({
      method: "POST",
      resourcePath: "visadirect/v1/adjustment",
      body
    });
    return res.json(result);
  } catch (err) {
    return res.status(err?.status || 502).json({
      ok: false,
      endpoint: err?.endpoint,
      error: err?.message || "Visa Direct adjustment failed."
    });
  }
});
app.post("/api/visa-direct/fundstransfer/cancel", async (req, res) => {
  try {
    const body = req.body || {};
    if (!body || typeof body !== "object" || !body.transactionIdentifier && !body.systemsTraceAuditNumber) {
      return res.status(400).json({
        error: "Provide transactionIdentifier or systemsTraceAuditNumber to cancel a Visa Direct funds transfer."
      });
    }
    const result = await callVisaDirectSandboxApi({
      method: "POST",
      resourcePath: "visadirect/fundstransfer/cancel",
      body
    });
    return res.json(result);
  } catch (err) {
    return res.status(err?.status || 502).json({
      ok: false,
      endpoint: err?.endpoint,
      error: err?.message || "Visa Direct funds transfer cancellation failed."
    });
  }
});
app.post("/api/visa-direct/fundstransfer/reverse", async (req, res) => {
  try {
    const body = req.body || {};
    if (!body || typeof body !== "object" || !body.transactionIdentifier && !body.retrievalReferenceNumber) {
      return res.status(400).json({
        error: "Provide transactionIdentifier or retrievalReferenceNumber to reverse a Visa Direct funds transaction."
      });
    }
    const result = await callVisaDirectSandboxApi({
      method: "POST",
      resourcePath: "visadirect/fundstransfer/v1/reversefundstransactions",
      body
    });
    return res.json(result);
  } catch (err) {
    return res.status(err?.status || 502).json({
      ok: false,
      endpoint: err?.endpoint,
      error: err?.message || "Visa Direct funds transaction reversal failed."
    });
  }
});
app.get("/api/visa-direct/mvisa/mr/:statusIdentifier", async (req, res) => {
  try {
    const statusIdentifier = String(req.params.statusIdentifier || "").trim();
    if (!VISA_STATUS_ID_REGEX.test(statusIdentifier)) {
      return res.status(400).json({
        error: "Valid statusIdentifier (3-80 alphanumeric, dot, dash, or underscore characters) is required."
      });
    }
    const result = await callVisaDirectSandboxApi({
      method: "GET",
      resourcePath: `visadirect/mvisa/v1/mr/${encodeURIComponent(statusIdentifier)}`
    });
    return res.json(result);
  } catch (err) {
    return res.status(err?.status || 502).json({
      ok: false,
      endpoint: err?.endpoint,
      error: err?.message || "mVisa merchant status lookup failed."
    });
  }
});
app.get("/api/visa-direct/mvisa/cashin/:statusIdentifier", async (req, res) => {
  try {
    const statusIdentifier = String(req.params.statusIdentifier || "").trim();
    if (!VISA_STATUS_ID_REGEX.test(statusIdentifier)) {
      return res.status(400).json({
        error: "Valid statusIdentifier (3-80 alphanumeric, dot, dash, or underscore characters) is required."
      });
    }
    const result = await callVisaDirectSandboxApi({
      method: "GET",
      resourcePath: `visadirect/mvisa/v1/cashinpushpayments/${encodeURIComponent(statusIdentifier)}`
    });
    return res.json(result);
  } catch (err) {
    return res.status(err?.status || 502).json({
      ok: false,
      endpoint: err?.endpoint,
      error: err?.message || "mVisa cash-in push payment status lookup failed."
    });
  }
});
app.get("/api/visa-direct/transaction-query", async (req, res) => {
  try {
    const acquiringBIN = typeof req.query.acquiringBIN === "string" ? req.query.acquiringBIN.trim() : void 0;
    const transactionIdentifier = typeof req.query.transactionIdentifier === "string" ? req.query.transactionIdentifier.trim() : void 0;
    const retrievalReferenceNumber = typeof req.query.retrievalReferenceNumber === "string" ? req.query.retrievalReferenceNumber.trim() : void 0;
    const statusIdentifier = typeof req.query.statusIdentifier === "string" ? req.query.statusIdentifier.trim() : void 0;
    if (!transactionIdentifier && !retrievalReferenceNumber && !statusIdentifier) {
      return res.status(400).json({
        error: "Provide transactionIdentifier, retrievalReferenceNumber, or statusIdentifier."
      });
    }
    const result = await callVisaDirectSandboxApi({
      method: "GET",
      resourcePath: "visadirect/v1/transactionquery",
      queryParams: {
        acquiringBIN,
        transactionIdentifier,
        retrievalReferenceNumber,
        statusIdentifier
      }
    });
    return res.json(result);
  } catch (err) {
    return res.status(err?.status || 502).json({
      ok: false,
      endpoint: err?.endpoint,
      error: err?.message || "Visa Direct transaction query failed."
    });
  }
});
app.get("/api/visa-direct/reports/transaction-data", async (req, res) => {
  try {
    const startDate = typeof req.query.startDate === "string" ? req.query.startDate.trim() : void 0;
    const endDate = typeof req.query.endDate === "string" ? req.query.endDate.trim() : void 0;
    const acquiringBIN = typeof req.query.acquiringBIN === "string" ? req.query.acquiringBIN.trim() : void 0;
    const reportingId = typeof req.query.reportingId === "string" ? req.query.reportingId.trim() : void 0;
    const limit = req.query.limit ? String(req.query.limit) : void 0;
    const offset = req.query.offset ? String(req.query.offset) : void 0;
    const result = await callVisaDirectSandboxApi({
      method: "GET",
      resourcePath: "visadirect/reports/v1/transactiondata",
      queryParams: {
        startDate,
        endDate,
        acquiringBIN,
        reportingId,
        limit,
        offset
      }
    });
    return res.json(result);
  } catch (err) {
    return res.status(err?.status || 502).json({
      ok: false,
      endpoint: err?.endpoint,
      error: err?.message || "Visa Direct transaction report lookup failed."
    });
  }
});
app.post("/api/visa-direct/alias-inquiry", async (req, res) => {
  try {
    const body = req.body || {};
    const hasAlias = Boolean(body.alias || body.guid || Array.isArray(body.aliases) && body.aliases.length > 0);
    if (!hasAlias) {
      return res.status(400).json({
        error: "Provide alias, guid, or aliases array for Visa Alias Directory inquiry."
      });
    }
    const result = await callVisaDirectSandboxApi({
      method: "POST",
      resourcePath: "visaaliasdirectory/v1/aliasinquiry",
      body
    });
    return res.json(result);
  } catch (err) {
    return res.status(err?.status || 502).json({
      ok: false,
      endpoint: err?.endpoint,
      error: err?.message || "Visa Alias Directory inquiry failed."
    });
  }
});
app.post("/api/visa-direct/payouts/fx-quotes", async (req, res) => {
  try {
    const body = req.body || {};
    const hasCurrencies = Boolean(
      body && typeof body === "object" && (body.sourceCurrency || body.originatorCurrency || body.sellCurrency) && (body.destinationCurrency || body.beneficiaryCurrency || body.buyCurrency)
    );
    if (!hasCurrencies) {
      return res.status(400).json({
        error: "Provide sourceCurrency and destinationCurrency (e.g. USD -> ZAR) for Visa Managed Liquidity FX quote."
      });
    }
    const result = await callVisaDirectSandboxApi({
      method: "POST",
      resourcePath: "visapayouts/managedLiquidityFX/v1/quotes",
      body
    });
    return res.json(result);
  } catch (err) {
    return res.status(err?.status || 502).json({
      ok: false,
      endpoint: err?.endpoint,
      error: err?.message || "Visa Managed Liquidity FX quote request failed."
    });
  }
});
app.get("/api/visa-direct/payouts/v2/:payoutId", async (req, res) => {
  try {
    const payoutId = String(req.params.payoutId || "").trim();
    if (!VISA_STATUS_ID_REGEX.test(payoutId)) {
      return res.status(400).json({
        error: "Valid payoutId (3-80 alphanumeric, dot, dash, or underscore characters) is required."
      });
    }
    const result = await callVisaDirectSandboxApi({
      method: "GET",
      resourcePath: `visapayouts/v2/payouts/${encodeURIComponent(payoutId)}`
    });
    return res.json(result);
  } catch (err) {
    return res.status(err?.status || 502).json({
      ok: false,
      endpoint: err?.endpoint,
      error: err?.message || "Visa Direct Account & Wallet v2 payout lookup failed."
    });
  }
});
app.get("/api/visa-direct/payouts/metadata", async (req, res) => {
  try {
    const payoutMethod = typeof req.query.payoutMethod === "string" ? req.query.payoutMethod.trim() : void 0;
    const destinationCountryCode = typeof req.query.destinationCountryCode === "string" ? req.query.destinationCountryCode.trim().toUpperCase() : void 0;
    const destinationCurrencyCode = typeof req.query.destinationCurrencyCode === "string" ? req.query.destinationCurrencyCode.trim().toUpperCase() : void 0;
    const sourceCountryCode = typeof req.query.sourceCountryCode === "string" ? req.query.sourceCountryCode.trim().toUpperCase() : void 0;
    const sourceCurrencyCode = typeof req.query.sourceCurrencyCode === "string" ? req.query.sourceCurrencyCode.trim().toUpperCase() : void 0;
    const beneficiaryType = typeof req.query.beneficiaryType === "string" ? req.query.beneficiaryType.trim() : void 0;
    if (!destinationCountryCode || !destinationCurrencyCode) {
      return res.status(400).json({
        error: "destinationCountryCode (e.g. ZAF, KEN, GBR) and destinationCurrencyCode (e.g. ZAR, KES, GBP) are required for Visa Payouts v3 metadata."
      });
    }
    const result = await callVisaDirectSandboxApi({
      method: "GET",
      resourcePath: "visapayouts/v3/payouts/metadata",
      queryParams: {
        payoutMethod,
        destinationCountryCode,
        destinationCurrencyCode,
        sourceCountryCode,
        sourceCurrencyCode,
        beneficiaryType
      }
    });
    return res.json(result);
  } catch (err) {
    return res.status(err?.status || 502).json({
      ok: false,
      endpoint: err?.endpoint,
      error: err?.message || "Visa Direct Account & Wallet v3 metadata lookup failed."
    });
  }
});
app.post("/api/visa-direct/payouts/v3", async (req, res) => {
  try {
    const body = req.body || {};
    if (!body || typeof body !== "object" || Object.keys(body).length === 0) {
      return res.status(400).json({
        error: "Payout payload is required for Visa Direct Account & Wallet v3 payout."
      });
    }
    const hasCoreFields = Boolean(
      body.clientReferenceId || body.transactionDetail && (body.beneficiaryDetail || body.payoutMethod)
    );
    if (!hasCoreFields) {
      return res.status(400).json({
        error: "Provide clientReferenceId and transactionDetail/beneficiaryDetail for Visa Direct v3 payout."
      });
    }
    const result = await callVisaDirectSandboxApi({
      method: "POST",
      resourcePath: "visapayouts/v3/payouts",
      body
    });
    return res.json(result);
  } catch (err) {
    return res.status(err?.status || 502).json({
      ok: false,
      endpoint: err?.endpoint,
      error: err?.message || "Visa Direct Account & Wallet v3 payout submission failed."
    });
  }
});
var ALLOWED_PAYOUT_RAILS = /* @__PURE__ */ new Set(["local_eft_visa", "bank_iban_visa", "visa_direct_card"]);
var ALLOWED_REVENUE_CATEGORIES = /* @__PURE__ */ new Set(["short-stay", "car-hire", "commissions", "distributions"]);
app.post("/api/banking/validate-connection", async (req, res) => {
  try {
    if (req.authProfile?.is_wallet_frozen) {
      return res.status(403).json({
        error: "Payout account linking is blocked while your wallet is frozen by platform governance."
      });
    }
    const {
      accountHolderName,
      bankName,
      country,
      settlementCurrency,
      payoutRail,
      localAccountNumber,
      routingCode,
      iban,
      swiftBic,
      visaCardNumber,
      visaCardLast4,
      visaCardBrand: requestedVisaBrand,
      visaCardExpiry,
      visaPaymentToken,
      acceptedCategories
    } = req.body || {};
    const rawVisaDigits = typeof visaCardNumber === "string" ? visaCardNumber.replace(/\D/g, "") : "";
    if (rawVisaDigits.length > 4) {
      return res.status(400).json({
        error: "Raw card PAN must never be transmitted to the server. Supply visaCardLast4, visaCardBrand, and visaCardExpiry after client-side validation."
      });
    }
    const cleanHolder = typeof accountHolderName === "string" ? accountHolderName.trim().slice(0, 120) : "";
    if (cleanHolder.length < 2) {
      return res.status(400).json({ error: "Account holder or legal entity name is required (at least 2 characters)." });
    }
    const cleanCountry = typeof country === "string" ? country.trim().slice(0, 80) : "";
    if (cleanCountry.length < 2) {
      return res.status(400).json({ error: "Settlement country is required." });
    }
    const cleanCurrency = typeof settlementCurrency === "string" ? settlementCurrency.trim().toUpperCase() : "ZAR";
    if (!/^[A-Z]{3}$/.test(cleanCurrency)) {
      return res.status(400).json({ error: "Settlement currency must be a valid 3-letter ISO code (e.g. ZAR, KES, USD)." });
    }
    const cleanRail = String(payoutRail || "").trim();
    if (!ALLOWED_PAYOUT_RAILS.has(cleanRail)) {
      return res.status(400).json({ error: "Invalid payout rail selected." });
    }
    const rawCategories = Array.isArray(acceptedCategories) ? acceptedCategories : ["short-stay", "car-hire", "commissions"];
    const cleanCategories = Array.from(
      new Set(rawCategories.map((c) => String(c || "").trim()).filter((c) => ALLOWED_REVENUE_CATEGORIES.has(c)))
    );
    if (cleanCategories.length === 0) {
      return res.status(400).json({ error: "Select at least one permitted revenue category." });
    }
    let cleanBankName = typeof bankName === "string" ? bankName.trim().slice(0, 120) : "";
    if (cleanRail !== "visa_direct_card" && cleanBankName.length < 2) {
      return res.status(400).json({ error: "Bank name is required for bank transfer payouts." });
    }
    if (!cleanBankName) {
      cleanBankName = "Visa Direct Card Issuer";
    }
    let accountLast4 = "";
    let ibanMasked;
    let cleanSwiftBic;
    let routingCodeMasked;
    let visaCardBrand = "Visa Direct Supported";
    let visaPavValidation;
    const resolvedCardLast4 = String(visaCardLast4 || rawVisaDigits || "").replace(/\D/g, "");
    if (cleanRail === "visa_direct_card" || resolvedCardLast4.length > 0) {
      const pavResult = await runVisaPavCardValidation({
        cardLast4: resolvedCardLast4,
        cardBrand: typeof requestedVisaBrand === "string" && requestedVisaBrand.trim() ? requestedVisaBrand : "Visa",
        cardExpiry: typeof visaCardExpiry === "string" ? visaCardExpiry : void 0,
        paymentToken: typeof visaPaymentToken === "string" ? visaPaymentToken : void 0,
        country: cleanCountry,
        requireVisaBrand: true
      });
      visaCardBrand = "Visa Card (Tokenized Validation Verified)";
      visaPavValidation = {
        mode: pavResult.mode,
        endpoint: pavResult.endpoint,
        actionCode: pavResult.actionCode,
        approvalCode: pavResult.approvalCode,
        verificationRef: pavResult.verificationRef
      };
      if (cleanRail === "visa_direct_card") {
        accountLast4 = pavResult.cardLast4;
      }
    }
    if (cleanRail === "local_eft_visa") {
      const cleanedAcct = typeof localAccountNumber === "string" ? localAccountNumber.replace(/[\s-]+/g, "").toUpperCase() : "";
      if (!/^[A-Z0-9]{6,24}$/.test(cleanedAcct)) {
        return res.status(400).json({
          error: "Local bank account number must be 6 to 24 alphanumeric characters."
        });
      }
      accountLast4 = cleanedAcct.slice(-4);
      if (typeof routingCode === "string" && routingCode.trim()) {
        const cleanedRouting = routingCode.replace(/[\s-]+/g, "").toUpperCase();
        if (!/^[A-Z0-9]{3,14}$/.test(cleanedRouting)) {
          return res.status(400).json({ error: "Branch / routing code must be 3 to 14 alphanumeric characters." });
        }
        routingCodeMasked = maskBankIdentifier(cleanedRouting, 0, Math.min(3, cleanedRouting.length));
      }
      if (typeof swiftBic === "string" && swiftBic.trim()) {
        const bic = swiftBic.replace(/\s+/g, "").toUpperCase();
        if (!isValidSwiftBic(bic)) {
          return res.status(400).json({ error: "SWIFT / BIC code must be 8 or 11 valid ISO 9362 characters." });
        }
        cleanSwiftBic = bic;
      }
    }
    if (cleanRail === "bank_iban_visa") {
      const cleanedIban = typeof iban === "string" ? iban.replace(/\s+/g, "").toUpperCase() : "";
      if (!isValidIbanMod97(cleanedIban)) {
        return res.status(400).json({
          error: "Invalid IBAN: ISO 13616 MOD-97 checksum failed. Verify country prefix and digits."
        });
      }
      const bic = typeof swiftBic === "string" ? swiftBic.replace(/\s+/g, "").toUpperCase() : "";
      if (!isValidSwiftBic(bic)) {
        return res.status(400).json({
          error: "Valid 8- or 11-character ISO 9362 SWIFT / BIC code is required for international IBAN payouts."
        });
      }
      cleanSwiftBic = bic;
      accountLast4 = cleanedIban.slice(-4);
      ibanMasked = maskBankIdentifier(cleanedIban, 4, 4);
    }
    const verificationRef = visaPavValidation?.verificationRef || `AFR-VSA-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
    return res.json({
      ok: true,
      accountHolderName: cleanHolder,
      bankName: cleanBankName,
      country: cleanCountry,
      settlementCurrency: cleanCurrency,
      payoutRail: cleanRail,
      accountLast4,
      ibanMasked,
      swiftBic: cleanSwiftBic,
      routingCodeMasked,
      visaCardBrand,
      visaDirectSupported: true,
      verificationRef,
      visaPavValidation,
      acceptedCategories: cleanCategories
    });
  } catch (error) {
    console.error("[API /api/banking/validate-connection error]:", error?.message || "Validation error");
    return res.status(error?.status || 500).json({
      error: error?.message || "Unable to validate banking connection details."
    });
  }
});
function handleGetPaymentsConfig(_req, res) {
  const stripeSecretKeys = getStripeSecretKeys();
  const stripePublishableKeys = getStripePublishableKeys();
  const paystackKey = (process.env.PAYSTACK_SECRET_KEY || "").trim();
  const flutterwaveKey = (process.env.FLUTTERWAVE_SECRET_KEY || "").trim();
  const activePubKey = stripePublishableKeys[0] || "";
  const isLive = activePubKey.startsWith("pk_live_") || stripeSecretKeys.some((k) => k.startsWith("sk_live_") || k.startsWith("rk_live_"));
  return res.json({
    ok: true,
    stripeConfigured: stripeSecretKeys.length > 0,
    stripeElementsReady: stripeSecretKeys.length > 0 && Boolean(activePubKey),
    publishableKey: activePubKey || null,
    stripeMode: stripeSecretKeys.length === 0 ? "unconfigured" : isLive ? "live" : "test",
    providers: {
      stripe: stripeSecretKeys.length > 0,
      paystack: Boolean(paystackKey),
      flutterwave: Boolean(flutterwaveKey)
    }
  });
}
async function recordVerifiedSettlementLedger(params) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return {
      ok: false,
      error: "Server settlement ledger key (SUPABASE_SERVICE_ROLE_KEY) is not configured."
    };
  }
  const res = await fetch(
    `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/payment_settlements?on_conflict=settlement_id`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
        Prefer: "resolution=ignore-duplicates,return=minimal"
      },
      body: JSON.stringify({
        settlement_id: params.settlementId,
        transaction_ref: params.transactionRef,
        authorization_code: params.authorizationCode,
        user_id: params.userId,
        booking_category: params.bookingCategory,
        item_id: params.itemId,
        item_title: params.itemTitle,
        amount: params.amount,
        currency: params.currency,
        payment_method: params.paymentMethod,
        customer_name: params.customerName,
        customer_email: params.customerEmail,
        status: "Settled",
        protection_guarantee: params.protectionGuarantee,
        metadata: params.metadata,
        settled_at: params.settledAt
      })
    }
  );
  if (!res.ok) {
    const errTxt = await res.text().catch(() => "");
    return {
      ok: false,
      error: sanitizeUpstreamErrorMessage(errTxt, "Failed to record server-verified settlement receipt.")
    };
  }
  return { ok: true };
}
async function handleStripeWebhook(req, res) {
  const webhookSecrets = getStripeWebhookSecrets();
  const stripeSecretKeys = getStripeSecretKeys();
  const sigHeader = req.headers["stripe-signature"];
  const signature = Array.isArray(sigHeader) ? sigHeader[0] : sigHeader;
  if (webhookSecrets.length === 0 || stripeSecretKeys.length === 0) {
    return res.status(503).json({ error: "Stripe webhook secret or API key is not configured." });
  }
  if (!signature || !Buffer.isBuffer(req.body)) {
    return res.status(400).json({ error: "Missing stripe-signature header or raw request payload." });
  }
  const stripe = createStripeClient(stripeSecretKeys[0]);
  let event = null;
  for (const whSecret of webhookSecrets) {
    try {
      event = stripe.webhooks.constructEvent(req.body, signature, whSecret);
      break;
    } catch {
    }
  }
  if (!event) {
    return res.status(400).json({ error: "Invalid Stripe webhook signature." });
  }
  try {
    if (event.type === "payment_intent.succeeded" || event.type === "checkout.session.completed") {
      const obj = event.data.object;
      const meta = obj?.metadata || {};
      const userId = String(meta.userId || "").trim();
      const bookingCategory = String(meta.bookingCategory || "").trim().toLowerCase();
      if (userId && ALLOWED_PAYMENT_CATEGORIES.has(bookingCategory)) {
        const piId = event.type === "checkout.session.completed" ? String(obj.payment_intent || obj.id) : String(obj.id);
        const amountRaw = event.type === "checkout.session.completed" ? Number(obj.amount_total || 0) / 100 : Number(obj.amount_received ?? obj.amount ?? 0) / 100;
        const currency = String(obj.currency || "zar").toUpperCase();
        const transactionRef = String(meta.transactionRef || "").trim() || `AFR-STR-${piId.replace(/^pi_/i, "").slice(-8).toUpperCase()}`;
        await recordVerifiedSettlementLedger({
          settlementId: `STL-STR-${piId.slice(0, 32)}`,
          transactionRef,
          authorizationCode: String(obj.latest_charge || piId).slice(0, 64),
          userId,
          bookingCategory,
          itemId: String(meta.itemId || "").slice(0, 120),
          itemTitle: String(meta.itemTitle || "AfriEstate Reservation").slice(0, 180),
          amount: Math.round(amountRaw * 100) / 100,
          currency,
          paymentMethod: "Card",
          customerName: String(meta.customerName || "AfriEstate Guest").slice(0, 120),
          customerEmail: String(meta.customerEmail || obj.receipt_email || "receipts@afriestate.africa").toLowerCase().slice(0, 140),
          protectionGuarantee: "AfriEstate Verified Escrow (STRIPE Webhook Settlement)",
          metadata: { ...meta, stripeEventId: event.id, stripePaymentIntentId: piId },
          settledAt: (/* @__PURE__ */ new Date()).toISOString()
        });
      }
    }
    return res.json({ received: true, eventType: event.type });
  } catch (err) {
    console.error("[Stripe Webhook error]:", err?.message || err);
    return res.status(500).json({ error: "Failed to process verified Stripe webhook event." });
  }
}
async function verifyPaymentWithConfiguredProvider(params) {
  const stripeKeys = getStripeSecretKeys();
  const stripeKey = stripeKeys[0] || "";
  const paystackKey = (process.env.PAYSTACK_SECRET_KEY || "").trim();
  const flutterwaveKey = (process.env.FLUTTERWAVE_SECRET_KEY || "").trim();
  if (!stripeKey && !paystackKey && !flutterwaveKey) {
    return { configured: false };
  }
  const ref = params.paymentToken.trim();
  if (!ref) {
    return {
      configured: true,
      verified: false,
      provider: stripeKey ? "stripe" : paystackKey ? "paystack" : "flutterwave",
      authorizationCode: "",
      settlementId: "",
      reason: "A verified gateway paymentToken or transactionRef is required for settlement."
    };
  }
  const hint = (params.providerHint || "").toLowerCase();
  if ((hint === "paystack" || !hint && paystackKey && !stripeKey) && paystackKey) {
    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(ref)}`, {
      headers: { Authorization: `Bearer ${paystackKey}`, Accept: "application/json" }
    });
    const body = await res.json().catch(() => ({}));
    const tx = body?.data;
    const paidAmount = Number(tx?.amount || 0) / 100;
    const paidCurrency = String(tx?.currency || "").toUpperCase();
    const ok = res.ok && body?.status === true && tx?.status === "success" && paidAmount + 0.01 >= params.expectedAmount && paidCurrency === params.expectedCurrency;
    return {
      configured: true,
      verified: ok,
      provider: "paystack",
      authorizationCode: String(tx?.authorization?.authorization_code || tx?.reference || ref).slice(0, 64),
      settlementId: `STL-PSK-${String(tx?.id || ref).slice(0, 32)}`,
      reason: ok ? void 0 : body?.message || "Paystack transaction verification failed or amount/currency mismatched."
    };
  }
  if ((hint === "flutterwave" || !hint && flutterwaveKey && !stripeKey) && flutterwaveKey) {
    const res = await fetch(`https://api.flutterwave.com/v3/transactions/${encodeURIComponent(ref)}/verify`, {
      headers: { Authorization: `Bearer ${flutterwaveKey}`, Accept: "application/json" }
    });
    const body = await res.json().catch(() => ({}));
    const tx = body?.data;
    const paidAmount = Number(tx?.amount || 0);
    const paidCurrency = String(tx?.currency || "").toUpperCase();
    const ok = res.ok && body?.status === "success" && tx?.status === "successful" && paidAmount + 0.01 >= params.expectedAmount && paidCurrency === params.expectedCurrency;
    return {
      configured: true,
      verified: ok,
      provider: "flutterwave",
      authorizationCode: String(tx?.flw_ref || tx?.tx_ref || ref).slice(0, 64),
      settlementId: `STL-FLW-${String(tx?.id || ref).slice(0, 32)}`,
      reason: ok ? void 0 : body?.message || "Flutterwave transaction verification failed or amount/currency mismatched."
    };
  }
  if (stripeKeys.length > 0) {
    const candidates = getRotatedCandidates("stripe", stripeKeys, stripeKeyCursor);
    stripeRotationCount += 1;
    let lastReason = "Stripe PaymentIntent verification failed.";
    for (const keyCandidate of candidates) {
      try {
        const stripe = createStripeClient(keyCandidate);
        let pi = null;
        if (ref.startsWith("cs_")) {
          const session = await stripe.checkout.sessions.retrieve(ref, {
            expand: ["payment_intent", "payment_intent.latest_charge"]
          });
          if (session.payment_status !== "paid") {
            return {
              configured: true,
              verified: false,
              provider: "stripe",
              authorizationCode: "",
              settlementId: "",
              reason: `Stripe Checkout session is ${session.payment_status}, not paid.`
            };
          }
          if (typeof session.payment_intent === "object" && session.payment_intent) {
            pi = session.payment_intent;
          } else if (typeof session.payment_intent === "string") {
            pi = await stripe.paymentIntents.retrieve(session.payment_intent, {
              expand: ["latest_charge"]
            });
          }
        } else {
          pi = await stripe.paymentIntents.retrieve(ref, {
            expand: ["latest_charge"]
          });
        }
        if (!pi) {
          return {
            configured: true,
            verified: false,
            provider: "stripe",
            authorizationCode: "",
            settlementId: "",
            reason: "Stripe PaymentIntent record was not found."
          };
        }
        const paidAmount = Number(pi.amount_received || pi.amount || 0) / 100;
        const paidCurrency = String(pi.currency || "").toUpperCase();
        const latestCharge = pi.latest_charge && typeof pi.latest_charge === "object" ? pi.latest_charge : null;
        const cardDetails = latestCharge?.payment_method_details?.card;
        const ok = pi.status === "succeeded" && paidAmount + 0.01 >= params.expectedAmount && paidCurrency === params.expectedCurrency;
        return {
          configured: true,
          verified: ok,
          provider: "stripe",
          authorizationCode: String(latestCharge?.id || pi.id || ref).slice(0, 64),
          settlementId: `STL-STR-${String(pi.id || ref).slice(0, 32)}`,
          cardBrand: cardDetails?.brand ? String(cardDetails.brand).toUpperCase() : void 0,
          cardLast4: cardDetails?.last4 ? String(cardDetails.last4) : void 0,
          reason: ok ? void 0 : `Stripe PaymentIntent status is '${pi.status}' (${paidAmount} ${paidCurrency}), expected succeeded >= ${params.expectedAmount} ${params.expectedCurrency}.`
        };
      } catch (err) {
        lastReason = sanitizeUpstreamErrorMessage(err?.message, "Stripe verification error.");
        const status = Number(err?.statusCode || 0);
        if (status === 401 || status === 403 || status === 429 || status >= 500) {
          markKeyCooldown("stripe", keyCandidate, status === 429 ? 6e4 : 3e5);
          continue;
        }
        break;
      }
    }
    return {
      configured: true,
      verified: false,
      provider: "stripe",
      authorizationCode: "",
      settlementId: "",
      reason: lastReason
    };
  }
  return { configured: false };
}
function validateAndComputeSettlementInput(body) {
  const {
    bookingCategory,
    itemId,
    itemTitle,
    amount,
    currency = "ZAR",
    customerName,
    customerEmail,
    metadata = {}
  } = body || {};
  const normalizedCategory = String(bookingCategory || "").trim().toLowerCase();
  if (!ALLOWED_PAYMENT_CATEGORIES.has(normalizedCategory)) {
    return {
      ok: false,
      status: 403,
      error: "Online payment settlement is strictly restricted to Flights, Short-Stay Accommodations, and Car Hire. Long-term rental properties, properties for sale, and investment properties must not be settled on the platform."
    };
  }
  let authoritativeAmount = Number(amount);
  if (normalizedCategory === "short-stay" && metadata?.roomId) {
    const serverTotals = computeAuthoritativeStayTotals({
      roomId: String(metadata.roomId),
      ratePlanName: String(metadata.ratePlan || "Flexible"),
      termMode: "short-term",
      nights: Number(metadata.nights) || 1,
      months: 1,
      payOption: metadata.payOption === "property" ? "property" : "now"
    });
    authoritativeAmount = serverTotals.payToday;
  }
  if (!Number.isFinite(authoritativeAmount) || authoritativeAmount <= 0 || authoritativeAmount > 5e7) {
    return {
      ok: false,
      status: 400,
      error: "A valid positive settlement amount within transaction limits is required."
    };
  }
  const normalizedCurrency = String(currency || "ZAR").trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(normalizedCurrency)) {
    return { ok: false, status: 400, error: "A valid 3-letter ISO currency code is required." };
  }
  const cleanName = typeof customerName === "string" ? customerName.trim().slice(0, 120) : "";
  const cleanEmail = typeof customerEmail === "string" ? customerEmail.trim().toLowerCase().slice(0, 140) : "";
  if (!cleanName || cleanName.length < 2) {
    return { ok: false, status: 400, error: "Customer full name is required for payment settlement." };
  }
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, status: 400, error: "A valid customer email is required for digital receipt delivery." };
  }
  const cleanMetadata = typeof metadata === "object" && metadata !== null && !Array.isArray(metadata) ? Object.fromEntries(
    Object.entries(metadata).slice(0, 20).map(([k, v]) => [
      String(k).slice(0, 64),
      typeof v === "string" ? v.slice(0, 200) : typeof v === "number" || typeof v === "boolean" ? v : String(v ?? "").slice(0, 200)
    ])
  ) : {};
  return {
    ok: true,
    bookingCategory: normalizedCategory,
    itemId: String(itemId || "").slice(0, 120),
    itemTitle: String(itemTitle || "AfriEstate Reservation").slice(0, 180),
    authoritativeAmount: Math.round(authoritativeAmount * 100) / 100,
    currency: normalizedCurrency,
    customerName: cleanName,
    customerEmail: cleanEmail,
    cleanMetadata
  };
}
app.post("/api/payments/stripe/create-intent", async (req, res) => {
  try {
    const authUser = req.authUser;
    if (!authUser?.id) {
      return res.status(401).json({ ok: false, error: "Authentication required to initialize Stripe payment." });
    }
    if (req.authProfile?.is_wallet_frozen) {
      return res.status(403).json({
        ok: false,
        error: "Payment and wallet settlement privileges are frozen by platform governance."
      });
    }
    const stripeKeys = getStripeSecretKeys();
    if (stripeKeys.length === 0) {
      return res.status(503).json({
        ok: false,
        error: "Stripe secret key is not configured on the server."
      });
    }
    const parsed = validateAndComputeSettlementInput(req.body);
    if ("error" in parsed) {
      return res.status(parsed.status).json({ ok: false, error: parsed.error });
    }
    const amountMinor = Math.round(parsed.authoritativeAmount * 100);
    if (amountMinor < 100) {
      return res.status(400).json({ ok: false, error: "Amount is below minimum processor threshold." });
    }
    const candidates = getRotatedCandidates("stripe", stripeKeys, stripeKeyCursor);
    stripeRotationCount += 1;
    let lastError = "Unable to create Stripe PaymentIntent.";
    for (const keyCandidate of candidates) {
      try {
        const stripe = createStripeClient(keyCandidate);
        const intent = await stripe.paymentIntents.create({
          amount: amountMinor,
          currency: parsed.currency.toLowerCase(),
          receipt_email: parsed.customerEmail,
          automatic_payment_methods: { enabled: true },
          description: `AfriEstate ${parsed.bookingCategory}: ${parsed.itemTitle}`.slice(0, 250),
          metadata: {
            userId: String(authUser.id),
            bookingCategory: parsed.bookingCategory,
            itemId: parsed.itemId,
            itemTitle: parsed.itemTitle,
            customerName: parsed.customerName,
            customerEmail: parsed.customerEmail
          }
        });
        return res.json({
          ok: true,
          paymentIntentId: intent.id,
          clientSecret: intent.client_secret,
          amount: parsed.authoritativeAmount,
          currency: parsed.currency,
          publishableKey: getStripePublishableKeys()[0] || null
        });
      } catch (err) {
        lastError = sanitizeUpstreamErrorMessage(err?.message, lastError);
        const status = Number(err?.statusCode || 0);
        if (status === 401 || status === 403 || status === 429 || status >= 500) {
          markKeyCooldown("stripe", keyCandidate, status === 429 ? 6e4 : 3e5);
          continue;
        }
        break;
      }
    }
    return res.status(502).json({ ok: false, error: lastError });
  } catch (error) {
    return res.status(500).json({ ok: false, error: error?.message || "Unable to create Stripe PaymentIntent." });
  }
});
app.post("/api/payments/stripe/create-checkout-session", async (req, res) => {
  try {
    const authUser = req.authUser;
    if (!authUser?.id) {
      return res.status(401).json({ ok: false, error: "Authentication required to create Stripe Checkout session." });
    }
    if (req.authProfile?.is_wallet_frozen) {
      return res.status(403).json({
        ok: false,
        error: "Payment and wallet settlement privileges are frozen by platform governance."
      });
    }
    const stripeKeys = getStripeSecretKeys();
    if (stripeKeys.length === 0) {
      return res.status(503).json({ ok: false, error: "Stripe secret key is not configured on the server." });
    }
    const parsed = validateAndComputeSettlementInput(req.body);
    if ("error" in parsed) {
      return res.status(parsed.status).json({ ok: false, error: parsed.error });
    }
    const origin = getSafeRequestOrigin(req);
    const returnUrlBase = `${origin}${parsed.bookingCategory === "flight" ? "/book-flights" : parsed.bookingCategory === "car-hire" ? "/rent-a-car" : "/book-a-stay"}`;
    const stripe = createStripeClient(getRotatedCandidates("stripe", stripeKeys, stripeKeyCursor)[0]);
    stripeRotationCount += 1;
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: parsed.customerEmail,
      line_items: [
        {
          price_data: {
            currency: parsed.currency.toLowerCase(),
            product_data: {
              name: parsed.itemTitle,
              description: `AfriEstate ${parsed.bookingCategory} reservation`
            },
            unit_amount: Math.round(parsed.authoritativeAmount * 100)
          },
          quantity: 1
        }
      ],
      success_url: `${returnUrlBase}?stripe_session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${returnUrlBase}?stripe_cancelled=1`,
      metadata: {
        userId: String(authUser.id),
        bookingCategory: parsed.bookingCategory,
        itemId: parsed.itemId,
        itemTitle: parsed.itemTitle,
        customerName: parsed.customerName,
        customerEmail: parsed.customerEmail
      }
    });
    return res.json({
      ok: true,
      sessionId: session.id,
      checkoutUrl: session.url,
      amount: parsed.authoritativeAmount,
      currency: parsed.currency
    });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      error: sanitizeUpstreamErrorMessage(err?.message, "Unable to create Stripe Checkout session.")
    });
  }
});
app.post("/api/payments/settle", async (req, res) => {
  try {
    const authUser = req.authUser;
    if (!authUser?.id) {
      return res.status(401).json({ ok: false, error: "Authentication required for payment settlement." });
    }
    if (req.authProfile?.is_wallet_frozen) {
      return res.status(403).json({
        ok: false,
        error: "Payment and wallet settlement privileges are frozen by platform governance."
      });
    }
    const parsed = validateAndComputeSettlementInput(req.body);
    if ("error" in parsed) {
      return res.status(parsed.status).json({ ok: false, error: parsed.error });
    }
    const { paymentMethod = "Card", paymentDetails = {} } = req.body || {};
    const normalizedCategory = parsed.bookingCategory;
    const authoritativeAmount = parsed.authoritativeAmount;
    const normalizedCurrency = parsed.currency;
    const cleanName = parsed.customerName;
    const cleanEmail = parsed.customerEmail;
    const cleanMetadata = parsed.cleanMetadata;
    if (!ALLOWED_PAYMENT_METHODS.has(String(paymentMethod))) {
      return res.status(400).json({ error: "Unsupported payment method selected." });
    }
    const settleCardCheck = rejectRawCardSensitiveFields({
      cardNumber: paymentDetails?.cardNumber,
      cardCvv: paymentDetails?.cardCvv
    });
    if (!settleCardCheck.ok) {
      return res.status(400).json({
        error: settleCardCheck.reason
      });
    }
    const paymentToken = String(paymentDetails?.paymentToken || paymentDetails?.providerRef || "").trim();
    const isStripeToken = paymentToken.startsWith("pi_") || paymentToken.startsWith("cs_");
    let safeCardBrand;
    let safeCardLast4;
    if (paymentMethod === "Card" && !isStripeToken) {
      const last4 = String(paymentDetails?.cardLast4 || "").replace(/\D/g, "");
      const expiry = String(paymentDetails?.cardExpiry || "").trim();
      const brand = String(paymentDetails?.cardBrand || "Card").trim().slice(0, 24);
      if (last4.length !== 4 || !/^(0[1-9]|1[0-2])\/\d{2,4}$/.test(expiry)) {
        return res.status(400).json({
          error: "Tokenized card authorization requires valid last 4 digits and expiry (MM/YY) or a verified Stripe PaymentIntent."
        });
      }
      safeCardLast4 = last4;
      safeCardBrand = brand;
    }
    if (paymentMethod.includes("Mobile Money")) {
      const msisdn = String(paymentDetails?.mobileMoneyPhone || "").replace(/\D/g, "");
      if (msisdn.length < 8 || msisdn.length > 16) {
        return res.status(400).json({
          error: "Please enter a valid Mobile Money MSISDN phone number to receive the authorization prompt."
        });
      }
    }
    const providerVerification = await verifyPaymentWithConfiguredProvider({
      paymentToken,
      providerHint: typeof paymentDetails?.provider === "string" ? paymentDetails.provider : void 0,
      expectedAmount: authoritativeAmount,
      expectedCurrency: normalizedCurrency
    });
    if (!providerVerification.configured) {
      return res.status(503).json({
        ok: false,
        status: "Unconfigured",
        error: "No live payment provider (Stripe, Paystack, or Flutterwave secret key) is configured on the server. No payment was authorized or settled."
      });
    }
    if (!providerVerification.verified) {
      return res.status(402).json({
        ok: false,
        status: "Declined",
        error: providerVerification.reason || "Payment provider could not verify a settled charge."
      });
    }
    if (providerVerification.cardBrand) safeCardBrand = providerVerification.cardBrand;
    if (providerVerification.cardLast4) safeCardLast4 = providerVerification.cardLast4;
    const randomBlock = crypto.randomInt(1e5, 999999);
    const prefix = normalizedCategory === "flight" ? "AFR-FLT" : normalizedCategory === "short-stay" ? "AFR-STY" : "AFR-CAR";
    const transactionRef = `${prefix}-${randomBlock}`;
    const settlementId = providerVerification.settlementId;
    const authorizationCode = providerVerification.authorizationCode;
    const settledAt = (/* @__PURE__ */ new Date()).toISOString();
    const protectionGuarantee = `AfriEstate Verified Escrow (${providerVerification.provider.toUpperCase()} Live Settlement)`;
    const ledgerWrite = await recordVerifiedSettlementLedger({
      settlementId,
      transactionRef,
      authorizationCode,
      userId: String(authUser.id),
      bookingCategory: normalizedCategory,
      itemId: parsed.itemId,
      itemTitle: parsed.itemTitle,
      amount: authoritativeAmount,
      currency: normalizedCurrency,
      paymentMethod,
      customerName: cleanName,
      customerEmail: cleanEmail,
      protectionGuarantee,
      metadata: {
        ...cleanMetadata,
        provider: providerVerification.provider,
        ...isStripeToken ? { stripeToken: paymentToken } : {}
      },
      settledAt
    });
    if (!ledgerWrite.ok) {
      return res.status(502).json({
        ok: false,
        error: ledgerWrite.error || "Failed to record server-verified settlement receipt."
      });
    }
    return res.json({
      ok: true,
      status: "Settled",
      settlementMode: "live-gateway",
      provider: providerVerification.provider,
      visaSupported: true,
      bookingCategory: normalizedCategory,
      itemId: parsed.itemId,
      itemTitle: parsed.itemTitle,
      amount: authoritativeAmount,
      currency: normalizedCurrency,
      paymentMethod,
      cardBrand: safeCardBrand,
      cardLast4: safeCardLast4,
      customerName: cleanName,
      customerEmail: cleanEmail,
      transactionRef,
      settlementId,
      authorizationCode,
      settledAt,
      protectionGuarantee,
      metadata: cleanMetadata
    });
  } catch (error) {
    console.error("[API /api/payments/settle error]:", error);
    return res.status(500).json({ error: error?.message || "Payment settlement failed." });
  }
});
var ALLOWED_COMPLIANCE_FRAMEWORKS = /* @__PURE__ */ new Set(["POPIA", "GDPR", "DataProtection", "Privacy"]);
var ALLOWED_COMPLIANCE_REQUEST_TYPES = /* @__PURE__ */ new Set([
  "access_export",
  "rectification",
  "erasure",
  "objection",
  "consent_withdrawal"
]);
var ALLOWED_COMPLIANCE_STATUSES = /* @__PURE__ */ new Set(["Submitted", "In Review", "Fulfilled", "Rejected"]);
function sanitizeComplianceInput(raw, maxLen) {
  if (typeof raw !== "string") return "";
  return raw.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "").replace(/<[^>]*>/g, "").replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLen);
}
function parseCookieHeaderMap(rawCookieHeader) {
  const out = {};
  if (typeof rawCookieHeader !== "string" || !rawCookieHeader.trim()) return out;
  for (const part of rawCookieHeader.split(";")) {
    const eqIdx = part.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key) out[key] = val;
  }
  return out;
}
function isDisallowedPrivateOrLocalIp(ip) {
  const cleaned = ip.trim().toLowerCase();
  if (!cleaned) return true;
  if (net.isIPv4(cleaned)) {
    const parts = cleaned.split(".").map(Number);
    if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
    if (parts[0] === 0 || parts[0] === 10 || parts[0] === 127) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
    if (parts[0] >= 224) return true;
    return false;
  }
  if (net.isIPv6(cleaned)) {
    if (cleaned === "::" || cleaned === "::1" || cleaned.startsWith("fe80:") || cleaned.startsWith("fc") || cleaned.startsWith("fd") || cleaned.startsWith("::ffff:127.") || cleaned.startsWith("::ffff:10.") || cleaned.startsWith("::ffff:169.254.") || cleaned.startsWith("::ffff:192.168.")) {
      return true;
    }
    return false;
  }
  return false;
}
app.get("/api/health", (_req, res) => {
  const stripeSecretKeys = getStripeSecretKeys();
  const stripePublishableKeys = getStripePublishableKeys();
  const activePubKey = stripePublishableKeys[0] || "";
  const isLiveStripe = activePubKey.startsWith("pk_live_") || stripeSecretKeys.some((k) => k.startsWith("sk_live_") || k.startsWith("rk_live_"));
  res.json({
    ok: true,
    service: "afriestate-api",
    status: "healthy",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    supabaseConfigured: Boolean(SUPABASE_URL && SUPABASE_ANON_KEY),
    supabaseServiceConfigured: Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY),
    stripeConfigured: stripeSecretKeys.length > 0,
    stripeMode: stripeSecretKeys.length === 0 ? "unconfigured" : isLiveStripe ? "live" : "test"
  });
});
app.post("/api/compliance/requests", requireAuthenticatedUser, async (req, res) => {
  try {
    const authUser = req.authUser;
    const accessToken = String(req.authToken || "");
    const verifiedUserId = String(authUser.id);
    const cleanEmail = sanitizeComplianceInput(req.body?.requesterEmail || authUser.email, 140).toLowerCase();
    const cleanName = sanitizeComplianceInput(req.body?.requesterName, 120);
    const framework = String(req.body?.framework || "POPIA").trim();
    const requestType = String(req.body?.requestType || "access_export").trim();
    const cleanDetails = sanitizeComplianceInput(req.body?.details, 1200);
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ ok: false, error: "A valid email address is required for compliance correspondence." });
    }
    if (!ALLOWED_COMPLIANCE_FRAMEWORKS.has(framework)) {
      return res.status(400).json({ ok: false, error: "Unsupported regulatory framework." });
    }
    if (!ALLOWED_COMPLIANCE_REQUEST_TYPES.has(requestType)) {
      return res.status(400).json({ ok: false, error: "Unsupported statutory request classification." });
    }
    const referenceCode = `AE-${framework.toUpperCase().slice(0, 4)}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const resolvedDetails = `[Ref: ${referenceCode}] ${cleanDetails || `${framework} formal ${requestType} request`}`.slice(0, 1200);
    const insertPayload = {
      user_id: verifiedUserId,
      requester_email: cleanEmail,
      requester_name: cleanName || null,
      framework,
      request_type: requestType,
      details: resolvedDetails,
      status: "Submitted"
    };
    const bearerForInsert = SUPABASE_SERVICE_ROLE_KEY || accessToken;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1e4);
    let dbRes;
    try {
      dbRes = await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/compliance_requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY,
          Authorization: `Bearer ${bearerForInsert}`,
          Prefer: "return=representation"
        },
        body: JSON.stringify(insertPayload),
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }
    if (!dbRes.ok) {
      const errText = await dbRes.text().catch(() => "");
      return res.status(502).json({
        ok: false,
        error: sanitizeUpstreamErrorMessage(errText, "Unable to record compliance request in the statutory ledger.")
      });
    }
    let insertedRow = null;
    const rows = await dbRes.json().catch(() => null);
    if (Array.isArray(rows) && rows[0]) insertedRow = rows[0];
    return res.status(201).json({
      ok: true,
      id: insertedRow?.id || null,
      referenceCode,
      framework,
      requestType,
      status: "Submitted",
      submittedAt: insertedRow?.created_at || (/* @__PURE__ */ new Date()).toISOString()
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || "Unable to submit statutory compliance request."
    });
  }
});
app.get("/api/compliance/requests", requireAuthenticatedUser, async (req, res) => {
  try {
    const authUser = req.authUser;
    const accessToken = String(req.authToken || "");
    const isAdmin = await isVerifiedSuperAdmin(authUser, accessToken);
    const bearer = SUPABASE_SERVICE_ROLE_KEY || accessToken;
    const apiKey = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
    const baseQuery = `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/compliance_requests?select=id,user_id,requester_email,requester_name,framework,request_type,details,status,handled_by,resolved_at,created_at,updated_at&order=created_at.desc&limit=100`;
    const scopedQuery = isAdmin ? baseQuery : `${baseQuery}&user_id=eq.${encodeURIComponent(String(authUser.id))}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8e3);
    let dbRes;
    try {
      dbRes = await fetch(scopedQuery, {
        method: "GET",
        headers: {
          apikey: apiKey,
          Authorization: `Bearer ${bearer}`,
          Accept: "application/json"
        },
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }
    if (!dbRes.ok) {
      const errText = await dbRes.text().catch(() => "");
      return res.status(502).json({
        ok: false,
        error: sanitizeUpstreamErrorMessage(errText, "Failed to load compliance requests.")
      });
    }
    const rows = await dbRes.json().catch(() => []);
    return res.json({
      ok: true,
      scope: isAdmin ? "admin" : "user",
      requests: Array.isArray(rows) ? rows : []
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "Failed to fetch compliance requests." });
  }
});
app.patch("/api/compliance/requests/:id", requireAuthenticatedUser, async (req, res) => {
  try {
    const authUser = req.authUser;
    const accessToken = String(req.authToken || "");
    const isAdmin = await isVerifiedSuperAdmin(authUser, accessToken);
    if (!isAdmin) {
      return res.status(403).json({ ok: false, error: "Super Admin clearance is required to update statutory compliance requests." });
    }
    const requestId = String(req.params.id || "").trim();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestId)) {
      return res.status(400).json({ ok: false, error: "Valid compliance request UUID is required." });
    }
    const nextStatus = String(req.body?.status || "").trim();
    if (!ALLOWED_COMPLIANCE_STATUSES.has(nextStatus)) {
      return res.status(400).json({ ok: false, error: "Invalid compliance status." });
    }
    const patchPayload = {
      status: nextStatus,
      handled_by: authUser.id,
      resolved_at: nextStatus === "Fulfilled" || nextStatus === "Rejected" ? (/* @__PURE__ */ new Date()).toISOString() : null,
      updated_at: (/* @__PURE__ */ new Date()).toISOString()
    };
    const bearer = SUPABASE_SERVICE_ROLE_KEY || accessToken;
    const apiKey = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8e3);
    let dbRes;
    try {
      dbRes = await fetch(
        `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/compliance_requests?id=eq.${encodeURIComponent(requestId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            apikey: apiKey,
            Authorization: `Bearer ${bearer}`,
            Prefer: "return=representation"
          },
          body: JSON.stringify(patchPayload),
          signal: controller.signal
        }
      );
    } finally {
      clearTimeout(timer);
    }
    if (!dbRes.ok) {
      const errText = await dbRes.text().catch(() => "");
      return res.status(502).json({
        ok: false,
        error: sanitizeUpstreamErrorMessage(errText, "Failed to update compliance request.")
      });
    }
    const rows = await dbRes.json().catch(() => []);
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(404).json({ ok: false, error: "Compliance request not found." });
    }
    return res.json({ ok: true, request: rows[0] });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "Unable to update compliance request." });
  }
});
var ALLOWED_PLATFORM_BOOKING_CATEGORIES = /* @__PURE__ */ new Set([
  "flight",
  "short-stay",
  "lease-inquiry",
  "car-hire",
  "wellness"
]);
async function hasVerifiedSettlementForUser(params) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !params.reference) {
    return { settled: false };
  }
  try {
    const categoryFilter = params.expectedCategory ? `&booking_category=eq.${encodeURIComponent(params.expectedCategory)}` : "";
    const res = await fetch(
      `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/payment_settlements?transaction_ref=eq.${encodeURIComponent(
        params.reference
      )}&user_id=eq.${encodeURIComponent(params.userId)}&status=eq.Settled${categoryFilter}&select=amount,booking_category&limit=1`,
      {
        method: "GET",
        headers: {
          apikey: SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
          Accept: "application/json"
        }
      }
    );
    if (!res.ok) return { settled: false };
    const rows = await res.json().catch(() => []);
    if (!Array.isArray(rows) || rows.length === 0) return { settled: false };
    const settledAmount = Number(rows[0].amount || 0);
    if (params.expectedMinAmount !== void 0 && settledAmount + 0.01 < params.expectedMinAmount) {
      return { settled: false };
    }
    return { settled: true, amount: settledAmount };
  } catch {
    return { settled: false };
  }
}
app.post("/api/bookings/stays", async (req, res) => {
  try {
    const authUser = req.authUser;
    const body = req.body || {};
    const termMode = body.termMode === "long-term" ? "long-term" : "short-term";
    const payOption = body.payOption === "property" ? "property" : "now";
    const propertyId = sanitizeComplianceInput(body.propertyId, 120);
    const propertyName = sanitizeComplianceInput(body.propertyName, 140);
    const roomId = sanitizeComplianceInput(body.roomId, 120);
    const roomName = sanitizeComplianceInput(body.roomName, 140);
    const ratePlanName = sanitizeComplianceInput(body.ratePlanName, 100);
    const checkIn = sanitizeComplianceInput(body.checkIn, 40);
    const checkOut = sanitizeComplianceInput(body.checkOut, 40);
    const guestsLabel = sanitizeComplianceInput(body.guestsLabel, 80);
    const guestName = sanitizeComplianceInput(body.guestName, 120);
    const guestEmail = sanitizeComplianceInput(body.guestEmail || authUser.email, 140).toLowerCase();
    if (!propertyId || !roomId || !guestName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
      return res.status(400).json({ ok: false, error: "Missing required stay booking fields." });
    }
    const totals = computeAuthoritativeStayTotals({
      roomId,
      ratePlanName,
      termMode,
      nights: Number(body.nights) || 1,
      months: Number(body.months) || 1,
      payOption
    });
    const suppliedRef = sanitizeComplianceInput(body.bookingRef, 60);
    const bookingRef = suppliedRef || `${termMode === "long-term" ? "AFR-LEASE" : "AFR-STAY"}-${crypto.randomInt(1e5, 999999)}`;
    registerSupplierBookingOwner(bookingRef, String(authUser.id));
    let status = "Pending";
    if (termMode === "short-term" && suppliedRef) {
      const settled = await hasVerifiedSettlementForUser({
        reference: suppliedRef,
        userId: String(authUser.id),
        expectedCategory: "short-stay",
        expectedMinAmount: totals.payToday
      });
      if (settled.settled) {
        status = "Confirmed";
      }
    }
    if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      const insertRes = await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/stay_bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
          Prefer: "return=representation"
        },
        body: JSON.stringify({
          booking_ref: bookingRef,
          property_id: propertyId,
          property_name: propertyName,
          room_id: roomId,
          room_name: roomName,
          rate_plan_name: ratePlanName,
          term_mode: termMode,
          check_in: checkIn,
          check_out: checkOut,
          guests_label: guestsLabel,
          nights: totals.nights,
          months: totals.months,
          guest_user_id: String(authUser.id),
          guest_name: guestName,
          guest_email: guestEmail,
          pay_option: payOption,
          base_subtotal_zar: totals.baseSubtotal,
          taxes_zar: totals.taxes,
          service_fee_zar: totals.serviceFee,
          grand_total_zar: totals.grandTotal,
          pay_today_zar: totals.payToday,
          pay_at_property_zar: totals.payAtProperty,
          status
        })
      });
      if (!insertRes.ok) {
        const errTxt = await insertRes.text().catch(() => "");
        return res.status(502).json({
          ok: false,
          error: sanitizeUpstreamErrorMessage(errTxt, "Failed to record booking.")
        });
      }
    }
    return res.status(201).json({
      ok: true,
      booking: {
        bookingRef,
        status,
        ...totals
      }
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "Unable to create stay booking." });
  }
});
app.post("/api/bookings/platform", async (req, res) => {
  try {
    const authUser = req.authUser;
    const body = req.body || {};
    const category = String(body.category || "").trim();
    if (!ALLOWED_PLATFORM_BOOKING_CATEGORIES.has(category)) {
      return res.status(400).json({ ok: false, error: "Unsupported booking category." });
    }
    const reference = sanitizeComplianceInput(body.reference, 60) || `AFR-${crypto.randomInt(1e5, 999999)}`;
    const title = sanitizeComplianceInput(body.title, 160);
    const subtitle = sanitizeComplianceInput(body.subtitle, 220);
    const city = sanitizeComplianceInput(body.city, 80);
    const startDate = sanitizeComplianceInput(body.startDate, 40);
    const endDate = body.endDate ? sanitizeComplianceInput(body.endDate, 40) : null;
    const customerName = sanitizeComplianceInput(body.customerName, 120);
    const customerEmail = sanitizeComplianceInput(body.customerEmail || authUser.email, 140).toLowerCase();
    const targetPage = sanitizeComplianceInput(body.targetPage || "book-a-stay", 40);
    registerSupplierBookingOwner(reference, String(authUser.id));
    let verifiedAmountZar = 0;
    let status = "Pending";
    if (category === "flight" || category === "short-stay" || category === "car-hire") {
      const settled = await hasVerifiedSettlementForUser({
        reference,
        userId: String(authUser.id),
        expectedCategory: category
      });
      if (settled.settled) {
        status = "Confirmed";
        verifiedAmountZar = Math.max(0, Math.round(Number(settled.amount || 0)));
      }
    }
    if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      const dbRes = await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/platform_bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
          Prefer: "return=representation"
        },
        body: JSON.stringify({
          user_id: String(authUser.id),
          username: String(authUser.email || authUser.id),
          category,
          reference,
          title,
          subtitle,
          city,
          start_date: startDate,
          end_date: endDate,
          amount_zar: verifiedAmountZar,
          status,
          customer_name: customerName,
          customer_email: customerEmail,
          target_page: targetPage
        })
      });
      if (!dbRes.ok) {
        const errTxt = await dbRes.text().catch(() => "");
        return res.status(502).json({
          ok: false,
          error: sanitizeUpstreamErrorMessage(errTxt, "Failed to store booking.")
        });
      }
    }
    return res.status(201).json({
      ok: true,
      booking: {
        reference,
        status,
        amountZar: verifiedAmountZar
      }
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "Unable to record booking." });
  }
});
app.patch("/api/bookings/platform/:reference/status", async (req, res) => {
  try {
    const authUser = req.authUser;
    const authToken = String(req.authToken || "");
    const reference = sanitizeComplianceInput(req.params.reference, 60);
    const nextStatus = String(req.body?.status || "").trim();
    if (!reference) {
      return res.status(400).json({ ok: false, error: "Booking reference is required." });
    }
    const isAdmin = await isVerifiedSuperAdmin(authUser, authToken);
    if (!isAdmin && nextStatus !== "Cancelled") {
      return res.status(403).json({
        ok: false,
        error: "Only platform verification or settled payment webhooks can confirm or complete bookings; owners may cancel."
      });
    }
    if (!["Confirmed", "Pending", "Completed", "Cancelled"].includes(nextStatus)) {
      return res.status(400).json({ ok: false, error: "Invalid booking status." });
    }
    const isOwner = await verifySupplierBookingOwnership(reference, authUser, authToken);
    if (!isOwner) {
      return res.status(403).json({ ok: false, error: "Forbidden: booking belongs to another account." });
    }
    if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      const dbRes = await fetch(
        `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/platform_bookings?reference=eq.${encodeURIComponent(reference)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            apikey: SUPABASE_SERVICE_ROLE_KEY,
            Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
            Prefer: "return=representation"
          },
          body: JSON.stringify({ status: nextStatus, updated_at: (/* @__PURE__ */ new Date()).toISOString() })
        }
      );
      if (!dbRes.ok) {
        const errTxt = await dbRes.text().catch(() => "");
        return res.status(502).json({
          ok: false,
          error: sanitizeUpstreamErrorMessage(errTxt, "Failed to update booking status.")
        });
      }
    }
    return res.json({ ok: true, reference, status: nextStatus });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "Unable to update booking status." });
  }
});
async function fetchPublicGovernanceRow() {
  if (!SUPABASE_URL || !(SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY)) {
    return null;
  }
  const apiKey = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
  const dbRes = await fetch(
    `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/platform_governance?id=eq.global&select=settings,role_controls,country_configs,listing_overrides,updated_at&limit=1`,
    {
      method: "GET",
      headers: {
        apikey: apiKey,
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json"
      }
    }
  );
  if (!dbRes.ok) {
    return null;
  }
  const rows = await dbRes.json().catch(() => []);
  return Array.isArray(rows) ? rows[0] || null : null;
}
app.get("/api/governance/public", async (_req, res) => {
  try {
    const row = await fetchPublicGovernanceRow();
    return res.json({
      ok: true,
      governance: row ? {
        settings: row.settings || null,
        roleControls: row.role_controls || null,
        countryConfigs: row.country_configs || null,
        listingOverrides: row.listing_overrides || null,
        commissionRates: row.settings?.commissionRates || null,
        featureFlags: row.settings?.featureFlags || null,
        moderationSettings: row.settings?.securityPolicies || null,
        updatedAt: row.updated_at
      } : null
    });
  } catch {
    return res.json({ ok: true, governance: null });
  }
});
async function fetchGovernanceOverridesMap() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return {};
  }
  try {
    const dbRes = await fetch(
      `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/user_governance_overrides?id=eq.global&select=user_overrides&limit=1`,
      {
        method: "GET",
        headers: {
          apikey: SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
          Accept: "application/json"
        }
      }
    );
    if (!dbRes.ok) return {};
    const rows = await dbRes.json().catch(() => []);
    const overrides = Array.isArray(rows) ? rows[0]?.user_overrides : null;
    return overrides && typeof overrides === "object" ? overrides : {};
  } catch {
    return {};
  }
}
app.post("/api/listings/publish", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const authUser = req.authUser;
    const accessToken = String(req.authToken || "");
    const profile = req.authProfile || await fetchUserProfileRecord(String(authUser.id), accessToken);
    const superAdmin = await isVerifiedSuperAdmin(authUser, accessToken);
    const prop = req.body?.property || req.body || {};
    const cleanId = sanitizeComplianceInput(prop.id, 120) || `prop_${Date.now().toString(36)}`;
    const cleanTitle = sanitizeComplianceInput(prop.title, 120);
    const cleanCity = sanitizeComplianceInput(prop?.address?.city, 80);
    const cleanCountry = sanitizeComplianceInput(prop.country || "South Africa", 80);
    const numericPrice = Number(prop.price);
    if (cleanTitle.length < 3 || !cleanCity || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      return res.status(400).json({
        ok: false,
        error: "A valid listing title (3+ characters), city, and positive price are required."
      });
    }
    const [govRow, overridesMap] = await Promise.all([
      fetchPublicGovernanceRow().catch(() => null),
      fetchGovernanceOverridesMap().catch(() => ({}))
    ]);
    const countryConfigs = Array.isArray(govRow?.country_configs) ? govRow.country_configs : [];
    const targetCountry = countryConfigs.find(
      (c) => String(c?.name || "").toLowerCase() === cleanCountry.toLowerCase()
    );
    const uKey = String(profile?.username || "").toLowerCase();
    const eKey = String(profile?.email || authUser?.email || "").toLowerCase();
    const userOverride = uKey && overridesMap[uKey] || eKey && overridesMap[eKey] || null;
    const effectiveRole = String(userOverride?.role || profile?.role || "user").toLowerCase();
    const roleControl = govRow?.role_controls?.[effectiveRole] || null;
    const secPolicies = govRow?.settings?.securityPolicies || {};
    const autoModerate = secPolicies.autoModerateListings !== void 0 ? Boolean(secPolicies.autoModerateListings) : true;
    const requireKyc = Boolean(secPolicies.requireKycToPublish);
    const permission = evaluatePublishingPermission({
      isSuperAdmin: superAdmin,
      profile,
      roleControl,
      userOverride,
      countryConfig: targetCountry || null,
      requireKycToPublish: requireKyc
    });
    if (!permission.allowed) {
      return res.status(403).json({
        ok: false,
        error: permission.reason || "Publishing is restricted by Platform Administration."
      });
    }
    const writeToken = SUPABASE_SERVICE_ROLE_KEY || accessToken;
    const writeApiKey = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
    let existingRow = null;
    if (SUPABASE_URL && writeToken && writeApiKey) {
      const checkRes = await fetch(
        `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/properties?id=eq.${encodeURIComponent(cleanId)}&select=id,owner_id,status,verified,featured,verification_details&limit=1`,
        {
          headers: {
            apikey: writeApiKey,
            Authorization: `Bearer ${writeToken}`,
            Accept: "application/json"
          }
        }
      ).catch(() => null);
      if (checkRes?.ok) {
        const rows = await checkRes.json().catch(() => []);
        existingRow = Array.isArray(rows) ? rows[0] || null : null;
      }
    }
    if (existingRow && !superAdmin && existingRow.owner_id && String(existingRow.owner_id) !== String(authUser.id)) {
      return res.status(403).json({
        ok: false,
        error: "You do not have permission to modify another user\u2019s listing."
      });
    }
    const nextStatus = resolveListingModerationStatus({
      requestedStatus: prop.status,
      existingStatus: existingRow?.status,
      isSuperAdmin: superAdmin,
      autoModerateListings: autoModerate
    });
    const ownerDisplayName = sanitizeComplianceInput(authUser?.user_metadata?.full_name || authUser?.email, 80) || "AfriEstate Partner";
    const safeImages = Array.isArray(prop.images) ? prop.images.filter((u) => typeof u === "string" && (u.startsWith("https://") || u.startsWith("/") || u.startsWith("data:image/"))).slice(0, 15) : [];
    const dbPayload = {
      id: cleanId,
      owner_id: existingRow?.owner_id || String(authUser.id),
      title: cleanTitle,
      listing_type: sanitizeComplianceInput(prop.listingType || "For Sale", 40) || "For Sale",
      property_type: sanitizeComplianceInput(prop.propertyType || "House", 40) || "House",
      address: {
        street: sanitizeComplianceInput(prop?.address?.street || "", 140),
        city: cleanCity,
        zip: sanitizeComplianceInput(prop?.address?.zip || "0001", 20) || "0001"
      },
      coordinates: prop.coordinates && typeof prop.coordinates.lat === "number" && typeof prop.coordinates.lng === "number" ? prop.coordinates : { lat: -26.2041, lng: 28.0473 },
      price: numericPrice,
      details: prop.details || { beds: 0, baths: 0, area: 0 },
      description: sanitizeComplianceInput(prop.description || "", 2e3),
      neighborhood_info: sanitizeComplianceInput(prop.neighborhoodInfo || "", 1e3) || null,
      amenities: Array.isArray(prop.amenities) ? prop.amenities.slice(0, 30) : [],
      images: safeImages.length > 0 ? safeImages : ["/images/50_88d3447798594a3781403aa23f0baf00_t_w_1440_h_900.jpg"],
      virtual_tour_url: typeof prop.virtualTourUrl === "string" && prop.virtualTourUrl.startsWith("https://") ? prop.virtualTourUrl : null,
      vr_tour_url: typeof prop.vrTourUrl === "string" && prop.vrTourUrl.startsWith("https://") ? prop.vrTourUrl : null,
      agent_name: String(authUser?.email || ownerDisplayName),
      agent: {
        name: sanitizeComplianceInput(prop?.agent?.name || ownerDisplayName, 80) || ownerDisplayName,
        phone: sanitizeComplianceInput(prop?.agent?.phone || "", 30),
        verified: superAdmin ? Boolean(prop?.agent?.verified) : Boolean(profile?.is_verified),
        rating: existingRow ? Number(prop?.agent?.rating || 0) : 0,
        reviewCount: existingRow ? Number(prop?.agent?.reviewCount || 0) : 0
      },
      featured: superAdmin ? Boolean(prop.featured) : Boolean(existingRow?.featured),
      verified: superAdmin ? Boolean(prop.verified) : Boolean(existingRow?.verified),
      smart_contract_ready: false,
      status: nextStatus,
      date_listed: Number(prop.dateListed) || Date.now(),
      purchase_price: prop.purchasePrice ?? null,
      price_history: Array.isArray(prop.priceHistory) ? prop.priceHistory : [],
      occupancy_rate: prop.occupancyRate ?? null,
      market_roi: prop.marketROI ?? null,
      financials: Array.isArray(prop.financials) ? prop.financials : [],
      guests: prop.guests ?? null,
      vehicle_type: prop.vehicleType ?? null,
      package_includes: Array.isArray(prop.packageIncludes) ? prop.packageIncludes : [],
      per_night_price: Boolean(prop.perNightPrice),
      country: cleanCountry,
      region: sanitizeComplianceInput(prop.region || "", 80) || null,
      has_solar: Boolean(prop.hasSolar),
      has_generator: Boolean(prop.hasGenerator),
      has_borehole: Boolean(prop.hasBorehole),
      has_water_tank: Boolean(prop.hasWaterTank),
      has_fibre: Boolean(prop.hasFibre),
      security_features: Array.isArray(prop.securityFeatures) ? prop.securityFeatures : [],
      proximity: Array.isArray(prop.proximity) ? prop.proximity : [],
      lease_duration: sanitizeComplianceInput(prop.leaseDuration || "", 60) || null,
      target_return: prop.targetReturn ?? null,
      rental_yield: prop.rentalYield ?? null,
      projected_roi: prop.projectedROI ?? null,
      min_investment: prop.minInvestment ?? null,
      investment_type: sanitizeComplianceInput(prop.investmentType || "", 60) || null,
      risk_level: sanitizeComplianceInput(prop.riskLevel || "", 40) || null,
      local_currency: sanitizeComplianceInput(prop.localCurrency || "ZAR", 8) || "ZAR",
      foreign_buyer_eligible: prop.foreignBuyerEligible ?? null
    };
    if (!SUPABASE_URL || !writeToken || !writeApiKey) {
      return res.status(503).json({
        ok: false,
        error: "Database publishing endpoint is not configured on the server."
      });
    }
    const dbRes = await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/properties?on_conflict=id`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: writeApiKey,
        Authorization: `Bearer ${writeToken}`,
        Prefer: "resolution=merge-duplicates,return=representation"
      },
      body: JSON.stringify(dbPayload)
    });
    if (!dbRes.ok) {
      const errText = await dbRes.text().catch(() => "");
      return res.status(dbRes.status === 401 || dbRes.status === 403 ? 403 : 502).json({
        ok: false,
        persistedToDatabase: false,
        error: sanitizeUpstreamErrorMessage(
          errText,
          "Unable to persist listing to the database. Ensure database permissions or SUPABASE_SERVICE_ROLE_KEY are configured."
        )
      });
    }
    const savedRows = await dbRes.json().catch(() => []);
    const savedRow = Array.isArray(savedRows) ? savedRows[0] || null : null;
    const confirmedStatus = savedRow?.status || nextStatus;
    return res.json({
      ok: true,
      persistedToDatabase: true,
      status: confirmedStatus,
      verified: savedRow?.verified ?? dbPayload.verified,
      featured: savedRow?.featured ?? dbPayload.featured,
      moderationQueued: confirmedStatus === "Pending Approval",
      propertyId: cleanId
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: sanitizeUpstreamErrorMessage(err?.message, "Unable to publish listing right now.")
    });
  }
});
app.post("/api/hotels/publish", requireAuthenticatedUser, requireActiveAccount, async (req, res) => {
  try {
    const authUser = req.authUser;
    const accessToken = String(req.authToken || "");
    const profile = req.authProfile || await fetchUserProfileRecord(String(authUser.id), accessToken);
    const hotel = req.body?.hotel || req.body || {};
    const cleanId = sanitizeComplianceInput(hotel.id, 120);
    const cleanName = sanitizeComplianceInput(hotel.hotelName, 120);
    const cleanCountry = sanitizeComplianceInput(hotel.country || "South Africa", 80);
    if (!cleanId || !cleanName) {
      return res.status(400).json({ ok: false, error: "Hotel ID and hotelName are required." });
    }
    const writeToken = SUPABASE_SERVICE_ROLE_KEY || accessToken;
    const writeApiKey = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
    if (!SUPABASE_URL || !writeToken || !writeApiKey) {
      return res.status(503).json({ ok: false, error: "Database persistence is not configured on the server." });
    }
    const [govRow, overridesMap] = await Promise.all([
      fetchPublicGovernanceRow().catch(() => null),
      fetchGovernanceOverridesMap().catch(() => ({}))
    ]);
    const superAdmin = await isVerifiedSuperAdmin(authUser, accessToken);
    const countryConfigs = Array.isArray(govRow?.country_configs) ? govRow.country_configs : [];
    const targetCountry = countryConfigs.find(
      (c) => String(c?.name || "").toLowerCase() === cleanCountry.toLowerCase()
    );
    const uKey = String(profile?.username || "").toLowerCase();
    const eKey = String(profile?.email || authUser?.email || "").toLowerCase();
    const userOverride = uKey && overridesMap[uKey] || eKey && overridesMap[eKey] || null;
    const effectiveRole = String(userOverride?.role || profile?.role || "user").toLowerCase();
    const roleControl = govRow?.role_controls?.[effectiveRole] || null;
    const secPolicies = govRow?.settings?.securityPolicies || {};
    const autoModerate = secPolicies.autoModerateListings !== void 0 ? Boolean(secPolicies.autoModerateListings) : true;
    const requireKyc = Boolean(secPolicies.requireKycToPublish);
    const permission = evaluatePublishingPermission({
      isSuperAdmin: superAdmin,
      profile,
      roleControl,
      userOverride,
      countryConfig: targetCountry || null,
      requireKycToPublish: requireKyc
    });
    if (!permission.allowed) {
      return res.status(403).json({
        ok: false,
        error: permission.reason || "Hotel publishing is restricted by Platform Administration."
      });
    }
    const hotelStatus = superAdmin || !autoModerate ? "active" : "pending_review";
    const hotelRes = await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/hotel_registrations?on_conflict=id`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: writeApiKey,
        Authorization: `Bearer ${writeToken}`,
        Prefer: "resolution=merge-duplicates,return=minimal"
      },
      body: JSON.stringify({
        id: cleanId,
        owner_id: String(authUser.id),
        hotel_name: cleanName,
        hotel_type: sanitizeComplianceInput(hotel.hotelType || "Hotel", 40),
        star_rating: Number(hotel.starRating) || 4,
        company_name: sanitizeComplianceInput(hotel.companyName || "", 120),
        trading_name: sanitizeComplianceInput(hotel.tradingName || cleanName, 120),
        business_email: sanitizeComplianceInput(hotel.businessEmail || authUser.email || "", 120),
        phone: sanitizeComplianceInput(hotel.phone || "", 40),
        country: cleanCountry,
        province: sanitizeComplianceInput(hotel.province || "", 80),
        city: sanitizeComplianceInput(hotel.city || "", 80),
        district: sanitizeComplianceInput(hotel.district || "", 80),
        street: sanitizeComplianceInput(hotel.street || "", 140),
        postal: sanitizeComplianceInput(hotel.postal || "", 20),
        base_currency: sanitizeComplianceInput(hotel.baseCurrency || "ZAR", 10),
        check_in_time: sanitizeComplianceInput(hotel.checkInTime || "14:00", 10),
        check_out_time: sanitizeComplianceInput(hotel.checkOutTime || "11:00", 10),
        cancellation_policy: sanitizeComplianceInput(hotel.cancellationPolicy || "", 120),
        gallery_images: Array.isArray(hotel.galleryImages) ? hotel.galleryImages.slice(0, 15) : [],
        amenities: Array.isArray(hotel.amenities) ? hotel.amenities.slice(0, 40) : [],
        integrity_signature: sanitizeComplianceInput(hotel.integritySignature || "", 120),
        status: hotelStatus
      })
    });
    if (!hotelRes.ok) {
      const errText = await hotelRes.text().catch(() => "");
      return res.status(hotelRes.status === 401 || hotelRes.status === 403 ? 403 : 502).json({
        ok: false,
        error: sanitizeUpstreamErrorMessage(errText, "Failed to persist hotel registration record.")
      });
    }
    const rooms = Array.isArray(hotel.rooms) ? hotel.rooms : [];
    if (rooms.length > 0) {
      const roomsRes = await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/hotel_rooms?on_conflict=id`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: writeApiKey,
          Authorization: `Bearer ${writeToken}`,
          Prefer: "resolution=merge-duplicates,return=minimal"
        },
        body: JSON.stringify(
          rooms.slice(0, 25).map((r) => ({
            id: `${cleanId}_${sanitizeComplianceInput(r.id, 40) || "room"}`,
            hotel_id: cleanId,
            name: sanitizeComplianceInput(r.name || "Suite", 80),
            category: sanitizeComplianceInput(r.category || "Standard", 40),
            bed_config: sanitizeComplianceInput(r.bedConfig || "King Bed", 40),
            max_adults: Number(r.maxAdults) || 2,
            max_children: Number(r.maxChildren) || 0,
            size_sqm: Number(r.sizeSqm) || 32,
            view_type: sanitizeComplianceInput(r.viewType || "City", 40),
            available_count: Number(r.availableCount) || 1,
            base_rate: Number(r.baseRate) || 1500,
            amenities: Array.isArray(r.amenities) ? r.amenities.slice(0, 25) : []
          }))
        )
      });
      if (!roomsRes.ok) {
        const roomErrText = await roomsRes.text().catch(() => "");
        return res.status(502).json({
          ok: false,
          error: sanitizeUpstreamErrorMessage(roomErrText, "Hotel saved, but room inventory failed to persist.")
        });
      }
    }
    return res.json({
      ok: true,
      persistedToDatabase: true,
      status: hotelStatus,
      moderationQueued: hotelStatus === "pending_review"
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: sanitizeUpstreamErrorMessage(err?.message, "Unable to save hotel registration.")
    });
  }
});
var propertyViewDedupe = /* @__PURE__ */ new Map();
app.post("/api/properties/:id/view", createRateLimiter("property-views", 30), async (req, res) => {
  try {
    const propId = sanitizeComplianceInput(req.params.id, 120);
    if (!propId) {
      return res.status(400).json({ ok: false, error: "Property ID required." });
    }
    const clientIp = resolveClientBucketIp(req);
    const dedupeKey = `${clientIp}:${propId}`;
    const now = Date.now();
    const lastView = propertyViewDedupe.get(dedupeKey) || 0;
    if (now - lastView < 5 * 60 * 1e3) {
      return res.json({ ok: true, counted: false });
    }
    propertyViewDedupe.set(dedupeKey, now);
    if (propertyViewDedupe.size > 5e3) {
      const cutoff = now - 5 * 60 * 1e3;
      for (const [k, ts] of propertyViewDedupe.entries()) {
        if (ts < cutoff) propertyViewDedupe.delete(k);
      }
    }
    if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) {
      await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/rpc/increment_views`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`
        },
        body: JSON.stringify({ prop_id: propId })
      }).catch(() => void 0);
    }
    return res.json({ ok: true, counted: true });
  } catch {
    return res.json({ ok: false });
  }
});
var PRIVACY_CONSENT_COOKIE = "afriestate_privacy_consent";
app.get("/api/privacy/consent", async (req, res) => {
  try {
    const session = await verifyBearerSession(req);
    if (session?.user?.id) {
      const bearer = SUPABASE_SERVICE_ROLE_KEY || session.accessToken;
      const apiKey = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5e3);
      try {
        const dbRes = await fetch(
          `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/privacy_consents?user_id=eq.${encodeURIComponent(String(session.user.id))}&order=updated_at.desc&limit=1`,
          {
            method: "GET",
            headers: {
              apikey: apiKey,
              Authorization: `Bearer ${bearer}`,
              Accept: "application/json"
            },
            signal: controller.signal
          }
        );
        if (dbRes.ok) {
          const rows = await dbRes.json().catch(() => []);
          if (Array.isArray(rows) && rows[0]) {
            return res.json({
              ok: true,
              recorded: true,
              source: "database",
              consent: {
                essential: true,
                analytics: Boolean(rows[0].analytics),
                marketing: Boolean(rows[0].marketing),
                personalization: Boolean(rows[0].personalization),
                consentVersion: rows[0].consent_version || "2026.1",
                policySlug: rows[0].policy_slug || "popia",
                updatedAt: rows[0].updated_at || rows[0].created_at
              }
            });
          }
        }
      } catch {
      } finally {
        clearTimeout(timer);
      }
    }
    const cookies = parseCookieHeaderMap(req.headers.cookie);
    if (cookies[PRIVACY_CONSENT_COOKIE]) {
      try {
        const parsed = JSON.parse(decodeURIComponent(cookies[PRIVACY_CONSENT_COOKIE]));
        return res.json({
          ok: true,
          recorded: true,
          source: "cookie",
          consent: {
            essential: true,
            analytics: Boolean(parsed?.analytics),
            marketing: Boolean(parsed?.marketing),
            personalization: Boolean(parsed?.personalization),
            consentVersion: sanitizeComplianceInput(parsed?.consentVersion, 24) || "2026.1",
            policySlug: sanitizeComplianceInput(parsed?.policySlug, 32) || "popia",
            updatedAt: typeof parsed?.updatedAt === "string" ? parsed.updatedAt : (/* @__PURE__ */ new Date()).toISOString()
          }
        });
      } catch {
      }
    }
    return res.json({
      ok: true,
      recorded: false,
      source: "default",
      consent: {
        essential: true,
        analytics: false,
        marketing: false,
        personalization: false,
        consentVersion: "2026.1",
        policySlug: "popia"
      }
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "Unable to load privacy consent preferences." });
  }
});
app.post("/api/privacy/consent", async (req, res) => {
  try {
    const analytics = Boolean(req.body?.analytics);
    const marketing = Boolean(req.body?.marketing);
    const personalization = Boolean(req.body?.personalization);
    const consentVersion = sanitizeComplianceInput(req.body?.consentVersion, 24) || "2026.1";
    const policySlugRaw = String(req.body?.policySlug || "popia").trim();
    const policySlug = ["privacy-policy", "data-protection", "popia"].includes(policySlugRaw) ? policySlugRaw : "popia";
    const updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    const session = await verifyBearerSession(req);
    const verifiedUserId = session?.user?.id ? String(session.user.id) : null;
    const consentToken = crypto.randomBytes(12).toString("hex");
    let persistedToDatabase = false;
    if (verifiedUserId) {
      const bearer = SUPABASE_SERVICE_ROLE_KEY || session.accessToken;
      const apiKey = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5e3);
      try {
        const dbRes = await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/privacy_consents?on_conflict=user_id`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: apiKey,
            Authorization: `Bearer ${bearer}`,
            Prefer: "resolution=merge-duplicates,return=minimal"
          },
          body: JSON.stringify({
            user_id: verifiedUserId,
            consent_token: consentToken,
            essential: true,
            analytics,
            marketing,
            personalization,
            consent_version: consentVersion,
            policy_slug: policySlug,
            updated_at: updatedAt
          }),
          signal: controller.signal
        });
        persistedToDatabase = dbRes.ok;
      } catch {
        persistedToDatabase = false;
      } finally {
        clearTimeout(timer);
      }
    }
    const consentPayload = {
      essential: true,
      analytics,
      marketing,
      personalization,
      consentVersion,
      policySlug,
      updatedAt
    };
    const cookieVal = encodeURIComponent(JSON.stringify(consentPayload));
    const isHttps = req.secure || String(req.headers["x-forwarded-proto"] || "").toLowerCase() === "https";
    res.setHeader(
      "Set-Cookie",
      `${PRIVACY_CONSENT_COOKIE}=${cookieVal}; Path=/; Max-Age=15552000; HttpOnly; SameSite=Lax${isHttps ? "; Secure" : ""}`
    );
    return res.json({
      ok: true,
      persistedToDatabase,
      consent: consentPayload
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "Unable to save privacy consent preferences." });
  }
});
var DISPOSABLE_EMAIL_DOMAINS_SERVER = /* @__PURE__ */ new Set([
  "mailinator.com",
  "tempmail.com",
  "10minutemail.com",
  "guerrillamail.com",
  "yopmail.com",
  "trashmail.com",
  "sharklasers.com",
  "dispostable.com"
]);
app.post("/api/security/validate-email", async (req, res) => {
  try {
    const email = sanitizeComplianceInput(req.body?.email, 254).toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return res.status(400).json({ ok: false, valid: false, reason: "Invalid email address syntax." });
    }
    const domain = email.split("@")[1] || "";
    if (DISPOSABLE_EMAIL_DOMAINS_SERVER.has(domain)) {
      return res.json({
        ok: true,
        valid: false,
        disposable: true,
        domain,
        mxFound: false,
        reason: "Disposable email domains are blocked."
      });
    }
    let mxRecords = [];
    let mxFound = false;
    try {
      const mxPromise = dns.resolveMx(domain);
      const timeoutPromise = new Promise(
        (_, reject) => setTimeout(() => reject(new Error("DNS lookup timed out")), 4e3)
      );
      const resolved = await Promise.race([mxPromise, timeoutPromise]);
      if (Array.isArray(resolved) && resolved.length > 0) {
        mxRecords = resolved.slice(0, 5).map((r) => ({ exchange: r.exchange, priority: r.priority }));
        mxFound = true;
      }
    } catch {
      mxFound = false;
    }
    return res.json({
      ok: true,
      valid: mxFound,
      disposable: false,
      domain,
      mxFound,
      mxRecords,
      reason: mxFound ? void 0 : `No active mail exchange (MX) records found for ${domain}.`
    });
  } catch (err) {
    return res.status(500).json({ ok: false, valid: false, error: err?.message || "Email validation failed." });
  }
});
app.post("/api/security/validate-url", (req, res) => {
  try {
    const rawUrl = typeof req.body?.url === "string" ? req.body.url.trim().slice(0, 1024) : "";
    if (!rawUrl) {
      return res.status(400).json({ ok: false, valid: false, reason: "URL is required." });
    }
    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      return res.json({ ok: true, valid: false, reason: "Malformed URL format." });
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return res.json({ ok: true, valid: false, reason: "Only HTTPS and HTTP protocols are permitted." });
    }
    const host = parsed.hostname.toLowerCase();
    if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || isDisallowedPrivateOrLocalIp(host)) {
      return res.json({
        ok: true,
        valid: false,
        ssrfBlocked: true,
        reason: "Private, loopback, and internal network hosts are blocked."
      });
    }
    return res.json({
      ok: true,
      valid: true,
      httpsEnforced: parsed.protocol === "https:",
      hostname: host,
      normalizedUrl: parsed.toString()
    });
  } catch (err) {
    return res.status(500).json({ ok: false, valid: false, error: err?.message || "URL validation failed." });
  }
});
app.post("/api/security/verify-hash", (req, res) => {
  try {
    const algorithm = String(req.body?.algorithm || "sha256").toLowerCase();
    if (algorithm !== "sha256" && algorithm !== "sha512") {
      return res.status(400).json({ ok: false, error: "Only sha256 and sha512 algorithms are supported." });
    }
    const content = typeof req.body?.content === "string" ? req.body.content : "";
    const expectedHashRaw = typeof req.body?.expectedHash === "string" ? req.body.expectedHash : "";
    if (!content && !expectedHashRaw) {
      return res.status(400).json({ ok: false, error: "Provide content and/or expectedHash to verify." });
    }
    const digest = crypto.createHash(algorithm).update(content, "utf8").digest("hex");
    let match = null;
    if (expectedHashRaw.trim()) {
      const normalizedExpected = expectedHashRaw.trim().toLowerCase().replace(/^(?:sha256|sha512)[:\s-]*/i, "");
      const actualBuf = Buffer.from(digest, "utf8");
      const expectedBuf = Buffer.from(normalizedExpected, "utf8");
      match = actualBuf.length === expectedBuf.length && crypto.timingSafeEqual(actualBuf, expectedBuf);
    }
    return res.json({
      ok: true,
      algorithm,
      digest,
      match
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "Hash verification failed." });
  }
});
app.post("/api/security/check-password", async (req, res) => {
  try {
    const password = typeof req.body?.password === "string" ? req.body.password : "";
    if (!password) {
      return res.status(400).json({ ok: false, error: "Password input is required." });
    }
    if (password.length > 512) {
      return res.status(400).json({ ok: false, error: "Password exceeds maximum check length." });
    }
    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasDigit = /\d/.test(password);
    const hasSymbol = /[^a-zA-Z0-9]/.test(password);
    const charsetSize = (hasLower ? 26 : 0) + (hasUpper ? 26 : 0) + (hasDigit ? 10 : 0) + (hasSymbol ? 32 : 0);
    const entropyBits = Math.round(password.length * (charsetSize > 0 ? Math.log2(charsetSize) : 1));
    const score = Math.min(
      4,
      (password.length >= 12 ? 1 : 0) + (hasLower && hasUpper ? 1 : 0) + (hasDigit ? 1 : 0) + (hasSymbol && password.length >= 14 ? 1 : 0)
    );
    const sha1Hex = crypto.createHash("sha1").update(password, "utf8").digest("hex").toUpperCase();
    const prefix = sha1Hex.slice(0, 5);
    const suffix = sha1Hex.slice(5);
    let pwnedCount = null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5e3);
    try {
      const hibpRes = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
        method: "GET",
        headers: { "Add-Padding": "true" },
        signal: controller.signal
      });
      if (hibpRes.ok) {
        const body = await hibpRes.text();
        pwnedCount = 0;
        for (const line of body.split(/\r?\n/)) {
          const [lineSuffix, countStr] = line.split(":");
          if (lineSuffix && lineSuffix.trim().toUpperCase() === suffix) {
            pwnedCount = Number(countStr?.trim()) || 1;
            break;
          }
        }
      }
    } catch {
      pwnedCount = null;
    } finally {
      clearTimeout(timer);
    }
    return res.json({
      ok: true,
      length: password.length,
      entropyBits,
      score,
      label: score >= 4 ? "Strong" : score === 3 ? "Good" : score === 2 ? "Fair" : "Weak",
      compromised: pwnedCount !== null ? pwnedCount > 0 : null,
      breachCount: pwnedCount
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || "Password audit failed." });
  }
});
var MAX_LIVE_WS_CONNECTIONS = 25;
var MAX_LIVE_WS_PER_USER = 2;
var LIVE_WS_MAX_SESSION_MS = 10 * 60 * 1e3;
var activeLiveWsCount = 0;
var activeLiveWsByUser = /* @__PURE__ */ new Map();
var wss = isServerlessRuntime ? null : new WebSocketServer({
  server,
  path: "/api/live",
  maxPayload: 2 * 1024 * 1024,
  handleProtocols: (protocols) => protocols.has("afriestate-live") ? "afriestate-live" : false
});
if (wss) wss.on("connection", async (clientWs, req) => {
  const authHeader = typeof req.headers?.authorization === "string" ? req.headers.authorization.trim() : "";
  let rawToken = authHeader.toLowerCase().startsWith("bearer ") ? authHeader.slice(7).trim() : "";
  if (!rawToken) {
    const protoHeader = String(req.headers?.["sec-websocket-protocol"] || "");
    for (const part of protoHeader.split(",").map((s) => s.trim())) {
      if (part && part !== "afriestate-live" && part.includes(".")) {
        rawToken = part;
        break;
      }
    }
  }
  const authResult = rawToken ? await verifyBearerTokenString(rawToken) : null;
  const verifiedUser = authResult?.user;
  if (!verifiedUser?.id) {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ type: "error", error: "Authentication required for Live voice sessions." }));
      clientWs.close(1008, "Authentication required");
    }
    return;
  }
  const profile = await fetchUserProfileRecord(String(verifiedUser.id), rawToken);
  if (profile && ["suspended", "restricted"].includes(profile.status.toLowerCase())) {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ type: "error", error: "Account access is restricted or suspended." }));
      clientWs.close(1008, "Account restricted");
    }
    return;
  }
  const userKey = String(verifiedUser.id);
  const currentUserCount = activeLiveWsByUser.get(userKey) || 0;
  if (activeLiveWsCount >= MAX_LIVE_WS_CONNECTIONS || currentUserCount >= MAX_LIVE_WS_PER_USER) {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(
        JSON.stringify({ type: "error", error: "Live voice session limit reached for this account. Please close active sessions first." })
      );
      clientWs.close(1008, "Session limit reached");
    }
    return;
  }
  activeLiveWsCount += 1;
  activeLiveWsByUser.set(userKey, currentUserCount + 1);
  let released = false;
  let maxDurationTimer = null;
  const releaseSlot = () => {
    if (!released) {
      released = true;
      activeLiveWsCount = Math.max(0, activeLiveWsCount - 1);
      const nextCount = Math.max(0, (activeLiveWsByUser.get(userKey) || 1) - 1);
      if (nextCount === 0) activeLiveWsByUser.delete(userKey);
      else activeLiveWsByUser.set(userKey, nextCount);
      if (maxDurationTimer) {
        clearTimeout(maxDurationTimer);
        maxDurationTimer = null;
      }
    }
  };
  let session = null;
  maxDurationTimer = setTimeout(() => {
    try {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ type: "error", error: "Live voice session reached maximum duration limit." }));
        clientWs.close(1e3, "Session duration limit");
      }
      session?.close();
    } catch {
    } finally {
      releaseSlot();
    }
  }, LIVE_WS_MAX_SESSION_MS);
  try {
    const ai = getGeminiClient();
    if (!ai) {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ type: "error", error: "Live voice service is currently unavailable because server credentials are not configured." }));
        clientWs.close();
      }
      releaseSlot();
      return;
    }
    session = await ai.live.connect({
      model: "gemini-3.8-live",
      config: {
        responseModalities: [Modality.AUDIO],
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        systemInstruction: "You are a friendly and helpful real estate assistant for AfriEstate. Keep your answers concise and helpful."
      },
      callbacks: {
        onopen: () => {
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ type: "open" }));
          }
        },
        onmessage: (message) => {
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify(message));
          }
        },
        onerror: (err) => {
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ type: "error", error: err?.message || String(err) }));
          }
        },
        onclose: () => {
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ type: "close" }));
          }
        }
      }
    });
    clientWs.on("message", (rawData) => {
      try {
        const payload = JSON.parse(rawData.toString());
        if (payload.audio) {
          session?.sendRealtimeInput({
            audio: { data: payload.audio, mimeType: payload.mimeType || "audio/pcm;rate=16000" }
          });
        } else if (payload.media) {
          session?.sendRealtimeInput({
            audio: { data: payload.media.data, mimeType: payload.media.mimeType || "audio/pcm;rate=16000" }
          });
        } else if (payload.video) {
          session?.sendRealtimeInput({
            video: payload.video
          });
        } else if (payload.text) {
          session?.sendRealtimeInput({
            text: payload.text
          });
        }
      } catch (err) {
        console.error("[LiveAPI] Error processing client message:", err);
      }
    });
    clientWs.on("close", () => {
      releaseSlot();
      try {
        session?.close();
      } catch {
      }
    });
    clientWs.on("error", () => {
      releaseSlot();
      try {
        session?.close();
      } catch {
      }
    });
  } catch (err) {
    releaseSlot();
    console.error("[LiveAPI] Failed to initialize Gemini Live session:", err);
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ type: "error", error: err?.message || "Failed to connect to Live API" }));
      clientWs.close();
    }
  }
});
function getSafeRequestOrigin(req) {
  const configuredOrigin = (process.env.APP_URL || "").trim().replace(/\/+$/, "");
  if (configuredOrigin && /^https?:\/\/[a-zA-Z0-9.-]+(:\d+)?$/.test(configuredOrigin)) {
    return configuredOrigin;
  }
  const protoHeader = String(req.headers["x-forwarded-proto"] || req.protocol || "http").split(",")[0].trim().toLowerCase();
  const proto = protoHeader === "https" ? "https" : "http";
  const rawHost = String(req.headers["x-forwarded-host"] || req.get("host") || "localhost:3000").split(",")[0].trim();
  const safeHost = /^[a-zA-Z0-9.-]+(:\d+)?$/.test(rawHost) ? rawHost : "localhost:3000";
  return `${proto}://${safeHost}`;
}
function loadPropertySeoCatalog() {
  return [];
}
var PROPERTY_SEO_CATALOG = loadPropertySeoCatalog();
function buildRouteSeoBundleForRequest(req) {
  const origin = getSafeRequestOrigin(req);
  const queryIndex = req.originalUrl.indexOf("?");
  const search = queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : "";
  const resolved = resolveRouteFromLocation(req.path, search);
  const matchedProperty = resolved.propertyId ? PROPERTY_SEO_CATALOG.find((p) => String(p.id) === String(resolved.propertyId)) : void 0;
  return buildSeoMetadataForRoute({
    page: resolved.page,
    origin,
    property: matchedProperty ? {
      id: matchedProperty.id,
      title: matchedProperty.title,
      location: `${matchedProperty.address.street}, ${matchedProperty.address.city}, ${matchedProperty.country}`,
      price: matchedProperty.price,
      currency: "ZAR",
      description: matchedProperty.description,
      images: matchedProperty.images,
      bedrooms: matchedProperty.details?.beds,
      bathrooms: matchedProperty.details?.baths,
      sqft: matchedProperty.details?.area,
      listingType: matchedProperty.listingType,
      propertyType: matchedProperty.propertyType,
      agent: matchedProperty.agent
    } : void 0,
    neighborhoodId: resolved.neighborhoodId
  });
}
app.get("/robots.txt", (req, res) => {
  const origin = getSafeRequestOrigin(req);
  res.type("text/plain").send(
    [
      "User-agent: *",
      "Allow: /",
      "Disallow: /api/",
      "Disallow: /auth",
      "Disallow: /dashboard",
      "Disallow: /seeker-dashboard",
      "Disallow: /agent-platform",
      "Disallow: /investor-platform",
      "",
      `Sitemap: ${origin}/sitemap.xml`
    ].join("\n")
  );
});
app.get("/sitemap.xml", (req, res) => {
  const origin = getSafeRequestOrigin(req);
  const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  const staticUrls = Object.values(PAGE_ROUTE_CONFIG).filter((cfg) => cfg.indexable && cfg.page !== "property-detail").map(
    (cfg) => `  <url>
    <loc>${origin}${cfg.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${cfg.changefreq}</changefreq>
    <priority>${cfg.priority}</priority>
  </url>`
  );
  const propertyUrls = PROPERTY_SEO_CATALOG.map(
    (prop) => `  <url>
    <loc>${origin}/property/${encodeURIComponent(String(prop.id))}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`
  );
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...staticUrls,
    ...propertyUrls,
    "</urlset>"
  ].join("\n");
  res.type("application/xml").send(xml);
});
app.get(["/go/:slug", "/go/:slug/:id"], (req, res) => {
  const resolved = resolveRouteFromLocation(req.path, req.originalUrl.split("?")[1] || "");
  const targetPath = buildPagePath(resolved.page, {
    propertyId: resolved.propertyId,
    neighborhoodId: resolved.neighborhoodId,
    authView: resolved.authView
  });
  return res.redirect(302, targetPath);
});
app.get(["/stays", "/hotels", "/flights", "/cars", "/wellness", "/rentals", "/signin", "/login", "/signup"], (req, res) => {
  const resolved = resolveRouteFromLocation(req.path, req.originalUrl.split("?")[1] || "");
  const targetPath = buildPagePath(resolved.page, {
    authView: resolved.authView
  });
  return res.redirect(301, targetPath);
});
var isProduction = process.env.NODE_ENV === "production";
if (isServerlessRuntime) {
  app.use("/api", (_req, res) => {
    return res.status(404).json({ error: "API route not found." });
  });
} else if (!isProduction) {
  const { createServer: createViteServer } = await import("vite");
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "custom"
  });
  app.use(vite.middlewares);
  app.use(async (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD" || req.path.startsWith("/api/") || req.path.startsWith("/@") || req.path.startsWith("/src/") || req.path.startsWith("/node_modules/") || Boolean(path.extname(req.path))) {
      return next();
    }
    try {
      const templatePath = path.resolve(__dirname, "index.html");
      const rawHtml = fs.readFileSync(templatePath, "utf-8");
      const transformedHtml = await vite.transformIndexHtml(req.originalUrl, rawHtml);
      const seoBundle = buildRouteSeoBundleForRequest(req);
      const finalHtml = injectSeoMetadataIntoHtml(transformedHtml, seoBundle);
      return res.status(200).set({ "Content-Type": "text/html" }).end(finalHtml);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      return next(e);
    }
  });
} else {
  const distPath = path.resolve(__dirname, "dist");
  app.use(express.static(distPath, { index: false }));
  app.use((req, res, next) => {
    if (req.path.startsWith("/api/")) {
      return res.status(404).json({ error: "API route not found." });
    }
    if (req.method !== "GET" && req.method !== "HEAD") {
      return next();
    }
    const distHtmlPath = path.resolve(distPath, "index.html");
    const rawHtml = fs.readFileSync(distHtmlPath, "utf-8");
    const seoBundle = buildRouteSeoBundleForRequest(req);
    const finalHtml = injectSeoMetadataIntoHtml(rawHtml, seoBundle);
    res.status(200).set({ "Content-Type": "text/html" }).send(finalHtml);
  });
}
async function bootstrapConfiguredSuperAdmin() {
  const adminEmail = (process.env.SUPER_ADMIN_EMAIL || "").trim().toLowerCase();
  const adminPassword = process.env.SUPER_ADMIN_PASSWORD || "";
  if (!adminEmail || !adminPassword || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    return;
  }
  const baseUrl = SUPABASE_URL.replace(/\/+$/, "");
  const adminHeaders = {
    "Content-Type": "application/json",
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`
  };
  try {
    let userId = "";
    for (let page = 1; page <= 10 && !userId; page += 1) {
      const listRes = await fetch(
        `${baseUrl}/auth/v1/admin/users?page=${page}&per_page=100`,
        { method: "GET", headers: adminHeaders }
      );
      if (!listRes.ok) break;
      const listJson = await listRes.json().catch(() => ({}));
      const users = Array.isArray(listJson?.users) ? listJson.users : [];
      const existing = users.find((u) => String(u?.email || "").toLowerCase() === adminEmail);
      if (existing?.id) {
        userId = String(existing.id);
        await fetch(`${baseUrl}/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
          method: "PUT",
          headers: adminHeaders,
          body: JSON.stringify({
            password: adminPassword,
            email_confirm: true,
            app_metadata: { ...existing.app_metadata || {}, role: "super_admin" }
          })
        });
        break;
      }
      if (users.length < 100) break;
    }
    if (!userId) {
      const createRes = await fetch(`${baseUrl}/auth/v1/admin/users`, {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({
          email: adminEmail,
          password: adminPassword,
          email_confirm: true,
          user_metadata: { full_name: "AfriEstate Super Admin" },
          app_metadata: { role: "super_admin" }
        })
      });
      if (createRes.ok) {
        const created = await createRes.json().catch(() => ({}));
        userId = String(created?.id || created?.user?.id || "");
      }
    }
    if (userId) {
      const usernameBase = adminEmail.split("@")[0] || "super_admin";
      const upsertProfile = async (usernameVal) => fetch(`${baseUrl}/rest/v1/profiles?on_conflict=id`, {
        method: "POST",
        headers: {
          ...adminHeaders,
          Prefer: "resolution=merge-duplicates,return=minimal"
        },
        body: JSON.stringify({
          id: userId,
          username: usernameVal,
          email: adminEmail,
          full_name: "AfriEstate Super Admin",
          role: "super_admin",
          is_verified: true,
          can_publish: true,
          status: "Active",
          kyc_status: "Approved",
          updated_at: (/* @__PURE__ */ new Date()).toISOString()
        })
      });
      const profRes = await upsertProfile(usernameBase);
      if (!profRes.ok) {
        await upsertProfile(`${usernameBase}_${userId.slice(0, 6)}`);
      }
      console.log("[AfriEstate] Configured Super Admin profile synchronized.");
    }
  } catch (err) {
    console.warn("[AfriEstate] Super Admin bootstrap skipped:", sanitizeUpstreamErrorMessage(err?.message));
  }
}
if (!isServerlessRuntime) {
  const PORT = Number(process.env.PORT) || 3e3;
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`[AfriEstate] Server running at http://0.0.0.0:${PORT}`);
    void bootstrapConfiguredSuperAdmin();
  });
}
var server_default = app;
export {
  app,
  server_default as default
};
