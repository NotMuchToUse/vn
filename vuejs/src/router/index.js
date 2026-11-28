import { createRouter, createWebHistory } from "vue-router";
import { isAdmin, isAuthenticated } from "@/models/AuthModel.js";

const routes = [
  {
    path: "/",
    name: "home",
    component: () => import("@/views/pages/client/HomeView.vue"),
  },
  {
    path: "/products",
    name: "products",
    component: () => import("@/views/pages/client/ProductListView.vue"),
  },
  {
    path: "/products/:id",
    name: "product-detail",
    component: () => import("@/views/pages/client/ProductDetailView.vue"),
  },
  {
    path: "/cart",
    name: "cart",
    component: () => import("@/views/pages/client/CartView.vue"),
  },
  {
    path: "/policies",
    name: "policies",
    component: () => import("@/views/pages/client/PolicyView.vue"),
  },
  {
    path: "/contact",
    name: "contact",
    component: () => import("@/views/pages/client/ContactView.vue"),
  },
  {
    path: "/login",
    name: "login",
    component: () => import("@/views/pages/client/AuthView.vue"),
  },
  {
    path: "/register",
    name: "register",
    component: () => import("@/views/pages/client/AuthView.vue"),
  },
  {
    path: "/admin",
    component: () => import("@/views/pages/admin/AdminLayout.vue"),
    meta: { requiresAdmin: false },
    children: [
      {
        path: "",
        redirect: "/admin/dashboard",
      },
      {
        path: "dashboard",
        name: "admin-dashboard",
        component: () => import("@/views/pages/admin/AdminDashboard.vue"),
      },
      {
        path: "products",
        name: "admin-products",
        component: () => import("@/views/pages/admin/AdminProductManager.vue"),
        meta: { requiresAdmin: true },
      },
      {
        path: "categories",
        name: "admin-categories",
        component: () => import("@/views/pages/admin/AdminResourceManager.vue"),
        props: { resource: "categories" },
        meta: { requiresAdmin: true },
      },
      {
        path: "brands",
        name: "admin-brands",
        component: () => import("@/views/pages/admin/AdminResourceManager.vue"),
        props: { resource: "brands" },
        meta: { requiresAdmin: true },
      },
      {
        path: "users",
        name: "admin-users",
        component: () => import("@/views/pages/admin/AdminResourceManager.vue"),
        props: { resource: "users" },
        meta: { requiresAdmin: true },
      },
      {
        path: "orders",
        name: "admin-orders",
        component: () => import("@/views/pages/admin/AdminResourceManager.vue"),
        props: { resource: "orders" },
        meta: { requiresAdmin: true },
      },
      {
        path: "settings",
        name: "admin-settings",
        component: () => import("@/views/pages/admin/AdminStoreSettings.vue"),
        meta: { requiresAdmin: true },
      },
    ],
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/",
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) return { el: to.hash, behavior: "smooth" };
    return { top: 0 };
  },
});

router.beforeEach((to) => {
  const requiresAdmin = to.matched.some((record) => record.meta.requiresAdmin);

  if (!requiresAdmin) return true;
  if (!isAuthenticated()) {
    return { name: "login", query: { redirect: to.fullPath } };
  }
  if (!isAdmin()) return { name: "home" };
  return true;
});

export default router;
