<script setup>
import { computed, ref } from "vue";
import { RouterLink, useRoute } from "vue-router";
import { ArrowRight, LockKeyhole, Mail, UserRound } from "@lucide/vue";
import { useAuthController } from "@/controllers/useAuthController.js";

const route = useRoute();
const isRegister = computed(() => route.name === "register");
const name = ref("");
const email = ref("");
const password = ref("");
const { authError, isSubmitting, submitLogin, submitRegistration } = useAuthController();

async function submitForm() {
  const credentials = {
    name: name.value,
    email: email.value,
    password: password.value,
  };

  if (isRegister.value) {
    await submitRegistration(credentials);
    return;
  }

  await submitLogin(credentials);
}
</script>

<template>
  <section class="mx-auto grid min-h-[620px] max-w-[1440px] items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-10">
    <div class="hidden min-h-[470px] flex-col justify-end bg-[#0f172a] p-10 text-white lg:flex">
      <p class="text-xs font-black uppercase tracking-[0.3em] text-[#ccff00]">Move your way</p>
      <h1 class="mt-4 max-w-lg text-5xl font-black uppercase leading-[1.05]">
        Bước chạy của bạn. Lựa chọn của bạn.
      </h1>
      <p class="mt-5 max-w-md text-sm leading-6 text-slate-300">
        Khám phá những đôi giày phù hợp với mục tiêu vận động của bạn.
      </p>
    </div>

    <div class="mx-auto w-full max-w-md">
      <p class="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
        Tài khoản SuperSports
      </p>
      <h2 class="mt-2 text-3xl font-black uppercase tracking-tight text-slate-900">
        {{ isRegister ? "Tạo tài khoản" : "Đăng nhập" }}
      </h2>
      <p class="mt-2 text-sm text-slate-500">
        {{ isRegister ? "Đăng ký để tiếp tục mua sắm." : "Chào mừng bạn quay trở lại." }}
      </p>

      <form class="mt-8 space-y-5" @submit.prevent="submitForm">
        <label v-if="isRegister" class="block space-y-2">
          <span class="text-sm font-bold text-slate-700">Họ và tên</span>
          <span class="relative block">
            <UserRound class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input v-model.trim="name" required autocomplete="name" class="auth-input pl-10" placeholder="Nguyễn Văn A" />
          </span>
        </label>

        <label class="block space-y-2">
          <span class="text-sm font-bold text-slate-700">Email</span>
          <span class="relative block">
            <Mail class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input v-model.trim="email" required type="email" autocomplete="email" class="auth-input pl-10" placeholder="name@example.com" />
          </span>
        </label>

        <label class="block space-y-2">
          <span class="text-sm font-bold text-slate-700">Mật khẩu</span>
          <span class="relative block">
            <LockKeyhole class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input v-model="password" required type="password" minlength="8" :autocomplete="isRegister ? 'new-password' : 'current-password'" class="auth-input pl-10" placeholder="Tối thiểu 8 ký tự" />
          </span>
        </label>

        <p v-if="authError" role="alert" class="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {{ authError }}
        </p>

        <button type="submit" :disabled="isSubmitting" class="flex h-12 w-full items-center justify-center gap-2 rounded-sm store-accent-bg px-5 text-sm font-black uppercase tracking-wide text-black transition store-accent-hover disabled:cursor-not-allowed disabled:opacity-60">
          {{ isSubmitting ? "Đang xử lý..." : isRegister ? "Đăng ký" : "Đăng nhập" }}
          <ArrowRight class="size-4" />
        </button>
      </form>

      <p class="mt-6 text-center text-sm text-slate-500">
        {{ isRegister ? "Đã có tài khoản?" : "Bạn chưa có tài khoản?" }}
        <RouterLink :to="isRegister ? '/login' : '/register'" class="ml-1 font-bold text-slate-900 underline underline-offset-4">
          {{ isRegister ? "Đăng nhập" : "Đăng ký ngay" }}
        </RouterLink>
      </p>
    </div>
  </section>
</template>

<style scoped>
.auth-input {
  width: 100%;
  height: 46px;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  padding-right: 12px;
  color: #0f172a;
  outline: none;
  transition: border-color 150ms ease, box-shadow 150ms ease;
}

.auth-input:focus {
  border-color: #0f172a;
  box-shadow: 0 0 0 3px rgb(15 23 42 / 10%);
}
</style>
