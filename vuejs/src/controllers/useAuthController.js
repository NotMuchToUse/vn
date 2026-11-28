import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  getCurrentUser,
  isAuthenticated,
  login,
  logout,
  register,
} from "@/models/AuthModel.js";

export function useAuthController() {
  const router = useRouter();
  const route = useRoute();
  const currentUser = getCurrentUser();
  const isLoggedIn = computed(() => isAuthenticated());
  const isSubmitting = ref(false);
  const authError = ref("");

  async function submitLogin({ email, password }) {
    authError.value = "";
    isSubmitting.value = true;
    try {
      await login({ email: email.trim(), password });
      const redirect =
        typeof route.query.redirect === "string" ? route.query.redirect : "/";
      await router.replace(redirect);
      return true;
    } catch (error) {
      authError.value =
        error instanceof Error ? error.message : "Đăng nhập không thành công.";
      return false;
    } finally {
      isSubmitting.value = false;
    }
  }

  async function submitRegistration({ email, password, name }) {
    authError.value = "";
    isSubmitting.value = true;
    try {
      await register({ email: email.trim(), password, name: name.trim() });
      await router.replace("/");
      return true;
    } catch (error) {
      authError.value =
        error instanceof Error ? error.message : "Đăng ký không thành công.";
      return false;
    } finally {
      isSubmitting.value = false;
    }
  }

  async function signOut() {
    logout();
    await router.replace("/");
  }

  return {
    authError,
    currentUser,
    isLoggedIn,
    isSubmitting,
    signOut,
    submitLogin,
    submitRegistration,
  };
}
