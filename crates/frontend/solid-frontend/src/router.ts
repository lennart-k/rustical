import { pageRoutes } from 'virtual:file-routes';
import { createRouter, intentPreload, useNavigate } from '@solidjs/router';
import { fileRoutes } from '@solidjs/router/fs';

export const Router = createRouter({
  routes: [
    ...fileRoutes(pageRoutes),
    { path: '/', component() { useNavigate()('/frontend/user', { replace: true }); return null } }
  ],
  base: '/frontend',
  preloadLinks: intentPreload(),
});

export const { paths } = Router;
