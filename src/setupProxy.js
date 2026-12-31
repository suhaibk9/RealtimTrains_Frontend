// Used by `npm start` only. The live backend accepts requests from the deployed
// site alone, so local requests go through the dev server instead.
const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = (app) => {
  app.use(
    '/backend',
    createProxyMiddleware({
      target: 'https://realtimtrains-backend.onrender.com',
      changeOrigin: true,
      pathRewrite: { '^/backend': '' },
    })
  );
};
