// app/api/redirect/route.js
import { NextResponse } from "next/server";

// Your target URLs
const CLEAN_URL = process.env.CLEAN_REDIRECT_URL || "https://example.com";
const OFFER_URL =
  process.env.OFFER_REDIRECT_URL || "https://monetized-offer.com/?aff_id=12345";

export async function GET(request) {
  // 1. Extract clues from the request
  const { searchParams } = new URL(request.url);
  const cid = searchParams.get("cid"); // Check for click ID in URL
  const gateFlag = request.cookies.get("gate")?.value; // Check for a gate cookie
  const userAgent = request.headers.get("user-agent");
  const referer = request.headers.get("referer");
  const cleanUrl = searchParams.get("clean_url") || CLEAN_URL;

  // 2. Bot/Reviewer Filtering (Critical Step)
  // If it looks like a bot or known review tool, serve the CLEAN_URL immediately.
  if (isBot(userAgent) || isKnownReviewer(referer)) {
    return NextResponse.redirect(cleanUrl);
  }

  // 3. Check for Paid Traffic Flags
  // This is where you check for signals from your ad click
  const isPaidTraffic = cid !== null || gateFlag === "ok";

  // 4. The Switch Logic
  const targetUrl = isPaidTraffic ? OFFER_URL : cleanUrl;

  // 5. Perform the Redirect
  return NextResponse.redirect(targetUrl);
}

// Helper function to detect common bots and headless browsers
function isBot(userAgent) {
  if (!userAgent) return true; // No UA? Likely a script.
  const bots = [
    /googlebot/,
    /bingbot/,
    /slurp/,
    /duckduckbot/,
    /baiduspider/,
    /yandexbot/,
    /exabot/,
    /facebot/,
    /facebookexternalhit/,
    /ia_archiver/,
    /ahrefs/,
    /semrush/,
    /petalbot/,
    /python-requests/,
    /curl/,
    /wget/,
    /playwright/,
    /puppeteer/,
    /headlesschrome/,
    /screenshot/,
    /monitoring/,
  ];
  return bots.some((bot) => bot.test(userAgent.toLowerCase()));
}

// Helper function to filter out known compliance and security scanners
function isKnownReviewer(referer) {
  if (!referer) return false;
  const reviewDomains = [
    "surfwatchlabs.com",
    "brandshield.com",
    "whitebulletin.com",
    "markmonitor.com",
    "corp.netflix.com", // Example corporate ASN review domain
  ];
  try {
    const url = new URL(referer);
    return reviewDomains.some((domain) => url.hostname.includes(domain));
  } catch (e) {
    return false;
  }
}
