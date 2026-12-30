function getAllowedOrigins() {
  const configuredOrigins = (process.env.FRONTEND_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => {
      const parsed = new URL(origin);
      if (
        !["http:", "https:"].includes(parsed.protocol) ||
        parsed.pathname !== "/" ||
        parsed.search ||
        parsed.hash
      ) {
        throw new Error(`FRONTEND_URL contains an invalid origin: ${origin}`);
      }
      return parsed.origin;
    });

  if (process.env.NODE_ENV === "production" && configuredOrigins.length === 0) {
    throw new Error("FRONTEND_URL must be configured in production");
  }

  if (process.env.NODE_ENV !== "production") {
    configuredOrigins.push(
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "http://localhost:4173",
      "http://127.0.0.1:4173",
    );
  }

  return new Set(configuredOrigins);
}

function isAllowedOrigin(origin) {
  return !origin || getAllowedOrigins().has(origin);
}

module.exports = { getAllowedOrigins, isAllowedOrigin };
