/**
 * Cloudflare Pages Function
 *
 * Public URL:
 *   /api/pingly/download
 *
 * Fetches Pingly.apk from the newest GitHub release of hrmnshrmx/pingly and
 * streams it to the visitor.
 *
 * Pingly's CI publishes every build as a *pre-release*, which
 * /releases/latest ignores, so this lists recent releases and takes the
 * newest one that has Pingly.apk attached.
 *
 * Environment variable required:
 *   GH_PAT (with read access to hrmnshrmx/pingly)
 */

export async function onRequest(context) {
  const { env } = context;

  const token = env.GH_PAT;
  const repo = "hrmnshrmx/pingly";
  const assetName = "Pingly.apk";

  if (!token) {
    return new Response("Pingly APK download is not configured.", {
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
    // 1. Newest releases first (pre-releases included, drafts skipped).
    const listResponse = await fetch(
      `https://api.github.com/repos/${repo}/releases?per_page=20`,
      { headers: ghHeaders }
    );

    if (!listResponse.ok) {
      return new Response(
        `Could not read Pingly releases (${listResponse.status}).`,
        { status: 502 }
      );
    }

    const releases = await listResponse.json();
    let asset = null;
    for (const release of releases || []) {
      if (release.draft) continue;
      asset = (release.assets || []).find((item) => item.name === assetName);
      if (asset) break;
    }

    if (!asset) {
      return new Response(`Could not find ${assetName} in recent Pingly releases.`, {
        status: 404,
      });
    }

    // 2. Request the release asset. GitHub may redirect to a temporary signed
    //    URL; follow it without the auth header.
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
        return new Response("GitHub download redirect is missing.", { status: 502 });
      }
      apkResponse = await fetch(location, {
        headers: { "User-Agent": "harmansharma-website" },
      });
    }

    if (!apkResponse.ok || !apkResponse.body) {
      return new Response(`Pingly APK download failed (${apkResponse.status}).`, {
        status: 502,
      });
    }

    // 3. Stream the APK to the visitor.
    return new Response(apkResponse.body, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.android.package-archive",
        "Content-Disposition": `attachment; filename="${assetName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Pingly APK download error:", error);
    return new Response("Unable to download Pingly APK right now.", {
      status: 500,
    });
  }
}
