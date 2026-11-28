<script setup>
defineProps({
  modelValue: { type: [String, Number], default: "" },
});

const emit = defineEmits(["update:modelValue"]);
</script>

<template>
  <input
    v-bind="$attrs"
    :value="modelValue"
    class="flex h-10 w-full rounded-sm border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 disabled:cursor-not-allowed disabled:opacity-50"
    @input="emit('update:modelValue', $event.target.value)"
  />
</template>
