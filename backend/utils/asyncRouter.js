const express = require('express');

// Express 4 não captura rejeições de handlers async; encaminha-as para o error handler.
function asyncRouter() {
  const router = express.Router();
  for (const method of ['get', 'post', 'put', 'delete']) {
    const original = router[method].bind(router);
    router[method] = (routePath, ...handlers) =>
      original(routePath, ...handlers.map(h => (req, res, next) => Promise.resolve(h(req, res, next)).catch(next)));
  }
  return router;
}

module.exports = asyncRouter;
