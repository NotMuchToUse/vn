<script setup>
import { ref } from "vue";
import { Mail, MapPin, MessageCircle, Phone } from "@lucide/vue";
import Button from "@/views/components/ui/button/Button.vue";
import Input from "@/views/components/ui/input/Input.vue";
import Card from "@/views/components/ui/card/Card.vue";
import CardContent from "@/views/components/ui/card/CardContent.vue";
import { useStorefrontSettingsController } from "@/controllers/useStorefrontSettingsController.js";

const { settings } = useStorefrontSettingsController();
const name = ref("");
const email = ref("");
const message = ref("");
const submitted = ref(false);

function submitInquiry() {
  submitted.value = true;
  name.value = "";
  email.value = "";
  message.value = "";
}
</script>

<template>
  <section class="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
    <p class="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">Chúng tôi sẵn sàng hỗ trợ</p>
    <h1 class="mt-2 text-3xl font-black uppercase tracking-tight text-slate-900 sm:text-4xl">Liên hệ</h1>
    <div class="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <div>
        <h2 class="text-lg font-black uppercase tracking-wide">Kênh hỗ trợ</h2>
        <div class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <Card>
            <CardContent class="flex items-start gap-4 p-5">
              <span class="flex size-10 shrink-0 items-center justify-center store-accent-bg text-black"><Phone class="size-5" /></span>
              <div><p class="text-xs font-bold uppercase tracking-wide text-slate-500">Hotline</p><p class="mt-1 text-sm font-bold text-slate-900">{{ settings.phone || "Chưa cập nhật" }}</p></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent class="flex items-start gap-4 p-5">
              <span class="flex size-10 shrink-0 items-center justify-center store-accent-bg text-black"><Mail class="size-5" /></span>
              <div><p class="text-xs font-bold uppercase tracking-wide text-slate-500">Email</p><p class="mt-1 text-sm font-bold text-slate-900">{{ settings.email || "Chưa cập nhật" }}</p></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent class="flex items-start gap-4 p-5">
              <span class="flex size-10 shrink-0 items-center justify-center store-accent-bg text-black"><MessageCircle class="size-5" /></span>
              <div><p class="text-xs font-bold uppercase tracking-wide text-slate-500">Mạng xã hội</p><p class="mt-1 text-sm font-semibold text-slate-800">Zalo · Messenger · Facebook</p></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent class="flex items-start gap-4 p-5">
              <span class="flex size-10 shrink-0 items-center justify-center store-accent-bg text-black"><MapPin class="size-5" /></span>
              <div><p class="text-xs font-bold uppercase tracking-wide text-slate-500">Cửa hàng</p><p class="mt-1 text-sm font-semibold leading-5 text-slate-800">{{ settings.address || "Địa chỉ sẽ được bổ sung khi có thông tin chính thức." }}</p></div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardContent class="p-5 sm:p-7">
          <h2 class="text-lg font-black uppercase tracking-wide">Gửi yêu cầu</h2>
          <p class="mt-2 text-sm leading-6 text-slate-500">Để lại thông tin, đội ngũ hỗ trợ sẽ liên hệ với bạn.</p>
          <form class="mt-6 space-y-4" @submit.prevent="submitInquiry">
            <label class="block text-xs font-bold text-slate-700">Họ và tên
              <Input v-model.trim="name" required class="mt-2" autocomplete="name" />
            </label>
            <label class="block text-xs font-bold text-slate-700">Email
              <Input v-model.trim="email" required type="email" class="mt-2" autocomplete="email" />
            </label>
            <label class="block text-xs font-bold text-slate-700">Nội dung
              <textarea v-model.trim="message" required rows="5" class="mt-2 w-full resize-y border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10" />
            </label>
            <p v-if="submitted" role="status" class="text-sm font-semibold text-green-700">
              Biểu mẫu demo đã được ghi nhận trên giao diện. Chức năng gửi lên máy chủ chưa được cấu hình.
            </p>
            <Button type="submit" class="w-full sm:w-auto">Gửi yêu cầu</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  </section>
</template>
