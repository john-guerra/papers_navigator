// Before a deploy: the header's conference menu links to every other conference's siteUrl
// (src/lib/conferenceSwitch.js), so each of those sites must already be live, or the menu
// ships a link to a 404. Deploy a new conference first, then redeploy the others.
// CLI (scripts/deploy.sh): CONFERENCE=<id> node scripts/checkSites.js → exit 1 if any is down
import { fileURLToPath } from "node:url";
import { getConferenceId } from "../src/lib/conference.js";
import { loadAllConferenceConfigs } from "../src/lib/conferenceSwitch.js";

const TIMEOUT_MS = 10_000;

/** The other conferences (with a siteUrl) whose site doesn't answer 2xx. */
export async function unreachableSites(configs, currentId, fetchFn = fetch) {
  const others = configs.filter((c) => c.id !== currentId && c.siteUrl);
  const results = await Promise.all(
    others.map(async (c) => {
      try {
        const response = await fetchFn(c.siteUrl, {
          method: "HEAD",
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        return response.ok
          ? null
          : { name: c.name, siteUrl: c.siteUrl, status: response.status };
      } catch (error) {
        const timedOut = error.name === "TimeoutError";
        return {
          name: c.name,
          siteUrl: c.siteUrl,
          status: timedOut
            ? `timed out after ${TIMEOUT_MS / 1000} s`
            : error.message,
        };
      }
    }),
  );
  return results.filter(Boolean);
}

async function main() {
  const down = await unreachableSites(
    await loadAllConferenceConfigs(),
    getConferenceId(),
  );
  for (const site of down)
    console.error(
      `✗ ${site.name} isn't live at ${site.siteUrl} (${site.status}): the conference menu would link to it. Deploy it first.`,
    );
  process.exit(down.length ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
