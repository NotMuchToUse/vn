<script setup>
import { ref } from "vue";
import { ArrowUpRight } from "@lucide/vue";
import { RouterLink } from "vue-router";

defineProps({
  categories: {
    type: Array,
    default: () => [],
  },
});

const unavailableImages = ref([]);
</script>

<template>
  <section class="bg-gray-50 py-12 sm:py-16">
    <div class="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
      <div class="mb-7">
        <p class="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">Tìm theo nhu cầu</p>
        <h2 class="mt-2 text-2xl font-black uppercase tracking-tight text-slate-900 sm:text-3xl">Môn thể thao</h2>
      </div>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <RouterLink
          v-for="category in categories"
          :key="category.slug"
          :to="`/products?category=${category.slug}`"
          class="group relative min-h-[230px] overflow-hidden bg-slate-200"
        >
          <img
            v-if="!unavailableImages.includes(category.id)"
            :src="category.image"
            :alt="category.name"
            class="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
            @error="unavailableImages.push(category.id)"
          />
          <div v-else class="absolute inset-0 bg-gradient-to-br from-slate-300 to-slate-500" />
          <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
          <div class="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-5 text-white">
            <h3 class="text-lg font-black uppercase leading-tight">{{ category.name }}</h3>
            <span class="store-accent-on-group flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-slate-900 transition">
              <ArrowUpRight class="size-4" />
            </span>
          </div>
        </RouterLink>
      </div>
    </div>
  </section>
</template>
