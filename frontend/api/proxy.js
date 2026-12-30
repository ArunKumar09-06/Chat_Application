import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "host",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

export default function handler(req, res) {
  const backendUrl = process.env.BACKEND_URL;
  if (!backendUrl) {
    return res.status(500).json({ message: "Backend proxy is not configured" });
  }

  const requestUrl = new URL(req.url, "http://vercel.local");
  const path = requestUrl.searchParams.get("path");
  const pathSegments = path?.split("/");
  if (
    !path ||
    path.startsWith("/") ||
    pathSegments.some((segment) => !segment || segment === "." || segment === "..")
  ) {
    return res.status(400).json({ message: "Invalid API path" });
  }

  let target;
  try {
    target = new URL(backendUrl);
    if (target.protocol !== "https:" && target.hostname !== "localhost") {
      return res.status(500).json({ message: "Backend proxy must use HTTPS" });
    }
  } catch (error) {
    console.error("Invalid BACKEND_URL:", error);
    return res.status(500).json({ message: "Backend proxy is not configured correctly" });
  }

  target.pathname = `/api/${pathSegments.map(encodeURIComponent).join("/")}`;
  requestUrl.searchParams.delete("path");
  target.search = requestUrl.searchParams.toString();

  const headers = Object.fromEntries(
    Object.entries(req.headers).filter(
      ([name]) => !HOP_BY_HOP_HEADERS.has(name.toLowerCase()) && name !== "content-length",
    ),
  );
  const transport = target.protocol === "https:" ? httpsRequest : httpRequest;
  const upstream = transport(
    target,
    { method: req.method, headers },
    (upstreamResponse) => {
      res.statusCode = upstreamResponse.statusCode || 502;
      for (const [name, value] of Object.entries(upstreamResponse.headers)) {
        if (value !== undefined && !HOP_BY_HOP_HEADERS.has(name.toLowerCase())) {
          res.setHeader(name, value);
        }
      }
      upstreamResponse.pipe(res);
    },
  );

  upstream.on("error", (error) => {
    console.error("Backend proxy request failed:", error);
    if (!res.headersSent) {
      res.statusCode = 502;
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ message: "Backend service is unavailable" }));
    } else {
      res.destroy(error);
    }
  });

  if (req.body !== undefined && req.body !== null) {
    const body = Buffer.isBuffer(req.body)
      ? req.body
      : typeof req.body === "string"
        ? req.body
        : JSON.stringify(req.body);
    upstream.setHeader("content-length", Buffer.byteLength(body));
    upstream.end(body);
  } else {
    req.pipe(upstream);
  }
}
