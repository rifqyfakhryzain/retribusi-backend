const { sendError } = require("../utils/response.js");

/**
 * Menyimpan hasil validasi Zod ke objek request.
 * Pada Express v5, req.query berupa getter read-only sehingga perlu di-shadow via defineProperty.
 */
const applyValidated = (req, target, parsed) => {
  if (target === "query") {
    Object.defineProperty(req, "query", {
      value: parsed,
      writable: true,
      configurable: true,
      enumerable: true,
    });
    return;
  }

  req[target] = parsed;
};

/**
 * Middleware validasi skema Zod untuk req.body, req.query, atau req.params
 * @param {import("zod").ZodSchema | { body?: import("zod").ZodSchema, query?: import("zod").ZodSchema, params?: import("zod").ZodSchema }} schema
 * @param {"body" | "query" | "params"} [target="body"]
 */
const validate = (schema, target = "body") => (req, res, next) => {
  try {
    if (schema && (schema.body || schema.query || schema.params)) {
      if (schema.body) applyValidated(req, "body", schema.body.parse(req.body));
      if (schema.query) applyValidated(req, "query", schema.query.parse(req.query));
      if (schema.params) applyValidated(req, "params", schema.params.parse(req.params));
    } else {
      applyValidated(req, target, schema.parse(req[target]));
    }
    next();
  } catch (error) {
    const issue = error.issues?.[0] || error.errors?.[0];
    const message = issue ? issue.message : error.message;

    return sendError(res, message, 400);
  }
};

module.exports = validate;
