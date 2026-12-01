// The only place that registers the service worker. It never registers in dev, in an
// iframe or on a Lovable preview host, where a worker would keep serving stale pages.
const SW_PATH = "/sw.js";

const PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const LOVABLE_APP_DOMAINS = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];
const LOVABLE_PROJECT_DOMAINS = ["lovableproject.com", "lovableproject-dev.com", "beta.lovable.dev"];

export function isPreviewHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (LOVABLE_PROJECT_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`))) return true;
  if (!LOVABLE_APP_DOMAINS.some((d) => host.endsWith(d))) return false;
  const label = host.split(".")[0] ?? "";
  return PREVIEW_LABEL.test(label) || /^project--.+-dev$/.test(label);
}

function inIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

async function unregisterAppWorkers(): Promise<void> {
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(
    registrations
      .filter((registration) => {
        const worker = registration.active ?? registration.waiting ?? registration.installing;
        return worker ? new URL(worker.scriptURL).pathname === SW_PATH : false;
      })
      .map((registration) => registration.unregister()),
  );
}

export async function registerServiceWorker(): Promise<void> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    const refused =
      !import.meta.env.PROD ||
      inIframe() ||
      isPreviewHost(window.location.hostname) ||
      new URLSearchParams(window.location.search).get("sw") === "off";
    if (refused) {
      await unregisterAppWorkers();
      return;
    }
    const registration = await navigator.serviceWorker.register(SW_PATH, { scope: "/" });
    // The worker only caches pages loaded after it took control: keep the current one too.
    try {
      const cache = await caches.open(`workbox-runtime-${registration.scope}`);
      if (!(await cache.match(window.location.pathname))) {
        await cache.add(window.location.pathname);
      }
    } catch {
      // Offline copy of this page is best effort.
    }
  } catch {
    // Installability never depends on the worker; the app keeps working online.
  }
}
