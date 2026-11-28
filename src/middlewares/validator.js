const { sendError } = require("../utils/response.js");

/**
 * Middleware validasi skema Zod untuk req.body, req.query, atau req.params
 * @param {import("zod").ZodSchema | { body?: import("zod").ZodSchema, query?: import("zod").ZodSchema, params?: import("zod").ZodSchema }} schema
 * @param {"body" | "query" | "params"} [target="body"]
 */
const validate = (schema, target = "body") => (req, res, next) => {
  try {
    if (schema && (schema.body || schema.query || schema.params)) {
      if (schema.body) req.body = schema.body.parse(req.body);
      if (schema.query) req.query = schema.query.parse(req.query);
      if (schema.params) req.params = schema.params.parse(req.params);
    } else {
      req[target] = schema.parse(req[target]);
    }
    next();
  } catch (error) {
    const issue = error.issues?.[0] || error.errors?.[0];
    const message = issue ? issue.message : error.message;

    return sendError(res, message, 400);
  }
};

module.exports = validate;
