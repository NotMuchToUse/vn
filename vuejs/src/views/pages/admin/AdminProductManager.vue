<script setup>
import { Pencil, Plus, Search, Trash2, X } from "@lucide/vue";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from "reka-ui";
import { useAdminController } from "@/controllers/useAdminController.js";
import Button from "@/views/components/ui/button/Button.vue";
import Input from "@/views/components/ui/input/Input.vue";
import Badge from "@/views/components/ui/badge/Badge.vue";
import Table from "@/views/components/ui/table/Table.vue";
import TableBody from "@/views/components/ui/table/TableBody.vue";
import TableCell from "@/views/components/ui/table/TableCell.vue";
import TableHead from "@/views/components/ui/table/TableHead.vue";
import TableHeader from "@/views/components/ui/table/TableHeader.vue";
import TableRow from "@/views/components/ui/table/TableRow.vue";

const {
  addColor,
  addSize,
  brands,
  categories,
  currentPage,
  editorOpen,
  errorMessage,
  filteredProducts,
  isLoading,
  isSaving,
  loadProducts,
  openCreateForm,
  openEditForm,
  pageCount,
  pageSize,
  productForm,
  removeColor,
  removeProduct,
  removeSize,
  saveProduct,
  selectBrand,
  searchQuery,
  selectedBrand,
  selectedCategory,
  sortBy,
  stockFilter,
  visibleProducts,
} = useAdminController();

const formatPrice = (price) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(price);
</script>

<template>
  <section>
    <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Quản lý cửa hàng</p>
        <h1 class="mt-2 text-2xl font-black uppercase tracking-tight text-slate-900 sm:text-3xl">Sản phẩm</h1>
      </div>
      <Button @click="openCreateForm"><Plus class="size-4" /> Thêm sản phẩm</Button>
    </div>

    <div class="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
      <div class="flex h-11 min-w-0 items-center gap-2 border border-slate-300 bg-white px-3 xl:col-span-2">
      <Search class="size-4 text-slate-500" />
      <Input v-model="searchQuery" class="h-full border-0 px-0 shadow-none focus:ring-0" placeholder="Tìm SKU, tên sản phẩm, thương hiệu..." />
      </div>
      <select v-model="selectedCategory" class="admin-filter" aria-label="Danh mục sản phẩm">
        <option value="">Tất cả danh mục</option>
        <option v-for="category in categories" :key="category.slug" :value="category.slug">{{ category.name }}</option>
      </select>
      <select v-model="selectedBrand" class="admin-filter" aria-label="Thương hiệu sản phẩm">
        <option value="">Tất cả thương hiệu</option>
        <option v-for="brand in brands" :key="brand.slug" :value="brand.slug">{{ brand.name }}</option>
      </select>
      <select v-model="stockFilter" class="admin-filter" aria-label="Lọc tồn kho">
        <option value="">Tất cả tồn kho</option>
        <option value="out">Hết hàng</option>
        <option value="low">Sắp hết (1–5)</option>
        <option value="available">Còn hàng (&gt;5)</option>
      </select>
      <select v-model="sortBy" class="admin-filter sm:col-span-2 xl:col-span-1" aria-label="Sắp xếp sản phẩm">
        <option value="updated">Mới cập nhật</option>
        <option value="price-asc">Giá thấp trước</option>
        <option value="price-desc">Giá cao trước</option>
        <option value="stock-asc">Tồn kho thấp trước</option>
      </select>
    </div>

    <p v-if="errorMessage" role="alert" class="mt-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{{ errorMessage }}</p>

    <div class="mt-5 border border-slate-200 bg-white">
      <div v-if="isLoading" class="p-10 text-center text-sm text-slate-500">Đang tải dữ liệu sản phẩm...</div>
      <Table v-else>
        <TableHeader>
          <TableRow>
            <TableHead>Sản phẩm</TableHead>
            <TableHead>SKU</TableHead>
            <TableHead>Thương hiệu</TableHead>
            <TableHead>Danh mục</TableHead>
            <TableHead>Giá bán</TableHead>
            <TableHead>Tồn kho</TableHead>
            <TableHead><span class="sr-only">Thao tác</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="product in visibleProducts" :key="product.id">
            <TableCell class="min-w-[220px]">
              <div class="flex items-center gap-3">
                <img v-if="product.colors?.[0]?.images?.[0]" :src="product.colors[0].images[0]" :alt="product.name" class="size-12 bg-gray-50 object-cover" />
                <div v-else class="flex size-12 items-center justify-center bg-gray-100 text-[9px] text-slate-400">Ảnh</div>
                <span class="line-clamp-2 font-semibold text-slate-800">{{ product.name }}</span>
              </div>
            </TableCell>
            <TableCell class="whitespace-nowrap text-xs text-slate-500">{{ product.sku }}</TableCell>
            <TableCell class="whitespace-nowrap">{{ product.brandName }}</TableCell>
            <TableCell class="whitespace-nowrap"><Badge variant="outline">{{ product.categorySlug }}</Badge></TableCell>
            <TableCell class="whitespace-nowrap font-bold">{{ formatPrice(product.salePrice) }}</TableCell>
            <TableCell class="font-semibold">{{ product.totalStock }}</TableCell>
            <TableCell>
              <div class="flex justify-end gap-1">
                <Button variant="ghost" size="icon" :aria-label="`Sửa ${product.name}`" @click="openEditForm(product)">
                  <Pencil class="size-4" />
                </Button>
                <Button variant="ghost" size="icon" :aria-label="`Xóa ${product.name}`" class="text-red-600 hover:bg-red-50" @click="removeProduct(product)">
                  <Trash2 class="size-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
          <TableRow v-if="visibleProducts.length === 0">
            <TableCell colspan="7" class="py-12 text-center text-slate-500">Không có sản phẩm phù hợp.</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <footer class="mt-4 flex flex-col gap-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
      <p>Hiển thị {{ filteredProducts.length ? (currentPage - 1) * pageSize + 1 : 0 }}–{{ Math.min(currentPage * pageSize, filteredProducts.length) }} / {{ filteredProducts.length }} sản phẩm</p>
      <div class="flex items-center justify-between gap-2 sm:justify-end">
        <label class="flex items-center gap-2">Mỗi trang
          <select v-model.number="pageSize" class="admin-page-size" aria-label="Số sản phẩm mỗi trang">
            <option :value="10">10</option><option :value="20">20</option><option :value="50">50</option>
          </select>
        </label>
        <Button variant="outline" size="sm" :disabled="currentPage <= 1" @click="currentPage--">Trước</Button>
        <span>{{ currentPage }} / {{ pageCount }}</span>
        <Button variant="outline" size="sm" :disabled="currentPage >= pageCount" @click="currentPage++">Tiếp</Button>
      </div>
    </footer>

    <DialogRoot v-model:open="editorOpen">
      <DialogPortal>
        <DialogOverlay class="fixed inset-0 z-50 bg-slate-950/60" />
        <DialogContent class="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[min(94vw,800px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto border border-slate-200 bg-white p-5 shadow-2xl sm:p-7">
          <div class="flex items-start justify-between gap-5">
            <div>
              <DialogTitle class="text-xl font-black uppercase tracking-tight text-slate-900">
                {{ productForm.id ? "Cập nhật sản phẩm" : "Thêm sản phẩm" }}
              </DialogTitle>
              <DialogDescription class="mt-1 text-sm text-slate-500">Thông tin, màu sắc, ảnh và kích cỡ tồn kho.</DialogDescription>
            </div>
            <DialogClose aria-label="Đóng" class="text-slate-500 hover:text-slate-900"><X class="size-5" /></DialogClose>
          </div>

          <form class="mt-6 space-y-6" @submit.prevent="saveProduct">
            <div class="grid gap-4 sm:grid-cols-2">
              <label class="admin-field">SKU<Input v-model.trim="productForm.sku" required /></label>
              <label class="admin-field">Tên sản phẩm<Input v-model.trim="productForm.name" required /></label>
              <label class="admin-field">Thương hiệu
                <select v-model="productForm.brandSlug" required class="admin-select" @change="selectBrand($event.target.value)">
                  <option value="" disabled>Chọn thương hiệu</option>
                  <option v-for="brand in brands" :key="brand.slug" :value="brand.slug">{{ brand.name }}</option>
                </select>
              </label>
              <label class="admin-field">Danh mục
                <select v-model="productForm.categorySlug" required class="admin-select">
                  <option value="" disabled>Chọn danh mục</option>
                  <option v-for="category in categories" :key="category.slug" :value="category.slug">{{ category.name }}</option>
                </select>
              </label>
              <label class="admin-field">Giới tính
                <select v-model="productForm.gender" class="admin-select">
                  <option value="men">Nam</option><option value="women">Nữ</option><option value="unisex">Unisex</option>
                </select>
              </label>
              <label class="admin-field">Giá gốc<Input v-model.number="productForm.originalPrice" required min="0" type="number" /></label>
              <label class="admin-field">Giá bán<Input v-model.number="productForm.salePrice" required min="0" type="number" /></label>
              <label class="admin-field sm:col-span-2">Mô tả<textarea v-model.trim="productForm.description" rows="3" class="admin-select h-auto py-2" /></label>
            </div>

            <div class="flex flex-wrap gap-5 border-y border-slate-200 py-4">
              <label class="flex items-center gap-2 text-xs font-semibold"><input v-model="productForm.isFeatured" type="checkbox" class="accent-slate-900" /> Sản phẩm nổi bật</label>
              <label class="flex items-center gap-2 text-xs font-semibold"><input v-model="productForm.isNew" type="checkbox" class="accent-slate-900" /> Sản phẩm mới</label>
              <label class="flex items-center gap-2 text-xs font-semibold"><input v-model="productForm.isBestSeller" type="checkbox" class="accent-slate-900" /> Bán chạy</label>
            </div>

            <div>
              <div class="flex items-center justify-between gap-3">
                <h3 class="text-sm font-black uppercase">Màu sắc và ảnh</h3>
                <Button type="button" variant="outline" size="sm" @click="addColor">Thêm màu</Button>
              </div>
              <div v-for="(color, index) in productForm.colors" :key="index" class="mt-3 grid gap-2 border border-slate-200 p-3 sm:grid-cols-[1fr_110px_2fr_auto]">
                <Input v-model.trim="color.colorName" required placeholder="Tên màu" />
                <Input v-model.trim="color.colorCode" required type="color" class="px-1 py-1" aria-label="Mã màu" />
                <Input v-model.trim="color.images[0]" placeholder="URL ảnh đại diện" />
                <Button type="button" variant="ghost" size="icon" aria-label="Xóa màu" @click="removeColor(index)"><Trash2 class="size-4" /></Button>
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between gap-3">
                <h3 class="text-sm font-black uppercase">Kích cỡ và tồn kho</h3>
                <Button type="button" variant="outline" size="sm" @click="addSize">Thêm size</Button>
              </div>
              <div v-for="(size, index) in productForm.sizes" :key="index" class="mt-3 grid grid-cols-2 gap-2 border border-slate-200 p-3 sm:grid-cols-[1fr_1fr_1fr_1fr_auto]">
                <Input v-model.trim="size.us" placeholder="US" />
                <Input v-model.trim="size.eu" placeholder="EU" />
                <Input v-model.trim="size.cm" placeholder="CM" />
                <Input v-model.number="size.stock" min="0" type="number" placeholder="Tồn kho" />
                <Button type="button" variant="ghost" size="icon" aria-label="Xóa size" @click="removeSize(index)"><Trash2 class="size-4" /></Button>
              </div>
            </div>

            <p v-if="errorMessage" role="alert" class="text-sm text-red-600">{{ errorMessage }}</p>
            <div class="flex justify-end gap-2 border-t border-slate-200 pt-4">
              <DialogClose as-child><Button variant="outline">Hủy</Button></DialogClose>
              <Button type="submit" :disabled="isSaving">{{ isSaving ? "Đang lưu..." : "Lưu sản phẩm" }}</Button>
            </div>
          </form>
        </DialogContent>
      </DialogPortal>
    </DialogRoot>
  </section>
</template>

<style scoped>
.admin-field {
  display: grid;
  gap: 7px;
  color: #334155;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.admin-select {
  width: 100%;
  min-height: 40px;
  border: 1px solid #cbd5e1;
  border-radius: 2px;
  background: white;
  padding: 0 10px;
  color: #0f172a;
  font-size: 13px;
  font-weight: 400;
  letter-spacing: normal;
  outline: none;
  text-transform: none;
}

.admin-select:focus {
  border-color: #0f172a;
}

.admin-filter,
.admin-page-size {
  min-width: 0;
  height: 44px;
  border: 1px solid #cbd5e1;
  background: white;
  padding: 0 10px;
  color: #334155;
  font-size: 12px;
  outline: none;
}

.admin-page-size {
  height: 32px;
}
</style>
