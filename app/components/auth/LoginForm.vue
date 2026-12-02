<script setup lang="ts">
import { reactive, ref, useId } from "vue";
import { useRouter } from "vue-router";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-vue-next";
import Button from "~/components/ui/Button.vue";
import Checkbox from "~/components/ui/Checkbox.vue";
import Input from "~/components/ui/Input.vue";
import Label from "~/components/ui/Label.vue";
import { notifyAuthChanged } from "~/utils/auth-events";

interface LoginFormValues {
  identifier: string;
  password: string;
  rememberMe: boolean;
}

interface LoginFormErrors {
  identifier?: string;
  password?: string;
  form?: string;
}

interface LoginApiResponse {
  message?: string;
  error?: string;
  redirectTo?: string;
}

const props = withDefaults(
  defineProps<{
    className?: string;
  }>(),
  {
    className: "",
  }
);

const emit = defineEmits<{
  (e: "success"): void;
}>();

const router = useRouter();
const identifierId = useId();
const passwordId = useId();
const rememberId = useId();
const identifierErrorId = `${identifierId}-error`;
const passwordErrorId = `${passwordId}-error`;

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]{3,32}$/;
const PHONE_PATTERN = /^0\d{8,9}$/;
const PHONE_ATTEMPT_PATTERN = /^[\d\s-]+$/;

const values = reactive<LoginFormValues>({
  identifier: "",
  password: "",
  rememberMe: true,
});

const errors = reactive<LoginFormErrors>({});
const showPassword = ref(false);
const isSubmitting = ref(false);

function validateLoginValues(vals: LoginFormValues): LoginFormErrors {
  const nextErrors: LoginFormErrors = {};
  const trimmedIdentifier = vals.identifier.trim();

  if (!trimmedIdentifier) {
    nextErrors.identifier = "กรุณากรอกชื่อผู้ใช้หรือเบอร์โทรศัพท์";
  } else if (PHONE_ATTEMPT_PATTERN.test(trimmedIdentifier)) {
    const normalizedPhone = trimmedIdentifier.replace(/[\s-]/g, "");
    if (!PHONE_PATTERN.test(normalizedPhone)) {
      nextErrors.identifier = "รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง";
    }
  } else if (!USERNAME_PATTERN.test(trimmedIdentifier)) {
    nextErrors.identifier =
      "ชื่อผู้ใช้ต้องมี 3–32 ตัวอักษร (a-z, 0-9, ., _, -)";
  }

  if (!vals.password) {
    nextErrors.password = "กรุณากรอกรหัสผ่าน";
  }

  return nextErrors;
}

function onIdentifierUpdate(val: string) {
  values.identifier = val;
  if (errors.identifier || errors.form) {
    errors.identifier = undefined;
    errors.form = undefined;
  }
}

function onPasswordUpdate(val: string) {
  values.password = val;
  if (errors.password || errors.form) {
    errors.password = undefined;
    errors.form = undefined;
  }
}

async function handleSubmit() {
  const validationErrors = validateLoginValues(values);
  if (validationErrors.identifier || validationErrors.password) {
    errors.identifier = validationErrors.identifier;
    errors.password = validationErrors.password;
    errors.form = undefined;
    return;
  }

  errors.identifier = undefined;
  errors.password = undefined;
  errors.form = undefined;
  isSubmitting.value = true;

  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        identifier: values.identifier.trim(),
        password: values.password,
        rememberMe: values.rememberMe,
      }),
    });

    const contentType = response.headers.get("content-type") ?? "";
    let data: LoginApiResponse | null = null;

    if (contentType.includes("application/json")) {
      const parsed: unknown = await response.json();
      if (parsed && typeof parsed === "object") {
        data = parsed as LoginApiResponse;
      }
    }

    if (!response.ok) {
      errors.form =
        data?.error ??
        data?.message ??
        "ไม่สามารถเข้าสู่ระบบได้ในขณะนี้ กรุณาตรวจสอบข้อมูลแล้วลองใหม่";
      return;
    }

    notifyAuthChanged();
    emit("success");
    await router.push(data?.redirectTo ?? "/");
  } catch {
    errors.form = "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่อีกครั้ง";
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <div :class="['w-full max-w-[400px]', props.className]">
    <header class="mb-7">
      <h1 class="font-primary text-[26px] leading-tight font-bold tracking-tight text-slate-900 sm:text-[30px]">
        เข้าสู่ระบบ
      </h1>
      <p class="mt-1.5 font-secondary text-sm leading-relaxed text-slate-500">
        ใช้บัญชีที่ลงทะเบียนไว้กับสนามกีฬาชุมชน
      </p>
    </header>

    <div
      v-if="errors.form"
      role="alert"
      class="mb-5 flex items-start gap-2.5 rounded-[12px] border border-destructive/20 bg-red-50/90 px-3.5 py-3 font-secondary text-sm text-destructive"
    >
      <AlertCircle
        class="mt-0.5 size-4 shrink-0 text-destructive"
        aria-hidden="true"
      />
      <span>{{ errors.form }}</span>
    </div>

    <form novalidate class="space-y-5" @submit.prevent="handleSubmit">
      <!-- Username or Phone Field -->
      <div class="space-y-2">
        <Label :html-for="identifierId">ชื่อผู้ใช้หรือเบอร์โทรศัพท์</Label>
        <Input
          :id="identifierId"
          name="identifier"
          type="text"
          inputmode="text"
          autocomplete="username"
          placeholder="username หรือ 081-234-5678"
          :model-value="values.identifier"
          :disabled="isSubmitting"
          :aria-invalid="Boolean(errors.identifier)"
          :aria-describedby="errors.identifier ? identifierErrorId : undefined"
          class-name="h-12 px-4 text-[15px]"
          @update:model-value="onIdentifierUpdate"
        />
        <p
          v-if="errors.identifier"
          :id="identifierErrorId"
          class="font-secondary text-xs text-destructive"
        >
          {{ errors.identifier }}
        </p>
      </div>

      <!-- Password Field -->
      <div class="space-y-2">
        <Label :html-for="passwordId">รหัสผ่าน</Label>
        <div class="relative">
          <Input
            :id="passwordId"
            name="password"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="current-password"
            placeholder="••••••••"
            :model-value="values.password"
            :disabled="isSubmitting"
            :aria-invalid="Boolean(errors.password)"
            :aria-describedby="errors.password ? passwordErrorId : undefined"
            class-name="h-12 pr-12 pl-4 text-[15px]"
            @update:model-value="onPasswordUpdate"
          />
          <button
            type="button"
            :disabled="isSubmitting"
            :aria-label="showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'"
            :aria-pressed="showPassword"
            class="absolute top-1/2 right-1.5 inline-flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[10px] text-slate-500 transition-colors duration-150 hover:bg-brand-blue/8 hover:text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40 disabled:pointer-events-none disabled:opacity-50"
            @click="showPassword = !showPassword"
          >
            <EyeOff v-if="showPassword" class="size-[18px]" aria-hidden="true" />
            <Eye v-else class="size-[18px]" aria-hidden="true" />
          </button>
        </div>
        <p
          v-if="errors.password"
          :id="passwordErrorId"
          class="font-secondary text-xs text-destructive"
        >
          {{ errors.password }}
        </p>
      </div>

      <!-- Remember Me & Forgot Password -->
      <div class="flex flex-wrap items-center justify-between gap-3 pt-0.5">
        <div class="flex items-center gap-2.5">
          <Checkbox
            :id="rememberId"
            name="rememberMe"
            :model-value="values.rememberMe"
            :disabled="isSubmitting"
            @update:model-value="(v) => (values.rememberMe = v)"
          />
          <Label
            :html-for="rememberId"
            class-name="cursor-pointer font-normal text-slate-600"
          >
            จดจำการเข้าสู่ระบบ
          </Label>
        </div>

        <NuxtLink
          to="/forgot-password"
          class="font-secondary text-sm font-semibold text-brand-blue underline-offset-4 transition-colors duration-150 hover:text-button-primary hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40"
        >
          ลืมรหัสผ่าน
        </NuxtLink>
      </div>

      <!-- Primary Submit CTA -->
      <Button
        type="submit"
        variant="primary"
        size="full"
        :disabled="isSubmitting"
        class-name="mt-1 h-12 w-full rounded-[12px] text-[15px] font-semibold text-slate-950 shadow-[0_8px_20px_rgba(253,214,10,0.28)] hover:bg-gold-500 hover:brightness-100"
      >
        <template v-if="isSubmitting">
          <Loader2 class="size-4 animate-spin" aria-hidden="true" />
          <span>กำลังเข้าสู่ระบบ...</span>
        </template>
        <template v-else>เข้าสู่ระบบ</template>
      </Button>
    </form>

    <!-- Sign Up Footer -->
    <p class="mt-7 text-center font-secondary text-sm text-slate-500">
      ยังไม่มีบัญชี
      <NuxtLink
        to="/register"
        class="font-semibold text-brand-blue underline-offset-4 transition-colors duration-150 hover:text-button-primary hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40"
      >
        สมัครใช้งาน
      </NuxtLink>
    </p>
  </div>
</template>
