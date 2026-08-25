/**
 * Cloudflare Pages Function
 *
 * Public URL:
 *   /api/moviewatch/download
 *
 * Fetches MovieWatch.apk from the latest private GitHub release
 * and streams it to the visitor.
 *
 * Environment variable required:
 *   GITHUB_TOKEN
 */

export async function onRequest(context) {
  const { env } = context;

  const token = env.GITHUB_TOKEN;
  const repo = "hrmnshrmx/MovieWatch";
  const assetName = "MovieWatch.apk";

  if (!token) {
    return new Response("MovieWatch APK download is not configured.", {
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
        `Could not read latest MovieWatch release (${releaseResponse.status}).`,
        { status: 502 }
      );
    }

    const release = await releaseResponse.json();

    // 2. Find MovieWatch.apk.
    const asset = (release.assets || []).find(
      (item) => item.name === assetName
    );

    if (!asset) {
      return new Response(
        `Could not find ${assetName} in the latest MovieWatch release.`,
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
        `MovieWatch APK download failed (${apkResponse.status}).`,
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
    console.error("MovieWatch APK download error:", error);

    return new Response("Unable to download MovieWatch APK right now.", {
      status: 500,
    });
  }
}
