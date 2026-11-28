<script setup>
import { computed } from "vue";
import { Pencil, Plus, Search, Trash2, X } from "@lucide/vue";
import { useAdminResourceController } from "@/controllers/useAdminResourceController.js";
import Button from "@/views/components/ui/button/Button.vue";
import Input from "@/views/components/ui/input/Input.vue";
import Badge from "@/views/components/ui/badge/Badge.vue";
import Table from "@/views/components/ui/table/Table.vue";
import TableBody from "@/views/components/ui/table/TableBody.vue";
import TableCell from "@/views/components/ui/table/TableCell.vue";
import TableHead from "@/views/components/ui/table/TableHead.vue";
import TableHeader from "@/views/components/ui/table/TableHeader.vue";
import TableRow from "@/views/components/ui/table/TableRow.vue";

const props = defineProps({
  resource: {
    type: String,
    required: true,
    validator: (value) => ["categories", "brands", "users", "orders"].includes(value),
  },
});

const {
  availableFilters,
  currentPage,
  editorOpen,
  editingId,
  errorMessage,
  filteredRecords,
  form,
  isLoading,
  isSaving,
  loadRecords,
  openCreateForm,
  openEditForm,
  pageCount,
  pageSize,
  paginatedRecords,
  recordBeingEdited,
  removeRecord,
  saveRecord,
  searchQuery,
  selectedFilter,
  title,
} = useAdminResourceController(props.resource);

const isCatalog = computed(() => ["categories", "brands"].includes(props.resource));
const canCreate = computed(() => props.resource !== "orders");
const resultStart = computed(() =>
  filteredRecords.value.length ? (currentPage.value - 1) * pageSize.value + 1 : 0,
);
const resultEnd = computed(() =>
  Math.min(currentPage.value * pageSize.value, filteredRecords.value.length),
);
const formatPrice = (value) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
const formatDate = (value) =>
  value ? new Date(value).toLocaleString("vi-VN") : "—";
</script>

<template>
  <section>
    <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Quản lý cửa hàng</p>
        <h1 class="mt-2 text-3xl font-black tracking-tight text-slate-900">{{ title }}</h1>
      </div>
      <Button v-if="canCreate" @click="openCreateForm">
        <Plus class="size-4" /> Thêm {{ title.toLocaleLowerCase("vi") }}
      </Button>
    </header>

    <div class="mt-6 flex flex-col gap-3 md:flex-row">
      <div class="flex h-11 min-w-0 flex-1 items-center gap-2 border border-slate-300 bg-white px-3">
        <Search class="size-4 shrink-0 text-slate-500" />
        <Input v-model="searchQuery" class="h-full border-0 px-0 shadow-none focus:ring-0" :placeholder="`Tìm ${title.toLocaleLowerCase('vi')}...`" />
      </div>
      <select v-if="availableFilters.length" v-model="selectedFilter" class="admin-filter-select" aria-label="Lọc danh sách">
        <option value="">Tất cả</option>
        <option v-for="filter in availableFilters" :key="filter.value" :value="filter.value">{{ filter.label }}</option>
      </select>
      <Button variant="outline" :disabled="isLoading" @click="loadRecords">Làm mới</Button>
    </div>

    <p v-if="errorMessage" role="alert" class="mt-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{{ errorMessage }}</p>

    <div class="mt-5 overflow-x-auto border border-slate-200 bg-white">
      <div v-if="isLoading" class="p-10 text-center text-sm text-slate-500">Đang tải dữ liệu...</div>
      <Table v-else>
        <TableHeader>
          <TableRow v-if="resource === 'categories' || resource === 'brands'">
            <TableHead>Tên</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>Hình ảnh</TableHead>
            <TableHead><span class="sr-only">Thao tác</span></TableHead>
          </TableRow>
          <TableRow v-else-if="resource === 'users'">
            <TableHead>Tên tài khoản</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Vai trò</TableHead>
            <TableHead><span class="sr-only">Thao tác</span></TableHead>
          </TableRow>
          <TableRow v-else>
            <TableHead>Mã đơn</TableHead>
            <TableHead>Ngày đặt</TableHead>
            <TableHead>Khách hàng ID</TableHead>
            <TableHead>Số mặt hàng</TableHead>
            <TableHead>Tổng tiền</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead><span class="sr-only">Thao tác</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="resource === 'categories' || resource === 'brands'">
            <TableRow v-for="record in paginatedRecords" :key="record.id">
              <TableCell class="font-semibold">{{ record.name }}</TableCell>
              <TableCell class="font-mono text-xs text-slate-500">{{ record.slug }}</TableCell>
              <TableCell class="max-w-[280px] truncate text-xs text-slate-500">{{ resource === "brands" ? record.logo : record.image }}</TableCell>
              <TableCell>
                <div class="flex justify-end gap-1">
                  <Button variant="ghost" size="icon" :aria-label="`Sửa ${record.name}`" @click="openEditForm(record)"><Pencil class="size-4" /></Button>
                  <Button variant="ghost" size="icon" class="text-red-600 hover:bg-red-50" :aria-label="`Xóa ${record.name}`" @click="removeRecord(record)"><Trash2 class="size-4" /></Button>
                </div>
              </TableCell>
            </TableRow>
          </template>
          <template v-else-if="resource === 'users'">
            <TableRow v-for="record in paginatedRecords" :key="record.id">
              <TableCell class="font-semibold">{{ record.name || "Chưa đặt tên" }}</TableCell>
              <TableCell>{{ record.email }}</TableCell>
              <TableCell><Badge :variant="record.role === 'admin' ? 'default' : 'outline'">{{ record.role === "admin" ? "Quản trị" : "Khách hàng" }}</Badge></TableCell>
              <TableCell>
                <div class="flex justify-end gap-1">
                  <Button variant="ghost" size="icon" :aria-label="`Sửa ${record.email}`" @click="openEditForm(record)"><Pencil class="size-4" /></Button>
                  <Button variant="ghost" size="icon" class="text-red-600 hover:bg-red-50" :aria-label="`Xóa ${record.email}`" @click="removeRecord(record)"><Trash2 class="size-4" /></Button>
                </div>
              </TableCell>
            </TableRow>
          </template>
          <template v-else>
            <TableRow v-for="record in paginatedRecords" :key="record.id">
              <TableCell class="font-bold">#{{ record.id }}</TableCell>
              <TableCell class="whitespace-nowrap text-xs">{{ formatDate(record.createdAt) }}</TableCell>
              <TableCell>{{ record.userId ?? "—" }}</TableCell>
              <TableCell>{{ record.items?.reduce((sum, item) => sum + Number(item.quantity || 0), 0) ?? 0 }}</TableCell>
              <TableCell class="whitespace-nowrap font-semibold">{{ formatPrice(record.total) }}</TableCell>
              <TableCell><Badge variant="outline">{{ record.status || "Chưa rõ" }}</Badge></TableCell>
              <TableCell>
                <div class="flex justify-end gap-1">
                  <Button variant="ghost" size="icon" :aria-label="`Cập nhật đơn hàng ${record.id}`" @click="openEditForm(record)"><Pencil class="size-4" /></Button>
                  <Button variant="ghost" size="icon" class="text-red-600 hover:bg-red-50" :aria-label="`Xóa đơn hàng ${record.id}`" @click="removeRecord(record)"><Trash2 class="size-4" /></Button>
                </div>
              </TableCell>
            </TableRow>
          </template>
          <TableRow v-if="paginatedRecords.length === 0">
            <TableCell :colspan="isCatalog || resource === 'users' ? 4 : 7" class="py-12 text-center text-slate-500">Không có dữ liệu phù hợp.</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <footer class="mt-4 flex flex-col gap-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
      <p>Hiển thị {{ resultStart }}–{{ resultEnd }} / {{ filteredRecords.length }}</p>
      <div class="flex items-center justify-between gap-2 sm:justify-end">
        <label class="flex items-center gap-2">
          Mỗi trang
          <select v-model.number="pageSize" class="admin-page-size" aria-label="Số dòng mỗi trang">
            <option :value="10">10</option><option :value="20">20</option><option :value="50">50</option>
          </select>
        </label>
        <Button variant="outline" size="sm" :disabled="currentPage <= 1" @click="currentPage--">Trước</Button>
        <span>{{ currentPage }} / {{ pageCount }}</span>
        <Button variant="outline" size="sm" :disabled="currentPage >= pageCount" @click="currentPage++">Tiếp</Button>
      </div>
    </footer>

    <div v-if="editorOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4" @click.self="editorOpen = false">
      <section role="dialog" aria-modal="true" class="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-slate-200 bg-white p-5 shadow-2xl sm:p-7">
        <header class="flex items-start justify-between gap-4">
          <div>
            <h2 class="text-xl font-black text-slate-900">{{ editingId === null ? "Thêm" : "Cập nhật" }} {{ title.toLocaleLowerCase("vi") }}</h2>
            <p v-if="resource === 'users'" class="mt-1 text-xs text-slate-500">Mật khẩu không được hiển thị hoặc chỉnh sửa tại đây.</p>
          </div>
          <button type="button" class="text-slate-500 hover:text-slate-900" aria-label="Đóng" @click="editorOpen = false"><X class="size-5" /></button>
        </header>
        <form class="mt-6 space-y-4" @submit.prevent="saveRecord">
          <template v-if="resource === 'categories' || resource === 'brands'">
            <label class="admin-field">Tên<Input v-model.trim="form.name" required /></label>
            <label class="admin-field">Slug<Input v-model.trim="form.slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" /></label>
            <label v-if="resource === 'brands'" class="admin-field">URL logo<Input v-model.trim="form.logo" type="url" /></label>
            <label v-else class="admin-field">URL ảnh<Input v-model.trim="form.image" type="url" /></label>
          </template>
          <template v-else-if="resource === 'users'">
            <label class="admin-field">Tên<Input v-model.trim="form.name" required /></label>
            <label class="admin-field">Email<Input v-model.trim="form.email" type="email" required /></label>
            <label v-if="editingId === null" class="admin-field">Mật khẩu khởi tạo<Input v-model="form.password" type="password" minlength="6" required autocomplete="new-password" /></label>
          </template>
          <template v-else>
            <div class="grid gap-3 border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2">
              <p><span class="font-bold text-slate-500">Khách hàng ID:</span> {{ recordBeingEdited?.userId ?? "—" }}</p>
              <p><span class="font-bold text-slate-500">Ngày đặt:</span> {{ formatDate(recordBeingEdited?.createdAt) }}</p>
              <p class="sm:col-span-2"><span class="font-bold text-slate-500">Địa chỉ giao hàng:</span> {{ recordBeingEdited?.shippingAddress || "Chưa có thông tin" }}</p>
              <div class="sm:col-span-2">
                <p class="font-bold text-slate-500">Mặt hàng</p>
                <ul class="mt-2 space-y-1">
                  <li v-for="(item, index) in recordBeingEdited?.items ?? []" :key="`${item.productId}-${index}`">
                    {{ item.name }} · {{ item.size?.eu ? `EU ${item.size.eu}` : "Chưa chọn size" }} · SL {{ item.quantity }}
                  </li>
                  <li v-if="!recordBeingEdited?.items?.length">Đơn hàng không có chi tiết mặt hàng.</li>
                </ul>
              </div>
            </div>
            <label class="admin-field">Trạng thái
            <select v-model="form.status" class="admin-input">
              <option value="pending">Chờ xử lý</option>
              <option value="processing">Đang xử lý</option>
              <option value="shipped">Đang giao</option>
              <option value="completed">Hoàn tất</option>
              <option value="cancelled">Đã hủy</option>
            </select>
            </label>
          </template>
          <div class="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <Button type="button" variant="outline" @click="editorOpen = false">Hủy</Button>
            <Button type="submit" :disabled="isSaving">{{ isSaving ? "Đang lưu..." : "Lưu" }}</Button>
          </div>
        </form>
      </section>
    </div>
  </section>
</template>

<style scoped>
.admin-filter-select,
.admin-page-size,
.admin-input {
  min-height: 40px;
  border: 1px solid #cbd5e1;
  background: white;
  padding: 0 10px;
  color: #0f172a;
  font-size: 13px;
  outline: none;
}

.admin-filter-select {
  min-width: 180px;
}

.admin-page-size {
  min-height: 32px;
  padding: 0 8px;
}

.admin-input {
  width: 100%;
}

.admin-field {
  display: grid;
  gap: 7px;
  color: #334155;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
</style>
