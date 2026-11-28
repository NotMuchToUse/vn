# PROJECT SPECIFICATION & AI AGENT PROMPT: SHOE E-COMMERCE PLATFORM (MVC ARCHITECTURE)

## 1. TECH STACK & RUNTIME ENVIRONMENT

- **Framework:** Vue 3 (`<script setup>`, JavaScript ES Modules, path alias `@/*` mapped to `src/*`).
- **Build Tool:** Vite v8.
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`), `tw-animate-css`, `class-variance-authority`, `cn`.
- **UI Component Library:** `shadcn-vue` (built on `reka-ui`). STRICTLY use `shadcn-vue` components (`NavigationMenu`, `DropdownMenu`, `Carousel`, `Button`, `Input`, `Badge`, `Card`, `Dialog`, `Sheet`, `Select`, `Checkbox`, `Pagination`, `Table`, `Tabs`, `Accordion`).
- **Icons:** `@lucide/vue` ONLY.
- **Routing:** `vue-router` (`createWebHistory`).
- **Mock Backend & Auth:** `json-server` v0.17.4 + `json-server-auth` v2.1.0 in the separate `db/` project, running on `http://127.0.0.1:3000`.
- **State Persistence:** Vue reactivity (`ref`, `reactive`, `computed`, `watch`) synchronized with `localStorage` (Shopping Cart, JWT `accessToken`, Current User Profile).

---

## 2. STRICT CODING & DESIGN RULES

1. **Minimal & Structured Code Comments:**
   - DO NOT write dense, line-by-line explanatory comments.
   - ONLY use structural section comments inside `<template>` to separate major UI blocks (e.g., `<!-- Header Navigation Section -->`, `<!-- Hero Carousel Section -->`).
   - ONLY use concise JSDoc comments above functions stating purpose, `@param`, and `@returns`.
2. **Iconography:**
   - Exclusively import and render icons from `@lucide/vue`.
   - ZERO emojis or raw HTML/Unicode symbols anywhere in the codebase.
3. **Color Palette & Visual System (Supersports-Inspired):**
   - **Header & Footer Surface:** Deep Navy / Black (`bg-[#0f172a] text-white`).
   - **Primary Accent / Action CTA:** Neon Volt / Lime Yellow (`bg-[#ccff00] text-black hover:bg-[#b8e600] font-bold`).
   - **Sale / Discount / Alert:** Bright Red (`bg-[#e60000] text-white` for discount badges, `text-[#e60000]` for sale prices).
   - **Page Backgrounds:** Pure White (`bg-white`) alternating with Soft Light Gray (`bg-gray-50`) for visual section separation.
   - **Typography:** High-contrast Dark Slate (`text-gray-900`) for product titles/prices, Muted Gray (`text-gray-500`) for original strikethrough prices and secondary metadata.

---

## 3. MVC FOLDER STRUCTURE & ARCHITECTURE (`src/`)

The codebase MUST strictly follow a **Frontend MVC (Model - View - Controller)** architecture to separate data persistence, business logic, and UI presentation:

```text
src/
├── assets/                     # Static assets (global styles, local images, brand logos)
├── models/                     # [MODEL] Data schemas, API repositories & localStorage state
│   ├── ProductModel.js         # Product normalization, price/discount helpers, CRUD API calls
│   ├── CategoryModel.js        # Sport categories & top 10 brands repository
│   ├── CartModel.js            # Reactive cart store & localStorage persistence
│   ├── AuthModel.js            # Login/Register API calls, JWT Bearer token & user localStorage sync
│   └── OrderModel.js           # Order creation & retrieval repository
├── views/                      # [VIEW] Pure UI templates, layouts & reusable components
│   ├── components/             # Shared UI building blocks
│   │   ├── ui/                 # shadcn-vue primitives (Button, Carousel, Dialog, Sheet, etc.)
│   │   ├── layout/             # AppHeader.vue, AppFooter.vue, AdminSidebar.vue
│   │   ├── home/               # HeroCarousel, BrandMarquee, PromoBannerGrid, ProductSliderSection, FullWidthBanner, CategorySection, BrandGridSection
│   │   └── product/            # ProductCard.vue, ProductFilterSidebar.vue
│   └── pages/                  # Full-page Views bound to routes
│       ├── client/
│       │   ├── HomeView.vue
│       │   ├── ProductListView.vue
│       │   ├── ProductDetailView.vue
│       │   ├── CartView.vue
│       │   ├── PolicyView.vue
│       │   └── ContactView.vue
│       └── admin/
│           ├── AdminLayout.vue
│           └── AdminProductManager.vue
├── controllers/                # [CONTROLLER] Business logic, event orchestration & View-Model binding
│   ├── useHomeController.js    # Orchestrates hero slides, banners, and featured/new/bestseller sliders
│   ├── useProductController.js # Handles URL query sync, multi-criteria filtering, search, pagination & detail variants
│   ├── useCartController.js    # Manages add-to-cart, stock validation, quantity updates & checkout flow
│   ├── useAuthController.js    # Controls login/register forms, role checks & logout redirects
│   └── useAdminController.js   # Controls Admin CRUD modals, form state & product mutations
├── router/                     # Vue Router configuration & role-based navigation guards
│   └── index.js
├── lib/                        # Core infrastructure utilities
│   ├── httpClient.js           # Base fetch wrapper with automatic Authorization Bearer token injection
│   └── utils.js                # cn() class merging helper for Tailwind CSS v4 & shadcn-vue
├── App.vue                     # Root shell mounting dynamic layouts and <router-view />
└── main.js                     # Application entry point
```

### MVC Layer Boundaries (Strictly Enforced):

1. **Models (`src/models/`):**
   - Encapsulate all HTTP requests (`httpClient.js` -> `http://127.0.0.1:3000`) and `localStorage` read/write operations.
   - Normalize raw shoe records (computing discount percentages, checking stock availability across `US`, `EU`, and `CM` dimensions).
   - MUST NOT contain DOM manipulation or `vue-router` navigation calls.
2. **Controllers (`src/controllers/`):**
   - Implemented as Vue Composables (`use*Controller.js`).
   - Bridge **Models** and **Views**: handle user events from Views, call Model methods, expose reactive state (`ref`, `computed`), and manage `vue-router` route/query transitions.
3. **Views (`src/views/`):**
   - Strictly responsible for UI rendering with `shadcn-vue` and `@lucide/vue`.
   - MUST NOT call `fetch()` or access `localStorage` directly; consume all state and handlers from Controllers.
   - _(Note: Ensure `components.json` maps `shadcn-vue` UI primitives to `@/views/components/ui` or configure alias resolution accordingly)._

---

## 4. DATABASE SCHEMA (`db/db.json`)

Configure `db.json` for `json-server-auth` with rich footwear attributes (multi-angle images per color variant, `US`/`EU`/`CM` size matrices, stock levels, gender, sport category, brand, and showcase flags):

```json
{
  "users": [
    {
      "id": 1,
      "email": "admin@supersports.vn",
      "password": "hashed_password",
      "name": "Store Admin",
      "role": "admin"
    }
  ],
  "categories": [
    {
      "id": 1,
      "slug": "running",
      "name": "Giày Chạy Bộ",
      "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600"
    },
    {
      "id": 2,
      "slug": "football",
      "name": "Giày Đá Bóng",
      "image": "https://images.unsplash.com/photo-1511886929837-354d827aae26?w=600"
    },
    {
      "id": 3,
      "slug": "lifestyle",
      "name": "Giày Thời Trang",
      "image": "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600"
    },
    {
      "id": 4,
      "slug": "other-sports",
      "name": "Môn Thể Thao Khác",
      "image": "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600"
    }
  ],
  "brands": [
    {
      "id": 1,
      "slug": "nike",
      "name": "Nike",
      "logo": "https://upload.wikimedia.org/wikipedia/commons/a/a6/Logo_NIKE.svg"
    },
    {
      "id": 2,
      "slug": "adidas",
      "name": "Adidas",
      "logo": "https://upload.wikimedia.org/wikipedia/commons/2/20/Adidas_Logo.svg"
    },
    {
      "id": 3,
      "slug": "on-running",
      "name": "On Running",
      "logo": "https://upload.wikimedia.org/wikipedia/commons/8/8e/On_Running_logo.svg"
    },
    {
      "id": 4,
      "slug": "puma",
      "name": "Puma",
      "logo": "https://upload.wikimedia.org/wikipedia/en/d/da/Puma_complete_logo.svg"
    },
    {
      "id": 5,
      "slug": "new-balance",
      "name": "New Balance",
      "logo": "https://upload.wikimedia.org/wikipedia/commons/e/ea/New_Balance_logo.svg"
    },
    {
      "id": 6,
      "slug": "asics",
      "name": "ASICS",
      "logo": "https://upload.wikimedia.org/wikipedia/commons/b/b1/Asics_Logo.svg"
    },
    {
      "id": 7,
      "slug": "under-armour",
      "name": "Under Armour",
      "logo": "https://upload.wikimedia.org/wikipedia/commons/4/44/Under_armour_logo.svg"
    },
    {
      "id": 8,
      "slug": "hoka",
      "name": "Hoka",
      "logo": "https://upload.wikimedia.org/wikipedia/commons/0/07/Hoka_One_One_logo.svg"
    },
    {
      "id": 9,
      "slug": "skechers",
      "name": "Skechers",
      "logo": "https://upload.wikimedia.org/wikipedia/commons/4/4b/Skechers_logo.svg"
    },
    {
      "id": 10,
      "slug": "converse",
      "name": "Converse",
      "logo": "https://upload.wikimedia.org/wikipedia/commons/3/30/Converse_logo.svg"
    }
  ],
  "products": [
    {
      "id": 1,
      "sku": "3MG10074351",
      "name": "Giày Chạy Bộ Nam On Running Cloudrunner 3",
      "brandSlug": "on-running",
      "brandName": "On Running",
      "categorySlug": "running",
      "gender": "men",
      "originalPrice": 4499000,
      "salePrice": 2761000,
      "discountPercent": 39,
      "isFeatured": true,
      "isNew": true,
      "isBestSeller": true,
      "rating": 4.8,
      "reviewsCount": 24,
      "description": "Đệm CloudTec êm ái tối đa, hỗ trợ ổn định bàn chân cho các cự ly chạy đường dài.",
      "colors": [
        {
          "colorName": "Trắng (White)",
          "colorCode": "#FFFFFF",
          "images": [
            "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800",
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800"
          ]
        },
        {
          "colorName": "Đen (Black)",
          "colorCode": "#111827",
          "images": [
            "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800"
          ]
        }
      ],
      "sizes": [
        { "us": "US 7", "eu": "40", "cm": "25.0", "stock": 5 },
        { "us": "US 7.5", "eu": "40.5", "cm": "25.5", "stock": 0 },
        { "us": "US 8", "eu": "41", "cm": "26.0", "stock": 12 },
        { "us": "US 8.5", "eu": "42", "cm": "26.5", "stock": 8 },
        { "us": "US 9", "eu": "42.5", "cm": "27.0", "stock": 10 },
        { "us": "US 10", "eu": "44", "cm": "28.0", "stock": 3 }
      ]
    }
  ],
  "banners": {
    "heroSlides": [
      {
        "id": 1,
        "title": "PEGASUS PLUS 2",
        "subtitle": "EVERY. DAY. SPEED.",
        "ctaText": "MUA NGAY",
        "link": "/products?category=running",
        "image": "https://images.unsplash.com/photo-1556906781-9a412961c28c?w=1600"
      },
      {
        "id": 2,
        "title": "BỘ SƯU TẬP ĐÁ BÓNG PRO",
        "subtitle": "BỨT TỐC TRÊN MỌI MẶT SÂN",
        "ctaText": "KHÁM PHÁ NGAY",
        "link": "/products?category=football",
        "image": "https://images.unsplash.com/photo-1511886929837-354d827aae26?w=1600"
      }
    ],
    "promoGrid": [
      {
        "id": 1,
        "title": "GIẢM ĐẾN 50% GIÀY CHẠY BỘ",
        "link": "/products?category=running",
        "image": "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=800"
      },
      {
        "id": 2,
        "title": "SNEAKER THỜI TRANG MỚI NHẤT",
        "link": "/products?category=lifestyle",
        "image": "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800"
      },
      {
        "id": 3,
        "title": "ƯU ĐÃI ĐỘC QUYỀN NIKE & ADIDAS",
        "link": "/products?brand=nike",
        "image": "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=800"
      }
    ],
    "fullBanner": {
      "title": "BLACK FRIDAY - SĂN GIÀY HIỆU GIÁ ĐẶC BIỆT",
      "subtitle": "Ưu đãi lên đến 50% cho toàn bộ dòng giày thể thao chính hãng",
      "ctaText": "XEM TẤT CẢ ƯU ĐÃI",
      "link": "/products",
      "image": "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=1600"
    }
  },
  "orders": []
}
```

_(Instruction for AI Agent: Populate `db.json` with 12–16 diverse, realistic footwear products inspired by Supersports Vietnam across all 4 categories, both genders, and all 10 brands)._

---

## 5. DETAILED FUNCTIONAL & UI SPECIFICATIONS

### A. Global Header (`src/views/components/layout/AppHeader.vue`)

- **Left:** Brand Logo linking to `/` (Home).
- **Center Navigation (using `shadcn-vue` `NavigationMenu` / `DropdownMenu`):**
  1. **Trang chủ:** Direct link to `/`.
  2. **Môn thể thao (Dropdown):**
     - Giày chạy bộ -> `/products?category=running`
     - Giày đá bóng -> `/products?category=football`
     - Giày thời trang -> `/products?category=lifestyle`
     - Khác -> `/products?category=other-sports`
  3. **Thương hiệu (Dropdown):** Lists the 10 famous brands (Nike, Adidas, On Running, Puma, New Balance, ASICS, Under Armour, Hoka, Skechers, Converse). Clicking any item navigates to `/products?brand=<brandSlug>`.
  4. **Giới tính (Dropdown):**
     - Nam -> `/products?gender=men`
     - Nữ -> `/products?gender=women`
  5. **Chính sách:** Navigates to `/policies`.
  6. **Liên hệ:** Navigates to `/contact`.
- **Right Cluster:**
  - Cart button with `@lucide/vue` `ShoppingBag` icon + live item count badge synced with `CartModel` (`localStorage`).
  - Auth cluster: Shows `Đăng nhập` / `Đăng ký` buttons (opening `Dialog` modals or auth views) when logged out; shows User Dropdown (with link to `/admin/products` if `role === 'admin'`, and `Đăng xuất`) when logged in.

### B. Global Footer (`src/views/components/layout/AppFooter.vue`)

- Dark Navy surface (`bg-[#0f172a] text-gray-300`).
- **Brand Column:** Brand Logo, store introduction, hotline, email, physical store address.
- **Mirrored Navigation Columns:** Replicates the exact menu structure from `AppHeader.vue` (Trang chủ, Môn thể thao, Thương hiệu, Giới tính, Chính sách, Liên hệ) so users can filter products or navigate directly from the footer.

### C. Home Page (`src/views/pages/client/HomeView.vue`)

Render 7 distinct sections in top-to-bottom order:

1. **Hero Carousel (`HeroCarousel.vue`):** Full-width interactive slider (`shadcn-vue` `Carousel`) supporting auto-play, mouse drag/touch swipe, next/prev controls, and indicator dots.
2. **Brand Marquee (`BrandMarquee.vue`):** Smooth infinite horizontal ticker displaying the 10 top footwear brands; clicking any brand routes to `/products?brand=<slug>`.
3. **Promo Banner Grid (`PromoBannerGrid.vue`):** Multi-banner responsive grid displaying campaign cards with hover zoom transitions and direct links to filtered product views.
4. **Product Showcase Sliders (`ProductSliderSection.vue`):** Interactive horizontal draggable product sliders (`shadcn-vue` `Carousel`) organized into three showcases:
   - **Sản phẩm nổi bật** (`isFeatured: true`)
   - **Sản phẩm mới nhất** (`isNew: true`)
   - **Sản phẩm bán chạy** (`isBestSeller: true`)
   - Each `ProductCard.vue` displays: `-XX%` discount badge (`#e60000`), shoe image, interactive color swatch dots, product name, `@lucide/vue` `Star` rating, sale price (`#e60000`), and strikethrough original price.
5. **Full-Width Promotional Banner (`FullWidthBanner.vue`):** Edge-to-edge full-bleed campaign banner with Volt (`#ccff00`) CTA button.
6. **Category Grid Section (`CategorySection.vue`):** 4 visual category cards (Giày chạy bộ, Giày đá bóng, Giày thời trang, Môn thể thao khác) linking to `/products?category=<slug>`.
7. **Brand Showcase Section (`BrandGridSection.vue`):** Clean 5x2 grid of the 10 brand cards linking to `/products?brand=<slug>`.

### D. Product Catalog, Detail, Policies, Contact & Admin Dashboard

1. **Product Listing (`ProductListView.vue` - `/products`):**
   - **URL Query Synchronization:** Automatically reads and updates `?category=`, `?brand=`, `?gender=`, `?q=`, and `?page=` via `useProductController.js`.
   - **Search Bar:** Real-time keyword search input (`Search` icon from `@lucide/vue`).
   - **Filter Sidebar (`ProductFilterSidebar.vue`):** Multi-criteria filters for Sport Category, Brand, Gender (Nam/Nữ), Price Range, and Shoe Size (`US` / `EU`), plus a "Xóa bộ lọc" (Reset) button.
   - **Pagination:** Clean pagination controls (`ChevronLeft`, `ChevronRight`) slicing filtered products per page.
2. **Product Detail (`ProductDetailView.vue` - `/products/:id`):**
   - Multi-angle image gallery dynamically switching based on selected color (`colors[].images`).
   - Color swatch selector and interactive Size Matrix grid displaying `US`, `EU`, and `CM` measurements (disabling out-of-stock sizes where `stock === 0`).
   - Quantity selector + `Thêm vào giỏ hàng` CTA (`bg-[#ccff00] text-black`) persisting to `localStorage`.
3. **Policies (`PolicyView.vue` - `/policies`) & Contact (`ContactView.vue` - `/contact`):**
   - `/policies`: Structured `Tabs` / `Accordion` covering Chính sách đổi trả 30 ngày, Chính sách bảo hành chính hãng, Chính sách giao hàng, and Điều khoản bảo mật.
   - `/contact`: Contact channels (Hotline, Email, Zalo/Messenger/Facebook, Store Addresses) + interactive inquiry form.
4. **Admin Product Manager (`AdminLayout.vue` & `AdminProductManager.vue` - `/admin/products`):**
   - Route guard verifying `role === 'admin'` from `AuthModel`.
   - Searchable product data table (`shadcn-vue` `Table`) showing SKU, image, name, brand, category, sale price, total stock, and action buttons (`Plus`, `Pencil`, `Trash2`).
   - Modal/Drawer form (`Dialog` / `Sheet`) enabling Admin to Create (`POST /products`), Update (`PATCH /products/:id`), and Delete (`DELETE /products/:id`) shoes—including managing color variants, image URLs, and size stocks—persisted directly to `db.json`.

---

## 6. EXECUTION ORDER FOR AI AGENT

1. Create `db.json` with complete seed data (12–16 shoes, 4 categories, 10 brands, banners, admin user).
2. Implement `src/lib/httpClient.js` and the 5 MVC Models (`ProductModel.js`, `CategoryModel.js`, `CartModel.js`, `AuthModel.js`, `OrderModel.js`).
3. Implement the 5 MVC Controllers (`useHomeController.js`, `useProductController.js`, `useCartController.js`, `useAuthController.js`, `useAdminController.js`).
4. Configure `src/router/index.js` with all client/admin routes and navigation guards.
5. Build `AppHeader.vue`, `AppFooter.vue`, and all Home section components (`HeroCarousel`, `BrandMarquee`, `PromoBannerGrid`, `ProductSliderSection`, `FullWidthBanner`, `CategorySection`, `BrandGridSection`).
6. Build `ProductListView.vue`, `ProductDetailView.vue`, `CartView.vue`, `PolicyView.vue`, `ContactView.vue`, and `AdminProductManager.vue`.
