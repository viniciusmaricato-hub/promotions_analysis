/* Runtime config for the Promotions Monitor API integration.
   The API requires an X-Api-Key (pm_...) and only accepts browser requests
   from whitelisted origins. Set the key here or at runtime via
   localStorage.setItem("beto.apiKey", "pm_..."). When the API is unreachable
   or no key is set, the feed falls back to bundled sample data. */

window.BETO_CONFIG = {
  apiBaseUrl: localStorage.getItem("beto.apiBaseUrl") || "https://promotions-monitor.replit.app/api",
  apiKey: localStorage.getItem("beto.apiKey") || "pm_342a3762860dedc014042ec3208285c79a885495a2163fca",
  // Only LLM-verified promotions have offer fields populated.
  confidenceScore: "High"
};
