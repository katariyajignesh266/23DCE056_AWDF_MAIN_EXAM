const { performance } = require('node:perf_hooks');

module.exports = function requestLogger(req, res, next) {
  const start = performance.now();
  const path = req.path;
  res.on('finish', () => {
    const ms = (performance.now() - start).toFixed(2);
    console.log(new Date().toISOString(), '[' + req.method + '] [' + path + '] [' + res.statusCode + '] [' + ms + ' ms]');
  });
  next();
};
