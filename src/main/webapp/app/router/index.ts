import { createRouter as createVueRouter, createWebHistory } from 'vue-router';

const Home = () => import('@/home/home.vue');
const Error = () => import('@/layouts/error/error.vue');
const Login = () => import('@/account/login-form/login-form.vue');
import entities from '@/entities/entities.routes';
import account from '@/router/account';
import admin from '@/router/admin';
import pages from '@/router/pages';

export const createRouter = () =>
  createVueRouter({
    history: createWebHistory(),
    routes: [
      {
        path: '/',
        name: 'Home',
        component: Home,
      },
      {
        path: '/forbidden',
        name: 'Forbidden',
        component: Error,
        meta: { error403: true },
      },
      {
        path: '/not-found',
        name: 'NotFound',
        component: Error,
        meta: { error404: true },
      },
      {
        path: '/login',
        name: 'Login',
        component: Login,
      },
      ...account,
      ...admin,
      entities,
      ...pages,
    ],
  });

declare module 'vue-router' {
  interface RouteMeta {
    /** The authorities allowed to access the route. */
    authorities?: string[];
    /** The message of the error page. */
    errorMessage?: string;
    /** The error page shows the forbidden error. */
    error403?: boolean;
    /** The error page shows the not found error. */
    error404?: boolean;
  }
}

const router = createRouter();

router.beforeResolve(async to => {
  if (!to.matched.length) {
    return { path: '/not-found' };
  }
  return true;
});

export default router;
