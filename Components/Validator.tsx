"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function VerificationPage() {
  // States (only checkbox + finalization phase retained)
  const [isBot, setIsBot] = useState<boolean | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [finalProgress, setFinalProgress] = useState(0);
  const [finalDone, setFinalDone] = useState(false);
  const autoRedirectAfterFinal =
    process.env.NEXT_PUBLIC_AUTO_REDIRECT_AFTER_FINAL === "true";

  // Config
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || "example.com";
  const heading = process.env.NEXT_PUBLIC_VERIFY_TITLE || "Just a moment...";
  const line1 =
    process.env.NEXT_PUBLIC_VERIFY_LINE1 ||
    `Checking your browser before accessing ${siteName}`;
  const line2 =
    process.env.NEXT_PUBLIC_VERIFY_LINE2 || "Confirm you're human to continue.";
  const line3 =
    process.env.NEXT_PUBLIC_VERIFY_LINE3 ||
    "A quick finalization will run after confirmation.";
  const brand = process.env.NEXT_PUBLIC_BRAND_NAME || "YourBrand";
  const protectText =
    process.env.NEXT_PUBLIC_PROTECT_TEXT || "Performance & security by";
  // Removed initial timed loading phase
  const humanLink =
    process.env.NEXT_PUBLIC_VERIFY_HUMAN_LINK || "https://example.com";
  const botLink =
    process.env.NEXT_PUBLIC_VERIFY_BOT_LINK || "https://example.com/blocked";

  // Very light heuristic (placeholder; not secure)
  useEffect(() => {
    const suspected =
      navigator.webdriver ||
      (!("ontouchstart" in window) && !window.navigator.maxTouchPoints);
    let moved = false;
    const onMove = () => {
      moved = true;
      setIsBot(false);
    };
    window.addEventListener("mousemove", onMove, { once: true });
    const t = setTimeout(() => {
      if (!moved && suspected) setIsBot(true);
      else setIsBot(false);
    }, 700);
    return () => {
      clearTimeout(t);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  // Removed pre-checkbox progress phase

  const statusText = (() => {
    if (isBot === null) return "Checking environment";
    if (finalizing && !finalDone) return `Finalizing ${finalProgress}%`;
    if (finalDone) return "Ready";
    return "Awaiting confirmation";
  })();

  const continueLink = isBot ? botLink : humanLink;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f4f5f7] px-4 py-10 text-gray-700">
      <noscript>
        <div className="mb-4 max-w-lg rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          JavaScript is disabled in your browser. Please enable JavaScript and
          reload the page.
        </div>
      </noscript>
      <div className="w-full max-w-2xl rounded-md border border-gray-300 bg-white shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <h1 className="text-xl font-semibold tracking-tight text-gray-800">
            {heading}
          </h1>
          <div className="mt-1 text-[20px] sm:text-[22px] font-medium tracking-wide text-gray-600 break-all">
            {siteName}
          </div>
        </div>
        <div className="px-6 pb-8 pt-6">
          {finalizing && (
            <div className="mx-auto mb-6 flex flex-col items-center justify-center">
              <div
                className="relative h-16 w-16"
                role="status"
                aria-live="polite"
                aria-label={statusText}
              >
                <div className="absolute inset-0 rounded-full border-4 border-gray-200" />
                <div className="absolute inset-0 rounded-full border-4 border-orange-500 border-t-transparent animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-gray-600">
                  {finalProgress}%
                </div>
              </div>
            </div>
          )}
          <div className="mx-auto max-w-xl text-center">
            <p className="text-sm leading-relaxed text-gray-700">{line1}</p>
            <p className="mt-3 text-xs leading-relaxed text-gray-600">
              {line2}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-gray-500">
              {line3}
            </p>
          </div>
          <div className="mt-6" />

          {/* Checkbox action */}
          <div className="mt-6 rounded border border-gray-200 bg-gray-50 px-4 py-3 text-sm">
            <div className="flex flex-col gap-2">
              <label className="flex cursor-pointer select-none items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 cursor-pointer rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                  checked={confirmed}
                  disabled={finalizing || finalDone}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setConfirmed(checked);
                    if (checked && !finalizing && !finalDone) {
                      setFinalizing(true);
                      setFinalProgress(0);
                      const totalMs = 1800; // 1.8s final phase
                      const step = 60;
                      const steps = totalMs / step;
                      let i = 0;
                      const timer = setInterval(() => {
                        i++;
                        const pct = Math.min(
                          100,
                          Math.round((i / steps) * 100)
                        );
                        setFinalProgress(pct);
                        if (pct >= 100) {
                          clearInterval(timer);
                          setFinalizing(false);
                          setFinalDone(true);
                          if (autoRedirectAfterFinal) {
                            setTimeout(() => {
                              window.location.href = isBot
                                ? botLink
                                : humanLink;
                            }, 250);
                          }
                        }
                      }, step);
                    } else if (!checked) {
                      setFinalizing(false);
                      setFinalDone(false);
                      setFinalProgress(0);
                    }
                  }}
                />
                <span className="text-gray-700">
                  I confirm I am a real user and wish to proceed.
                  <span className="mt-1 block text-[11px] font-normal text-gray-500">
                    {!confirmed &&
                      !finalizing &&
                      !finalDone &&
                      "Check to start finalization."}
                    {confirmed &&
                      finalizing &&
                      `Finalizing (${finalProgress}%)...`}
                    {confirmed && finalDone && "Completed."}
                  </span>
                </span>
              </label>
              {confirmed && (finalizing || finalDone) && (
                <div className="mt-1">
                  <div className="mb-1 flex items-center justify-between text-[10px] font-medium text-gray-500">
                    <span>Finalization</span>
                    <span>{finalProgress}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded bg-gray-200">
                    <div
                      className="h-full bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 transition-[width] duration-75 ease-linear"
                      style={{ width: `${finalProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 text-center">
            <Link
              href={continueLink}
              aria-disabled={!confirmed || !finalDone}
              tabIndex={!confirmed || !finalDone ? -1 : 0}
              onClick={(e) => {
                if (!confirmed || !finalDone) {
                  e.preventDefault();
                  return;
                }
                if (continueLink.startsWith("http")) {
                  e.preventDefault();
                  window.location.href = continueLink;
                }
              }}
              className="inline-flex items-center rounded bg-orange-500 px-5 py-2.5 text-sm font-medium text-white shadow hover:bg-orange-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {!confirmed && "Waiting for confirmation"}
              {confirmed && !finalDone && "Finalizing..."}
              {confirmed && finalDone && "Continue"}
            </Link>
          </div>
        </div>
        <div className="border-t border-gray-200 bg-gray-50 px-6 py-4 text-[11px] leading-relaxed text-gray-500">
          <DiagnosticFooter brand={brand} protectText={protectText} />
        </div>
      </div>
    </main>
  );
}

// Separate small component for diagnostics/footer
function DiagnosticFooter({
  brand,
  protectText,
}: {
  brand: string;
  protectText: string;
}) {
  // Hydration-safe dynamic values: initialize stable placeholders, fill after mount.
  const [ip, setIp] = useState("0.0.0.0");
  const [rayId, setRayId] = useState<string>("...");
  const [timestamp, setTimestamp] = useState<string>("...");

  useEffect(() => {
    // IP (optional global)
    // @ts-expect-error optional global injection placeholder
    const globalIp =
      typeof window !== "undefined" ? window.IP_ADDRESS : undefined;
    if (globalIp && typeof globalIp === "string") setIp(globalIp);

    if (typeof window !== "undefined") {
      const path = window.location.pathname || "/";
      const base = path.length.toString(16);
      const rand = Math.random().toString(16).slice(2, 10);
      setRayId(`${base}-${rand}`);
      setTimestamp(new Date().toUTCString());
    }
  }, []);

  return (
    <div className="space-y-1.5">
      <p>
        {protectText}{" "}
        <span className="font-semibold text-gray-700">{brand}</span>
      </p>
      <p>
        Your IP: <span className="font-mono text-gray-700">{ip}</span>
        <span className="px-2">|</span>
        Ray ID: <span className="font-mono text-gray-700">{rayId}</span>
      </p>
      <p className="text-[10px]">{timestamp}</p>
    </div>
  );
}
