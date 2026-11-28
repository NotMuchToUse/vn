<script setup>
import { computed } from "vue";

const props = defineProps({
  as: { type: [String, Object], default: "button" },
  variant: { type: String, default: "default" },
  size: { type: String, default: "default" },
  type: { type: String, default: "button" },
});

const variants = {
  default: "store-accent-bg text-black store-accent-hover",
  outline: "border border-slate-300 bg-white text-slate-900 hover:bg-slate-50",
  secondary: "store-primary-bg text-white store-primary-hover",
  ghost: "text-slate-800 hover:bg-slate-100",
  destructive: "bg-[#e60000] text-white hover:bg-red-700",
};

const sizes = {
  default: "h-10 px-4 py-2",
  sm: "h-8 rounded px-3 text-xs",
  lg: "h-12 px-6",
  icon: "size-10",
};

const buttonClass = computed(() => [
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-sm text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 disabled:pointer-events-none disabled:opacity-50",
  variants[props.variant] ?? variants.default,
  sizes[props.size] ?? sizes.default,
]);
</script>

<template>
  <component :is="as" v-bind="$attrs" :type="as === 'button' ? type : undefined" :class="buttonClass">
    <slot />
  </component>
</template>
