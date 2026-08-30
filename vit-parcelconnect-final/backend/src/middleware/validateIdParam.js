// Validates that a given route param (e.g. :id, :requestId) is a positive integer
// before it ever reaches a SQL query. Without this, a non-numeric value (e.g. "abc")
// causes Postgres to throw a type-cast error that surfaces as an unhandled 500
// instead of a clean, expected 400.

function validateIdParam(paramName) {
  return (req, res, next) => {
    const value = req.params[paramName];
    if (!/^\d+$/.test(value)) {
      return res.status(400).json({ error: `${paramName} must be a positive integer` });
    }
    next();
  };
}

module.exports = { validateIdParam };
