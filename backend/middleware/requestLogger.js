// Global request logger.
// Logs one line per request as [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms].
// res.on('finish') fires only after the response is sent, so it can read the final status code.
module.exports = function requestLogger(req, res, next) {
  const startedAt = Date.now();

  res.on('finish', () => {
    const responseTime = Date.now() - startedAt;
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${responseTime} ms]`);
  });

  next();
};
