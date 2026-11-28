/**
 * Middleware untuk menonaktifkan caching pada respon HTTP
 */
const noCache = (req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate");
  next();
};

module.exports = noCache;
