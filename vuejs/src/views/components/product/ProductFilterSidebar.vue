<script setup>
import Button from "@/views/components/ui/button/Button.vue";
import Input from "@/views/components/ui/input/Input.vue";

defineProps({
  categories: { type: Array, default: () => [] },
  brands: { type: Array, default: () => [] },
  selectedCategory: { type: String, default: "" },
  selectedBrand: { type: String, default: "" },
  selectedGender: { type: String, default: "" },
  minPrice: { type: [String, Number], default: "" },
  maxPrice: { type: [String, Number], default: "" },
  sizeSystem: { type: String, default: "us" },
  selectedSize: { type: String, default: "" },
});

const emit = defineEmits([
  "update:selectedCategory",
  "update:selectedBrand",
  "update:selectedGender",
  "update:minPrice",
  "update:maxPrice",
  "update:sizeSystem",
  "update:selectedSize",
  "reset",
]);
</script>

<template>
  <aside class="h-fit border border-slate-200 bg-white p-5">
    <div class="flex items-center justify-between">
      <h2 class="text-sm font-black uppercase tracking-wide text-slate-900">Bộ lọc</h2>
      <Button variant="ghost" size="sm" @click="emit('reset')">Xóa bộ lọc</Button>
    </div>

    <label class="filter-label mt-5">
      Môn thể thao
      <select :value="selectedCategory" class="filter-select" @change="emit('update:selectedCategory', $event.target.value)">
        <option value="">Tất cả</option>
        <option v-for="category in categories" :key="category.slug" :value="category.slug">{{ category.name }}</option>
      </select>
    </label>

    <label class="filter-label mt-5">
      Thương hiệu
      <select :value="selectedBrand" class="filter-select" @change="emit('update:selectedBrand', $event.target.value)">
        <option value="">Tất cả thương hiệu</option>
        <option v-for="brand in brands" :key="brand.slug" :value="brand.slug">{{ brand.name }}</option>
      </select>
    </label>

    <fieldset class="mt-5">
      <legend class="text-xs font-bold text-slate-800">Giới tính</legend>
      <label v-for="gender in [{ value: 'men', label: 'Nam' }, { value: 'women', label: 'Nữ' }]" :key="gender.value" class="mt-3 flex items-center gap-2 text-sm text-slate-600">
        <input
          type="checkbox"
          class="size-4 accent-[#0f172a]"
          :checked="selectedGender === gender.value"
          @change="emit('update:selectedGender', $event.target.checked ? gender.value : '')"
        />
        {{ gender.label }}
      </label>
    </fieldset>

    <fieldset class="mt-5">
      <legend class="text-xs font-bold text-slate-800">Khoảng giá (VND)</legend>
      <div class="mt-2 grid grid-cols-2 gap-2">
        <Input type="number" min="0" placeholder="Từ" :model-value="minPrice" @update:model-value="emit('update:minPrice', $event)" />
        <Input type="number" min="0" placeholder="Đến" :model-value="maxPrice" @update:model-value="emit('update:maxPrice', $event)" />
      </div>
    </fieldset>

    <fieldset class="mt-5">
      <legend class="text-xs font-bold text-slate-800">Kích cỡ giày</legend>
      <div class="mt-2 grid grid-cols-[90px_1fr] gap-2">
        <select :value="sizeSystem" class="filter-select" @change="emit('update:sizeSystem', $event.target.value)">
          <option value="us">US</option>
          <option value="eu">EU</option>
        </select>
        <Input :model-value="selectedSize" :placeholder="sizeSystem === 'us' ? 'Ví dụ: US 8' : 'Ví dụ: 41'" @update:model-value="emit('update:selectedSize', $event)" />
      </div>
    </fieldset>
  </aside>
</template>

<style scoped>
.filter-label {
  display: grid;
  gap: 8px;
  color: #1e293b;
  font-size: 12px;
  font-weight: 700;
}

.filter-select {
  width: 100%;
  height: 40px;
  border: 1px solid #cbd5e1;
  border-radius: 2px;
  background: white;
  padding: 0 10px;
  color: #334155;
  font-size: 13px;
  outline: none;
}

.filter-select:focus {
  border-color: #0f172a;
  box-shadow: 0 0 0 2px rgb(15 23 42 / 10%);
}
</style>
