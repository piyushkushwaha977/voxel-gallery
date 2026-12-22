/**
 * Every browser context the harness opens comes from here.
 *
 * Clerk's bot protection loads a script from cdn.protect.clerk.com that probes
 * *.client.protect.clerk.com on odd ports (8443, 18443, 2082, 992). Those requests
 * never answer, so a page never reaches "networkidle" and every goto times out. The
 * probes draw nothing, so dropping them changes no pixel.
 */
export async function newContext(browser, options) {
  const ctx = await browser.newContext(options);
  await ctx.route(/\.protect\.clerk\.com/, (route) => route.abort());
  return ctx;
}
