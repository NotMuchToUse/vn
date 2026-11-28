<script setup>
import { ChevronDown, ChevronUp, Plus, Save, Trash2 } from "@lucide/vue";
import { useAdminStoreSettingsController } from "@/controllers/useAdminStoreSettingsController.js";
import Button from "@/views/components/ui/button/Button.vue";
import Input from "@/views/components/ui/input/Input.vue";

const {
  addHeroSlide,
  addPromoBanner,
  banners,
  errorMessage,
  isLoading,
  isSaving,
  loadEditorData,
  moveHomeSection,
  policyItems,
  addPolicy,
  removeHeroSlide,
  removePromoBanner,
  removePolicy,
  saveSettings,
  settings,
  successMessage,
} = useAdminStoreSettingsController();
</script>

<template>
  <section>
    <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Tùy chỉnh storefront</p>
        <h1 class="mt-2 text-3xl font-black tracking-tight text-slate-900">Cài đặt trang</h1>
        <p class="mt-1 text-sm text-slate-500">Quản lý nhận diện, liên hệ, chính sách và nội dung banner.</p>
      </div>
      <Button :disabled="isLoading || isSaving" @click="saveSettings">
        <Save class="size-4" /> {{ isSaving ? "Đang lưu..." : "Lưu thay đổi" }}
      </Button>
    </header>

    <div v-if="errorMessage" role="alert" class="mt-5 flex items-center justify-between gap-4 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <span>{{ errorMessage }}</span>
      <button type="button" class="font-bold underline" @click="loadEditorData">Thử lại</button>
    </div>
    <p v-if="successMessage" role="status" class="mt-5 border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{{ successMessage }}</p>
    <div v-if="isLoading || !banners" class="mt-6 border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">Đang tải cài đặt...</div>

    <form v-else class="mt-6 space-y-6" @submit.prevent="saveSettings">
      <section class="admin-settings-panel">
        <div class="admin-panel-heading">
          <div><h2>Nhận diện và thông báo</h2><p>Tên cửa hàng, nội dung thanh thông báo và giao diện màu sắc.</p></div>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <label class="admin-field">Tên cửa hàng<Input v-model.trim="settings.storeName" required /></label>
          <div class="grid grid-cols-2 gap-3">
            <label class="admin-field">Phần đầu logo<Input v-model.trim="settings.logoPrefix" required /></label>
            <label class="admin-field">Phần nhấn logo<Input v-model.trim="settings.logoSuffix" required /></label>
          </div>
          <label class="admin-field sm:col-span-2">Thanh thông báo<Input v-model.trim="settings.announcement" /></label>
          <label class="admin-field">Màu chính
            <span class="flex h-10 items-center gap-3 border border-slate-300 px-2"><input v-model="settings.primaryColor" type="color" class="size-7 border-0 p-0" /><span class="font-mono text-xs font-normal">{{ settings.primaryColor }}</span></span>
          </label>
          <label class="admin-field">Màu nhấn
            <span class="flex h-10 items-center gap-3 border border-slate-300 px-2"><input v-model="settings.accentColor" type="color" class="size-7 border-0 p-0" /><span class="font-mono text-xs font-normal">{{ settings.accentColor }}</span></span>
          </label>
        </div>
      </section>

      <section class="admin-settings-panel">
        <div class="admin-panel-heading"><div><h2>Thông tin cửa hàng</h2><p>Để trống các thông tin chưa có thay vì hiển thị giá trị không chính xác.</p></div></div>
        <div class="grid gap-4 sm:grid-cols-2">
          <label class="admin-field">Hotline<Input v-model.trim="settings.phone" type="tel" placeholder="Chưa cập nhật" /></label>
          <label class="admin-field">Email<Input v-model.trim="settings.email" type="email" placeholder="Chưa cập nhật" /></label>
          <label class="admin-field sm:col-span-2">Địa chỉ<Input v-model.trim="settings.address" placeholder="Chưa cập nhật" /></label>
          <label class="admin-field sm:col-span-2">Mô tả chân trang<textarea v-model.trim="settings.footerDescription" rows="3" class="admin-input" /></label>
        </div>
      </section>

      <section class="admin-settings-panel">
        <div class="admin-panel-heading"><div><h2>Bố cục trang chủ</h2><p>Bật/tắt và sắp xếp thứ tự các khu vực hiển thị ở trang chủ.</p></div></div>
        <div class="divide-y divide-slate-100 border border-slate-200">
          <div v-for="(section, index) in settings.homeSections" :key="section.id" class="flex items-center gap-3 px-3 py-2.5">
            <input v-model="section.enabled" type="checkbox" class="size-4 accent-slate-900" :aria-label="`Hiển thị ${section.label}`" />
            <span class="min-w-0 flex-1 text-sm font-semibold text-slate-800">{{ section.label }}</span>
            <div class="flex gap-1">
              <Button type="button" variant="ghost" size="icon" :disabled="index === 0" :aria-label="`Chuyển ${section.label} lên`" @click="moveHomeSection(index, -1)"><ChevronUp class="size-4" /></Button>
              <Button type="button" variant="ghost" size="icon" :disabled="index === settings.homeSections.length - 1" :aria-label="`Chuyển ${section.label} xuống`" @click="moveHomeSection(index, 1)"><ChevronDown class="size-4" /></Button>
            </div>
          </div>
        </div>
      </section>

      <section class="admin-settings-panel">
        <div class="admin-panel-heading"><div><h2>Carousel trang chủ</h2><p>Chỉnh sửa nội dung, liên kết và ảnh cho từng banner.</p></div><Button type="button" variant="outline" size="sm" @click="addHeroSlide"><Plus class="size-4" /> Thêm banner</Button></div>
        <article v-for="(slide, index) in banners.heroSlides" :key="slide.id" class="admin-banner-card">
          <div class="flex items-center justify-between"><h3>Banner {{ index + 1 }}</h3><Button type="button" variant="ghost" size="icon" aria-label="Xóa banner" @click="removeHeroSlide(index)"><Trash2 class="size-4 text-red-600" /></Button></div>
          <div class="mt-3 grid gap-3 sm:grid-cols-2">
            <label class="admin-field">Tiêu đề<Input v-model.trim="slide.title" required /></label>
            <label class="admin-field">Dòng mô tả<Input v-model.trim="slide.subtitle" /></label>
            <label class="admin-field">Nhãn nút<Input v-model.trim="slide.ctaText" /></label>
            <label class="admin-field">Đường dẫn<Input v-model.trim="slide.link" required /></label>
            <label class="admin-field sm:col-span-2">URL ảnh<Input v-model.trim="slide.image" type="url" /></label>
          </div>
        </article>
        <p v-if="!banners.heroSlides.length" class="text-sm text-slate-500">Chưa có banner.</p>
      </section>

      <section class="admin-settings-panel">
        <div class="admin-panel-heading"><div><h2>Banner ưu đãi</h2><p>Quản lý các thẻ ưu đãi trên trang chủ.</p></div><Button type="button" variant="outline" size="sm" @click="addPromoBanner"><Plus class="size-4" /> Thêm ưu đãi</Button></div>
        <article v-for="(banner, index) in banners.promoGrid" :key="banner.id" class="admin-banner-card">
          <div class="flex items-center justify-between"><h3>Ưu đãi {{ index + 1 }}</h3><Button type="button" variant="ghost" size="icon" aria-label="Xóa ưu đãi" @click="removePromoBanner(index)"><Trash2 class="size-4 text-red-600" /></Button></div>
          <div class="mt-3 grid gap-3 sm:grid-cols-2">
            <label class="admin-field">Tiêu đề<Input v-model.trim="banner.title" required /></label>
            <label class="admin-field">Đường dẫn<Input v-model.trim="banner.link" required /></label>
            <label class="admin-field sm:col-span-2">URL ảnh<Input v-model.trim="banner.image" type="url" /></label>
          </div>
        </article>
        <label class="admin-field mt-5">Banner toàn chiều rộng
          <div class="grid gap-3 border border-slate-200 p-4 sm:grid-cols-2">
            <Input v-model.trim="banners.fullBanner.title" placeholder="Tiêu đề" />
            <Input v-model.trim="banners.fullBanner.subtitle" placeholder="Mô tả" />
            <Input v-model.trim="banners.fullBanner.ctaText" placeholder="Nhãn nút" />
            <Input v-model.trim="banners.fullBanner.link" placeholder="Đường dẫn" />
            <Input v-model.trim="banners.fullBanner.image" type="url" placeholder="URL ảnh" class="sm:col-span-2" />
          </div>
        </label>
      </section>

      <section class="admin-settings-panel">
        <div class="admin-panel-heading"><div><h2>Nội dung chính sách</h2><p>Nội dung được hiển thị trực tiếp cho khách hàng.</p></div><Button type="button" variant="outline" size="sm" @click="addPolicy"><Plus class="size-4" /> Thêm chính sách</Button></div>
        <article v-for="policy in policyItems" :key="policy.id" class="admin-banner-card">
          <div class="mb-3 flex justify-end"><Button type="button" variant="ghost" size="icon" aria-label="Xóa chính sách" @click="removePolicy(policyItems.indexOf(policy))"><Trash2 class="size-4 text-red-600" /></Button></div>
          <div class="grid gap-3">
            <label class="admin-field">Tiêu đề<Input v-model.trim="policy.title" required /></label>
            <label class="admin-field">Nội dung<textarea v-model.trim="policy.content" rows="4" class="admin-input" required /></label>
          </div>
        </article>
      </section>

      <div class="flex justify-end">
        <Button type="submit" :disabled="isSaving"><Save class="size-4" /> {{ isSaving ? "Đang lưu..." : "Lưu tất cả thay đổi" }}</Button>
      </div>
    </form>
  </section>
</template>

<style scoped>
.admin-settings-panel {
  border: 1px solid #e2e8f0;
  background: white;
  padding: 20px;
}

.admin-panel-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}

.admin-panel-heading h2 {
  color: #0f172a;
  font-size: 15px;
  font-weight: 900;
}

.admin-panel-heading p {
  margin-top: 4px;
  color: #64748b;
  font-size: 12px;
}

.admin-banner-card {
  margin-top: 12px;
  border: 1px solid #e2e8f0;
  padding: 14px;
}

.admin-banner-card h3 {
  color: #334155;
  font-size: 12px;
  font-weight: 800;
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

.admin-input {
  width: 100%;
  min-height: 40px;
  border: 1px solid #cbd5e1;
  padding: 9px 10px;
  color: #0f172a;
  font-size: 13px;
  font-weight: 400;
  letter-spacing: normal;
  outline: none;
  text-transform: none;
}

.admin-input:focus {
  border-color: #0f172a;
}
</style>
