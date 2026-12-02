<script setup lang="ts">
import { reactive, ref, useId } from "vue";
import { useRouter } from "vue-router";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-vue-next";
import Button from "~/components/ui/Button.vue";
import Checkbox from "~/components/ui/Checkbox.vue";
import Input from "~/components/ui/Input.vue";
import Label from "~/components/ui/Label.vue";
import { notifyAuthChanged } from "~/utils/auth-events";

interface RegisterFormValues {
  fullName: string;
  username: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}

interface RegisterFormErrors {
  fullName?: string;
  username?: string;
  phoneNumber?: string;
  password?: string;
  confirmPassword?: string;
  acceptedTerms?: string;
  form?: string;
}

interface RegisterApiResponse {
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
const fullNameId = useId();
const usernameId = useId();
const phoneNumberId = useId();
const passwordId = useId();
const confirmPasswordId = useId();
const termsId = useId();

const fullNameErrorId = `${fullNameId}-error`;
const usernameErrorId = `${usernameId}-error`;
const phoneNumberErrorId = `${phoneNumberId}-error`;
const passwordErrorId = `${passwordId}-error`;
const confirmPasswordErrorId = `${confirmPasswordId}-error`;
const termsErrorId = `${termsId}-error`;

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]{3,50}$/;
const PHONE_PATTERN = /^0[0-9]{8,9}$/;

function normalizePhoneNumber(value: string): string {
  return value.trim().replace(/[\s-]/g, "");
}

const values = reactive<RegisterFormValues>({
  fullName: "",
  username: "",
  phoneNumber: "",
  password: "",
  confirmPassword: "",
  acceptedTerms: false,
});

const errors = reactive<RegisterFormErrors>({});
const showPassword = ref(false);
const showConfirmPassword = ref(false);
const isSubmitting = ref(false);

function validateRegisterValues(vals: RegisterFormValues): RegisterFormErrors {
  const nextErrors: RegisterFormErrors = {};
  const trimmedFullName = vals.fullName.trim();
  const trimmedUsername = vals.username.trim();
  const normalizedPhone = normalizePhoneNumber(vals.phoneNumber);

  if (!trimmedFullName) {
    nextErrors.fullName = "กรุณากรอกชื่อ - นามสกุล";
  } else if (trimmedFullName.length < 2) {
    nextErrors.fullName = "ชื่อ - นามสกุลต้องมีอย่างน้อย 2 ตัวอักษร";
  } else if (trimmedFullName.length > 150) {
    nextErrors.fullName = "ชื่อ - นามสกุลต้องไม่เกิน 150 ตัวอักษร";
  }

  if (!trimmedUsername) {
    nextErrors.username = "กรุณากรอกชื่อผู้ใช้";
  } else if (!USERNAME_PATTERN.test(trimmedUsername)) {
    nextErrors.username = "ใช้ได้ 3–50 ตัวอักษร (a-z, 0-9, ., _, -)";
  }

  if (!normalizedPhone) {
    nextErrors.phoneNumber = "กรุณากรอกเบอร์โทรศัพท์";
  } else if (!PHONE_PATTERN.test(normalizedPhone)) {
    nextErrors.phoneNumber = "รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง";
  }

  if (!vals.password) {
    nextErrors.password = "กรุณากรอกรหัสผ่าน";
  } else if (vals.password.length < 8) {
    nextErrors.password = "รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร";
  } else if (vals.password.length > 72) {
    nextErrors.password = "รหัสผ่านต้องไม่เกิน 72 ตัวอักษร";
  }

  if (!vals.confirmPassword) {
    nextErrors.confirmPassword = "กรุณายืนยันรหัสผ่าน";
  } else if (vals.confirmPassword !== vals.password) {
    nextErrors.confirmPassword = "รหัสผ่านไม่ตรงกัน";
  }

  if (!vals.acceptedTerms) {
    nextErrors.acceptedTerms =
      "กรุณายอมรับเงื่อนไขการใช้งานและการเก็บข้อมูลส่วนบุคคล";
  }

  return nextErrors;
}

function clearErrors() {
  errors.fullName = undefined;
  errors.username = undefined;
  errors.phoneNumber = undefined;
  errors.password = undefined;
  errors.confirmPassword = undefined;
  errors.acceptedTerms = undefined;
  errors.form = undefined;
}

function updateField<
  K extends Exclude<keyof RegisterFormValues, "acceptedTerms">
>(field: K, value: string) {
  values[field] = value;
  if (errors[field] || errors.form) {
    errors[field] = undefined;
    errors.form = undefined;
  }
}

function updateTerms(checked: boolean) {
  values.acceptedTerms = checked;
  if (errors.acceptedTerms || errors.form) {
    errors.acceptedTerms = undefined;
    errors.form = undefined;
  }
}

async function handleSubmit() {
  const validationErrors = validateRegisterValues(values);
  if (Object.keys(validationErrors).length > 0) {
    clearErrors();
    Object.assign(errors, validationErrors);
    return;
  }

  clearErrors();
  isSubmitting.value = true;

  try {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        full_name: values.fullName.trim(),
        username: values.username.trim(),
        phone_number: normalizePhoneNumber(values.phoneNumber),
        password: values.password,
      }),
    });

    const contentType = response.headers.get("content-type") ?? "";
    let data: RegisterApiResponse | null = null;

    if (contentType.includes("application/json")) {
      const parsed: unknown = await response.json();
      if (parsed && typeof parsed === "object") {
        data = parsed as RegisterApiResponse;
      }
    }

    if (!response.ok) {
      errors.form =
        data?.error ??
        data?.message ??
        "ไม่สามารถสมัครใช้งานได้ในขณะนี้ กรุณาตรวจสอบข้อมูลแล้วลองใหม่";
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
  <div :class="['w-full max-w-[480px]', props.className]">
    <header class="mb-7">
      <h1 class="font-primary text-[26px] leading-tight font-bold tracking-tight text-slate-900 sm:text-[30px]">
        สมัครใช้งาน
      </h1>
      <p class="mt-1.5 font-secondary text-sm leading-relaxed text-slate-500">
        กรอกข้อมูลให้ครบเพื่อเริ่มจองสนาม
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
      <!-- Full Name -->
      <div class="space-y-2">
        <Label :html-for="fullNameId">ชื่อ - นามสกุล</Label>
        <Input
          :id="fullNameId"
          name="full_name"
          type="text"
          autocomplete="name"
          placeholder="กรอกชื่อ - นามสกุล"
          :model-value="values.fullName"
          :disabled="isSubmitting"
          :aria-invalid="Boolean(errors.fullName)"
          :aria-describedby="errors.fullName ? fullNameErrorId : undefined"
          class-name="h-12 px-4 text-[15px]"
          @update:model-value="(v) => updateField('fullName', v)"
        />
        <p
          v-if="errors.fullName"
          :id="fullNameErrorId"
          class="font-secondary text-xs text-destructive"
        >
          {{ errors.fullName }}
        </p>
      </div>

      <!-- Username + Phone Number -->
      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
        <div class="space-y-2">
          <Label :html-for="usernameId">ชื่อผู้ใช้</Label>
          <Input
            :id="usernameId"
            name="username"
            type="text"
            inputmode="text"
            autocomplete="username"
            placeholder="somchai.k"
            :model-value="values.username"
            :disabled="isSubmitting"
            :aria-invalid="Boolean(errors.username)"
            :aria-describedby="errors.username ? usernameErrorId : undefined"
            class-name="h-12 px-4 text-[15px]"
            @update:model-value="(v) => updateField('username', v)"
          />
          <p
            v-if="errors.username"
            :id="usernameErrorId"
            class="font-secondary text-xs text-destructive"
          >
            {{ errors.username }}
          </p>
        </div>

        <div class="space-y-2">
          <Label :html-for="phoneNumberId">เบอร์โทรศัพท์</Label>
          <Input
            :id="phoneNumberId"
            name="phone_number"
            type="tel"
            inputmode="tel"
            autocomplete="tel"
            placeholder="08x-xxx-xxxx"
            :model-value="values.phoneNumber"
            :disabled="isSubmitting"
            :aria-invalid="Boolean(errors.phoneNumber)"
            :aria-describedby="errors.phoneNumber ? phoneNumberErrorId : undefined"
            class-name="h-12 px-4 text-[15px]"
            @update:model-value="(v) => updateField('phoneNumber', v)"
          />
          <p
            v-if="errors.phoneNumber"
            :id="phoneNumberErrorId"
            class="font-secondary text-xs text-destructive"
          >
            {{ errors.phoneNumber }}
          </p>
        </div>
      </div>

      <!-- Password + Confirm Password -->
      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-4">
        <div class="space-y-2">
          <Label :html-for="passwordId">รหัสผ่าน</Label>
          <div class="relative">
            <Input
              :id="passwordId"
              name="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="อย่างน้อย 8 ตัวอักษร"
              :model-value="values.password"
              :disabled="isSubmitting"
              :aria-invalid="Boolean(errors.password)"
              :aria-describedby="errors.password ? passwordErrorId : undefined"
              class-name="h-12 pr-12 pl-4 text-[15px]"
              @update:model-value="(v) => updateField('password', v)"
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

        <div class="space-y-2">
          <Label :html-for="confirmPasswordId">ยืนยันรหัสผ่าน</Label>
          <div class="relative">
            <Input
              :id="confirmPasswordId"
              name="confirm_password"
              :type="showConfirmPassword ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="กรอกรหัสผ่านอีกครั้ง"
              :model-value="values.confirmPassword"
              :disabled="isSubmitting"
              :aria-invalid="Boolean(errors.confirmPassword)"
              :aria-describedby="
                errors.confirmPassword ? confirmPasswordErrorId : undefined
              "
              class-name="h-12 pr-12 pl-4 text-[15px]"
              @update:model-value="(v) => updateField('confirmPassword', v)"
            />
            <button
              type="button"
              :disabled="isSubmitting"
              :aria-label="
                showConfirmPassword ? 'ซ่อนรหัสผ่านยืนยัน' : 'แสดงรหัสผ่านยืนยัน'
              "
              :aria-pressed="showConfirmPassword"
              class="absolute top-1/2 right-1.5 inline-flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[10px] text-slate-500 transition-colors duration-150 hover:bg-brand-blue/8 hover:text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40 disabled:pointer-events-none disabled:opacity-50"
              @click="showConfirmPassword = !showConfirmPassword"
            >
              <EyeOff
                v-if="showConfirmPassword"
                class="size-[18px]"
                aria-hidden="true"
              />
              <Eye v-else class="size-[18px]" aria-hidden="true" />
            </button>
          </div>
          <p
            v-if="errors.confirmPassword"
            :id="confirmPasswordErrorId"
            class="font-secondary text-xs text-destructive"
          >
            {{ errors.confirmPassword }}
          </p>
        </div>
      </div>

      <!-- Terms & Privacy Consent -->
      <div class="space-y-1.5 pt-0.5">
        <div class="flex items-start gap-2.5">
          <Checkbox
            :id="termsId"
            name="acceptedTerms"
            :model-value="values.acceptedTerms"
            :disabled="isSubmitting"
            :aria-invalid="Boolean(errors.acceptedTerms)"
            :aria-describedby="errors.acceptedTerms ? termsErrorId : undefined"
            class-name="mt-0.5"
            @update:model-value="updateTerms"
          />
          <Label
            :html-for="termsId"
            class-name="cursor-pointer leading-snug font-normal text-slate-600"
          >
            ฉันยอมรับเงื่อนไขการใช้งานและการเก็บข้อมูลส่วนบุคคล
          </Label>
        </div>
        <p
          v-if="errors.acceptedTerms"
          :id="termsErrorId"
          class="pl-7 font-secondary text-xs text-destructive"
        >
          {{ errors.acceptedTerms }}
        </p>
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
          <span>กำลังสมัครใช้งาน...</span>
        </template>
        <template v-else>สมัครใช้งาน</template>
      </Button>
    </form>

    <!-- Sign In Footer -->
    <p class="mt-7 text-center font-secondary text-sm text-slate-500">
      มีบัญชีแล้ว
      <NuxtLink
        to="/login"
        class="font-semibold text-brand-blue underline-offset-4 transition-colors duration-150 hover:text-button-primary hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40"
      >
        เข้าสู่ระบบ
      </NuxtLink>
    </p>
  </div>
</template>
