<script setup>
import { AccordionContent, AccordionHeader, AccordionItem, AccordionRoot, AccordionTrigger } from "reka-ui";
import { ChevronDown } from "@lucide/vue";
import { useStorefrontSettingsController } from "@/controllers/useStorefrontSettingsController.js";

const { settings } = useStorefrontSettingsController();
</script>

<template>
  <section class="mx-auto max-w-[1000px] px-4 py-12 sm:px-6 lg:py-16">
    <p class="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">Thông tin mua sắm</p>
    <h1 class="mt-2 text-3xl font-black uppercase tracking-tight text-slate-900 sm:text-4xl">Chính sách</h1>
    <p class="mt-3 max-w-2xl text-sm leading-6 text-slate-500">Thông tin đổi trả, bảo hành, giao hàng và bảo mật dành cho khách hàng SuperSports.</p>

    <AccordionRoot type="single" collapsible class="mt-8 border-t border-slate-200">
      <AccordionItem v-for="policy in settings.policies" :key="policy.id" :value="policy.id" class="border-b border-slate-200">
        <AccordionHeader>
          <AccordionTrigger class="group flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-bold text-slate-900">
            {{ policy.title }}
            <ChevronDown class="size-4 shrink-0 transition group-data-[state=open]:rotate-180" />
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionContent class="pb-5 pr-8 text-sm leading-6 text-slate-600">
          {{ policy.content }}
        </AccordionContent>
      </AccordionItem>
    </AccordionRoot>
  </section>
</template>
