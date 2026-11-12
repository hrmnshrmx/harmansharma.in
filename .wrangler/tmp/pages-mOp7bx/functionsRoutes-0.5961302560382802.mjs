import { onRequest as __api_expenses_download_js_onRequest } from "/home/user/harmansharma.in/functions/api/expenses/download.js"
import { onRequest as __api_moviewatch_download_js_onRequest } from "/home/user/harmansharma.in/functions/api/moviewatch/download.js"
import { onRequest as __api_musik_download_js_onRequest } from "/home/user/harmansharma.in/functions/api/musik/download.js"
import { onRequest as __api_notemate_download_js_onRequest } from "/home/user/harmansharma.in/functions/api/notemate/download.js"
import { onRequestPost as __api_chat_js_onRequestPost } from "/home/user/harmansharma.in/functions/api/chat.js"
import { onRequest as __api_chat_js_onRequest } from "/home/user/harmansharma.in/functions/api/chat.js"
import { onRequest as __api_commits_js_onRequest } from "/home/user/harmansharma.in/functions/api/commits.js"
import { onRequest as __docs___path___js_onRequest } from "/home/user/harmansharma.in/functions/docs/[[path]].js"
import { onRequest as __knowledge___path___js_onRequest } from "/home/user/harmansharma.in/functions/knowledge/[[path]].js"

export const routes = [
    {
      routePath: "/api/expenses/download",
      mountPath: "/api/expenses",
      method: "",
      middlewares: [],
      modules: [__api_expenses_download_js_onRequest],
    },
  {
      routePath: "/api/moviewatch/download",
      mountPath: "/api/moviewatch",
      method: "",
      middlewares: [],
      modules: [__api_moviewatch_download_js_onRequest],
    },
  {
      routePath: "/api/musik/download",
      mountPath: "/api/musik",
      method: "",
      middlewares: [],
      modules: [__api_musik_download_js_onRequest],
    },
  {
      routePath: "/api/notemate/download",
      mountPath: "/api/notemate",
      method: "",
      middlewares: [],
      modules: [__api_notemate_download_js_onRequest],
    },
  {
      routePath: "/api/chat",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_chat_js_onRequestPost],
    },
  {
      routePath: "/api/chat",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_chat_js_onRequest],
    },
  {
      routePath: "/api/commits",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_commits_js_onRequest],
    },
  {
      routePath: "/docs/:path*",
      mountPath: "/docs",
      method: "",
      middlewares: [],
      modules: [__docs___path___js_onRequest],
    },
  {
      routePath: "/knowledge/:path*",
      mountPath: "/knowledge",
      method: "",
      middlewares: [],
      modules: [__knowledge___path___js_onRequest],
    },
  ]