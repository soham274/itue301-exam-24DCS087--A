function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();
  const path = req.originalUrl.split('?')[0];

  res.on('finish', () => {
    const durationMs = Math.round(Number(process.hrtime.bigint() - start) / 1e6);
    console.log(`[${req.method}] ${path} [${res.statusCode}] [${durationMs} ms]`);
  });

  next();
}

module.exports = requestLogger;
