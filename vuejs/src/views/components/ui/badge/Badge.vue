<script setup>
import { computed } from "vue";

const props = defineProps({
  variant: { type: String, default: "default" },
});

const badgeClass = computed(() => ({
  default: "store-primary-bg text-white",
  sale: "bg-[#e60000] text-white",
  accent: "store-accent-bg text-black",
  outline: "border border-slate-300 text-slate-700",
}[props.variant] ?? "bg-[#0f172a] text-white"));
</script>

<template>
  <span class="inline-flex items-center rounded-sm px-2.5 py-1 text-[10px] font-black uppercase tracking-wide" :class="badgeClass">
    <slot />
  </span>
</template>
