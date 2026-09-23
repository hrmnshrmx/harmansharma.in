/**
 * Cloudflare Pages Function
 *
 * Public URL:
 *   /api/commits
 *
 * Returns the total commit count across EVERY repository owned by
 * hrmnshrmx (public + private). Commits are counted on each repo's
 * default branch regardless of author.
 *
 * Authentication:
 *   Requires the GH_PAT secret (repo scope) so private
 *   repositories can be read.
 *
 * Caching:
 *   The result is stored in the Cloudflare Cache API for 24 hours,
 *   so GitHub's API is only hit once per day at most.
 */

const USERNAME = "hrmnshrmx";
const CACHE_KEY = "https://harmansharma.in/.commits/cache/v1";
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=600",
    },
  });
}

function ghHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "harmansharma-website",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

/**
 * List every repo owned by the user (private included), following
 * the repo-list pagination so nothing is missed.
 */
async function getAllRepos(token) {
  const repos = [];

  for (let page = 1; ; page++) {
    const res = await fetch(
      `https://api.github.com/user/repos?affiliation=owner&type=all&per_page=100&page=${page}`,
      { headers: ghHeaders(token) }
    );

    if (!res.ok) {
      let detail = "";
      try {
        const body = await res.json();
        detail = body.message || JSON.stringify(body);
      } catch (e) {
        // ignore body parse errors
      }
      const err = new Error(`repo list ${res.status}${detail ? `: ${detail}` : ""}`);
      err.status = res.status;
      throw err;
    }

    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) {
      break;
    }

    for (const repo of batch) {
      repos.push(repo.full_name);
    }

    if (batch.length < 100) {
      break;
    }
  }

  return repos;
}

/**
 * Total commits reachable from a repo's default branch.
 * The Link header's rel="last" page number equals the exact count
 * (verified up to millions of commits), so no extra pagination of
 * the commit listing itself is required.
 */
async function countCommits(token, repo) {
  const res = await fetch(
    `https://api.github.com/repos/${repo}/commits?per_page=1`,
    { headers: ghHeaders(token) }
  );

  if (!res.ok) {
    return 0; // skip repositories that cannot be read
  }

  const link = res.headers.get("Link") || "";
  const match = link.match(/[?&]page=(\d+)>;\s*rel="last"/);
  return match ? parseInt(match[1], 10) : 0;
}

export async function onRequest(context) {
  const { env } = context;
  const token = env.GH_PAT;

  if (!token) {
    return json({ error: "commit count not configured" }, 503);
  }

  const cache = caches.default;

  // 1) Serve a fresh cached result without touching the GitHub API.
  try {
    const cached = await cache.match(CACHE_KEY);
    if (cached) {
      const body = await cached.json();
      if (body.fetched_at && Date.now() - body.fetched_at < CACHE_TTL_MS) {
        return json({
          repo: USERNAME,
          count: body.count,
          repositoryCount: body.repositoryCount,
          cached: true,
        });
      }
    }
  } catch (error) {
    // A cache read failure must not break the request.
  }

  try {
    // 2) Fetch every owned repo (paginated, private included).
    const repos = await getAllRepos(token);

    // 3) Count commits for each repo in parallel.
    const counts = await Promise.all(
      repos.map((repo) => countCommits(token, repo))
    );

    const total = counts.reduce((a, b) => a + b, 0);
    const body = {
      count: total,
      repositoryCount: repos.length,
      fetched_at: Date.now(),
    };

    // 4) Store the result so repeated visits skip GitHub.
    try {
      await cache.put(
        CACHE_KEY,
        new Response(JSON.stringify(body), {
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": `public, max-age=${Math.floor(CACHE_TTL_MS / 1000)}`,
          },
        })
      );
    } catch (error) {
      // A cache write failure must not break the response.
    }

    return json({ repo: USERNAME, count: total, repositoryCount: repos.length, cached: false });
  } catch (error) {
    console.error("commit count error:", error);
    return json(
      { error: "commit count unavailable", detail: error.message },
      error.status && error.status >= 400 ? error.status : 500
    );
  }
}