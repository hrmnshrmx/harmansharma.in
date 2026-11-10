/**
 * Cloudflare Pages Function
 *
 * Public URL:
 *   /api/expenses/download
 *
 * Fetches HarmanExpenses.apk from the latest private GitHub release
 * and streams it to the visitor.
 *
 * Environment variable required:
 *   GH_PAT
 */

export async function onRequest(context) {
  const { env } = context;

  const token = env.GH_PAT;
  const repo = "hrmnshrmx/Monthlyexpense";
  const assetName = "HarmanExpenses.apk";

  if (!token) {
    return new Response("Harman Expenses APK download is not configured.", {
      status: 503,
    });
  }

  const ghHeaders = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "harmansharma-website",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  try {
    // 1. Get the latest published release.
    const releaseResponse = await fetch(
      `https://api.github.com/repos/${repo}/releases/latest`,
      {
        headers: ghHeaders,
      }
    );

    if (!releaseResponse.ok) {
      return new Response(
        `Could not read latest Harman Expenses release (${releaseResponse.status}).`,
        { status: 502 }
      );
    }

    const release = await releaseResponse.json();

    // 2. Find HarmanExpenses.apk.
    const asset = (release.assets || []).find(
      (item) => item.name === assetName
    );

    if (!asset) {
      return new Response(
        `Could not find ${assetName} in the latest Harman Expenses release.`,
        { status: 404 }
      );
    }

    // 3. Request the private release asset.
    // GitHub may return a redirect to a temporary signed URL.
    // Handle that redirect and remove the GitHub auth header
    // before requesting the signed URL.
    let apkResponse = await fetch(asset.url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/octet-stream",
        "User-Agent": "harmansharma-website",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      redirect: "manual",
    });

    if (apkResponse.status >= 300 && apkResponse.status < 400) {
      const location = apkResponse.headers.get("Location");

      if (!location) {
        return new Response("GitHub download redirect is missing.", {
          status: 502,
        });
      }

      apkResponse = await fetch(location, {
        headers: {
          "User-Agent": "harmansharma-website",
        },
      });
    }

    if (!apkResponse.ok || !apkResponse.body) {
      return new Response(
        `Harman Expenses APK download failed (${apkResponse.status}).`,
        { status: 502 }
      );
    }

    // 4. Stream APK to the visitor.
    return new Response(apkResponse.body, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.android.package-archive",
        "Content-Disposition": `attachment; filename="${assetName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Harman Expenses APK download error:", error);

    return new Response("Unable to download Harman Expenses APK right now.", {
      status: 500,
    });
  }
}
