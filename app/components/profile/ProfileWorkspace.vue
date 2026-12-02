<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import {
  AlertCircle,
  Loader2,
  LogOut,
  RefreshCw,
  TriangleAlert,
} from "lucide-vue-next";
import Button from "~/components/ui/Button.vue";
import ProfilePageHeader from "~/components/profile/ProfilePageHeader.vue";
import ProfileIdentityHeader from "~/components/profile/ProfileIdentityHeader.vue";
import ProfileDetailsForm, {
  type ProfileFormErrors,
  type ProfileFormValues,
} from "~/components/profile/ProfileDetailsForm.vue";
import ProfilePasswordForm, {
  type PasswordFormErrors,
  type PasswordFormValues,
} from "~/components/profile/ProfilePasswordForm.vue";
import { notifyAuthChanged } from "~/utils/auth-events";
import type { UserProfileDTO } from "~/types/auth";

type LoadState = "loading" | "ready" | "error" | "unauthenticated";

interface MeSuccessResponse {
  ok: true;
  data: {
    user: UserProfileDTO;
  };
}

interface ApiErrorResponse {
  ok: false;
  message?: string;
}

const PHONE_REGEX = /^0[0-9]{8,9}$/;

function normalizePhone(value: string): string {
  return value.trim().replace(/[\s-]/g, "");
}

function isMeSuccessResponse(raw: unknown): raw is MeSuccessResponse {
  if (typeof raw !== "object" || raw === null) return false;
  const record = raw as Record<string, unknown>;
  if (
    record.ok !== true ||
    typeof record.data !== "object" ||
    record.data === null
  ) {
    return false;
  }
  const data = record.data as Record<string, unknown>;
  if (typeof data.user !== "object" || data.user === null) return false;
  const user = data.user as Record<string, unknown>;
  return (
    typeof user.user_id === "string" &&
    typeof user.username === "string" &&
    typeof user.full_name === "string" &&
    typeof user.phone_number === "string" &&
    typeof user.role === "string"
  );
}

function extractErrorMessage(raw: unknown, fallback: string): string {
  if (typeof raw === "object" && raw !== null) {
    const record = raw as ApiErrorResponse;
    if (
      typeof record.message === "string" &&
      record.message.trim().length > 0
    ) {
      return record.message;
    }
  }
  return fallback;
}

function validateProfileValues(values: ProfileFormValues): ProfileFormErrors {
  const errors: ProfileFormErrors = {};
  const trimmedName = values.fullName.trim();
  const normalizedPhone = normalizePhone(values.phoneNumber);

  if (!trimmedName) {
    errors.fullName = "กรุณากรอกชื่อ - นามสกุล";
  } else if (trimmedName.length < 2) {
    errors.fullName = "ชื่อ - นามสกุลต้องมีอย่างน้อย 2 ตัวอักษร";
  } else if (trimmedName.length > 150) {
    errors.fullName = "ชื่อ - นามสกุลต้องไม่เกิน 150 ตัวอักษร";
  }

  if (!normalizedPhone) {
    errors.phoneNumber = "กรุณากรอกเบอร์โทรศัพท์";
  } else if (!PHONE_REGEX.test(normalizedPhone)) {
    errors.phoneNumber = "รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง (เช่น 0812345678)";
  }

  return errors;
}

function validatePasswordValues(
  values: PasswordFormValues
): PasswordFormErrors {
  const errors: PasswordFormErrors = {};

  if (!values.currentPassword) {
    errors.currentPassword = "กรุณากรอกรหัสผ่านปัจจุบัน";
  }

  if (!values.newPassword) {
    errors.newPassword = "กรุณากรอกรหัสผ่านใหม่";
  } else if (values.newPassword.length < 8) {
    errors.newPassword = "รหัสผ่านใหม่ต้องยาวอย่างน้อย 8 ตัวอักษร";
  } else if (values.newPassword.length > 72) {
    errors.newPassword = "รหัสผ่านใหม่ยาวเกินกำหนด กรุณาตั้งให้สั้นลง";
  } else if (values.newPassword === values.currentPassword) {
    errors.newPassword = "รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านปัจจุบัน";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "กรุณายืนยันรหัสผ่านใหม่";
  } else if (values.confirmPassword !== values.newPassword) {
    errors.confirmPassword = "รหัสผ่านใหม่ไม่ตรงกัน";
  }

  return errors;
}

const router = useRouter();

const loadState = ref<LoadState>("loading");
const loadError = ref("");
const user = ref<UserProfileDTO | null>(null);
const confirmingLogout = ref(false);
const isLoggingOut = ref(false);

const cancelLogoutRef = ref<InstanceType<typeof Button> | null>(null);
const logoutTriggerRef = ref<InstanceType<typeof Button> | null>(null);
const hasOpenedLogoutConfirm = ref(false);

const profileValues = reactive<ProfileFormValues>({
  fullName: "",
  phoneNumber: "",
});
const profileErrors = reactive<ProfileFormErrors>({});
const profileSuccess = ref("");
const isSavingProfile = ref(false);
const profileErrorFocusKey = ref(0);

const passwordValues = reactive<PasswordFormValues>({
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
});
const passwordErrors = reactive<PasswordFormErrors>({});
const passwordSuccess = ref("");
const isSavingPassword = ref(false);
const passwordResetCount = ref(0);
const passwordErrorFocusKey = ref(0);

let abortController: AbortController | null = null;

async function syncProfile() {
  abortController?.abort();
  abortController = new AbortController();

  try {
    const response = await fetch("/api/me", {
      method: "GET",
      cache: "no-store",
      signal: abortController.signal,
    });

    if (response.status === 401) {
      notifyAuthChanged();
      loadState.value = "unauthenticated";
      await router.replace("/login");
      return;
    }

    const parsed: unknown = await response.json();

    if (response.status === 403) {
      notifyAuthChanged();
    }

    if (!response.ok || !isMeSuccessResponse(parsed)) {
      loadError.value = extractErrorMessage(
        parsed,
        "ไม่สามารถโหลดข้อมูลโปรไฟล์ได้ในขณะนี้"
      );
      loadState.value = "error";
      return;
    }

    const nextUser = parsed.data.user;
    user.value = nextUser;
    profileValues.fullName = nextUser.full_name;
    profileValues.phoneNumber = nextUser.phone_number;
    loadState.value = "ready";
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return;
    }
    loadError.value = "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่อีกครั้ง";
    loadState.value = "error";
  }
}

function handleRetryLoad() {
  loadState.value = "loading";
  loadError.value = "";
  void syncProfile();
}

watch(confirmingLogout, (open) => {
  if (open) {
    hasOpenedLogoutConfirm.value = true;
    requestAnimationFrame(() => {
      cancelLogoutRef.value?.focus();
    });
  } else if (hasOpenedLogoutConfirm.value) {
    hasOpenedLogoutConfirm.value = false;
    requestAnimationFrame(() => {
      logoutTriggerRef.value?.focus();
    });
  }
});

function handleWindowKeyDown(event: KeyboardEvent) {
  if (confirmingLogout.value && event.key === "Escape" && !isLoggingOut.value) {
    confirmingLogout.value = false;
  }
}

const isProfileDirty = computed(
  () =>
    user.value !== null &&
    (profileValues.fullName.trim() !== user.value.full_name ||
      normalizePhone(profileValues.phoneNumber) !== user.value.phone_number)
);

const hasPasswordInput = computed(
  () =>
    passwordValues.currentPassword.length > 0 ||
    passwordValues.newPassword.length > 0 ||
    passwordValues.confirmPassword.length > 0
);

const hasUnsavedChanges = computed(
  () => isProfileDirty.value || hasPasswordInput.value
);

function handleBeforeUnload(event: BeforeUnloadEvent) {
  if (hasUnsavedChanges.value) {
    event.preventDefault();
  }
}

onMounted(() => {
  void syncProfile();
  window.addEventListener("keydown", handleWindowKeyDown);
  window.addEventListener("beforeunload", handleBeforeUnload);
});

onUnmounted(() => {
  abortController?.abort();
  window.removeEventListener("keydown", handleWindowKeyDown);
  window.removeEventListener("beforeunload", handleBeforeUnload);
});

function handleProfileFieldChange(
  field: keyof ProfileFormValues,
  nextValue: string
) {
  profileValues[field] = nextValue;
  if (profileErrors[field] || profileErrors.form) {
    profileErrors[field] = undefined;
    profileErrors.form = undefined;
  }
  if (profileSuccess.value) {
    profileSuccess.value = "";
  }
}

function handleResetProfile() {
  if (!user.value) return;
  profileValues.fullName = user.value.full_name;
  profileValues.phoneNumber = user.value.phone_number;
  profileErrors.fullName = undefined;
  profileErrors.phoneNumber = undefined;
  profileErrors.form = undefined;
  profileSuccess.value = "";
}

async function handleProfileSubmit() {
  if (!user.value || !user.value.status) return;

  const validationErrors = validateProfileValues(profileValues);
  if (Object.keys(validationErrors).length > 0) {
    profileErrors.fullName = validationErrors.fullName;
    profileErrors.phoneNumber = validationErrors.phoneNumber;
    profileErrors.form = undefined;
    profileSuccess.value = "";
    profileErrorFocusKey.value += 1;
    return;
  }

  profileErrors.fullName = undefined;
  profileErrors.phoneNumber = undefined;
  profileErrors.form = undefined;
  profileSuccess.value = "";
  isSavingProfile.value = true;

  try {
    const response = await fetch("/api/me", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        full_name: profileValues.fullName.trim(),
        phone_number: normalizePhone(profileValues.phoneNumber),
      }),
    });

    if (response.status === 401) {
      notifyAuthChanged();
      await router.replace("/login");
      return;
    }

    if (response.status === 403) {
      notifyAuthChanged();
    }

    const parsed: unknown = await response.json();
    if (!response.ok || !isMeSuccessResponse(parsed)) {
      profileErrors.form = extractErrorMessage(
        parsed,
        "ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่"
      );
      profileErrorFocusKey.value += 1;
      return;
    }

    const updatedUser = parsed.data.user;
    user.value = updatedUser;
    profileValues.fullName = updatedUser.full_name;
    profileValues.phoneNumber = updatedUser.phone_number;
    profileSuccess.value = "บันทึกข้อมูลส่วนตัวเรียบร้อยแล้ว";
    notifyAuthChanged();
  } catch {
    profileErrors.form = "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่อีกครั้ง";
    profileErrorFocusKey.value += 1;
  } finally {
    isSavingProfile.value = false;
  }
}

function handlePasswordFieldChange(
  field: keyof PasswordFormValues,
  nextValue: string
) {
  passwordValues[field] = nextValue;
  if (passwordErrors[field] || passwordErrors.form) {
    passwordErrors[field] = undefined;
    passwordErrors.form = undefined;
  }
  if (passwordSuccess.value) {
    passwordSuccess.value = "";
  }
}

function handleResetPassword() {
  passwordValues.currentPassword = "";
  passwordValues.newPassword = "";
  passwordValues.confirmPassword = "";
  passwordErrors.currentPassword = undefined;
  passwordErrors.newPassword = undefined;
  passwordErrors.confirmPassword = undefined;
  passwordErrors.form = undefined;
  passwordSuccess.value = "";
  passwordResetCount.value += 1;
}

async function handlePasswordSubmit() {
  if (!user.value || !user.value.status) return;

  const validationErrors = validatePasswordValues(passwordValues);
  if (Object.keys(validationErrors).length > 0) {
    passwordErrors.currentPassword = validationErrors.currentPassword;
    passwordErrors.newPassword = validationErrors.newPassword;
    passwordErrors.confirmPassword = validationErrors.confirmPassword;
    passwordErrors.form = undefined;
    passwordSuccess.value = "";
    passwordErrorFocusKey.value += 1;
    return;
  }

  passwordErrors.currentPassword = undefined;
  passwordErrors.newPassword = undefined;
  passwordErrors.confirmPassword = undefined;
  passwordErrors.form = undefined;
  passwordSuccess.value = "";
  isSavingPassword.value = true;

  try {
    const response = await fetch("/api/me/password", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        current_password: passwordValues.currentPassword,
        new_password: passwordValues.newPassword,
      }),
    });

    if (response.status === 401) {
      notifyAuthChanged();
      await router.replace("/login");
      return;
    }

    if (response.status === 403) {
      notifyAuthChanged();
    }

    const parsed: unknown = await response.json();
    if (!response.ok) {
      passwordErrors.form = extractErrorMessage(
        parsed,
        "ไม่สามารถเปลี่ยนรหัสผ่านได้ กรุณาลองใหม่"
      );
      passwordErrorFocusKey.value += 1;
      return;
    }

    passwordValues.currentPassword = "";
    passwordValues.newPassword = "";
    passwordValues.confirmPassword = "";
    passwordResetCount.value += 1;
    passwordSuccess.value = "เปลี่ยนรหัสผ่านเรียบร้อยแล้ว";
  } catch {
    passwordErrors.form = "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่อีกครั้ง";
    passwordErrorFocusKey.value += 1;
  } finally {
    isSavingPassword.value = false;
  }
}

async function handleLogout() {
  if (isLoggingOut.value) return;
  isLoggingOut.value = true;

  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } finally {
    notifyAuthChanged();
    await router.push("/");
  }
}

const isAccountSuspended = computed(() => (user.value ? !user.value.status : false));
</script>

<template>
  <!-- Loading Skeleton -->
  <div
    v-if="loadState === 'loading'"
    role="status"
    class="space-y-8"
    aria-busy="true"
    aria-label="กำลังโหลดข้อมูลโปรไฟล์"
  >
    <div class="space-y-3 border-b border-slate-200 pb-6">
      <div class="h-4 w-24 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
      <div class="h-8 w-44 animate-pulse rounded-lg bg-slate-200 motion-reduce:animate-none" />
    </div>

    <div class="grid grid-cols-1 gap-8 lg:grid-cols-[340px_1fr] lg:items-start lg:gap-12">
      <div class="space-y-4">
        <div class="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div class="h-[104px] w-full animate-pulse bg-navy-surface/90 motion-reduce:animate-none" />
          <div class="space-y-3 border-t border-slate-200 bg-slate-50 p-5">
            <div class="h-10 animate-pulse rounded-md bg-slate-200/70 motion-reduce:animate-none" />
            <div class="h-10 animate-pulse rounded-md bg-slate-200/70 motion-reduce:animate-none" />
          </div>
        </div>
        <div class="flex gap-2 lg:hidden">
          <div class="h-10 w-24 animate-pulse rounded-md bg-slate-200 motion-reduce:animate-none" />
          <div class="h-10 w-28 animate-pulse rounded-md bg-slate-200 motion-reduce:animate-none" />
          <div class="h-10 w-24 animate-pulse rounded-md bg-slate-200 motion-reduce:animate-none" />
        </div>
      </div>

      <div class="space-y-8">
        <div class="space-y-5">
          <div class="h-6 w-48 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
          <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div class="h-11 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
            <div class="h-11 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
          </div>
        </div>

        <div class="space-y-5 border-t border-slate-200 pt-8">
          <div class="h-6 w-40 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
          <div class="h-11 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
          <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div class="h-11 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
            <div class="h-11 animate-pulse rounded-md bg-slate-100 motion-reduce:animate-none" />
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Unauthenticated Redirecting -->
  <div
    v-else-if="loadState === 'unauthenticated'"
    role="status"
    class="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-16 text-center"
  >
    <Loader2
      class="size-7 animate-spin text-brand-blue"
      aria-hidden="true"
    />
    <p class="mt-4 font-primary text-base font-semibold text-slate-900">
      กำลังพาไปยังหน้าเข้าสู่ระบบ...
    </p>
  </div>

  <!-- Error State -->
  <div
    v-else-if="loadState === 'error' || !user"
    class="space-y-4 rounded-lg border border-slate-200 bg-white p-6 sm:p-8"
  >
    <div class="flex items-start gap-3">
      <AlertCircle
        class="mt-0.5 size-5 shrink-0 text-destructive"
        aria-hidden="true"
      />
      <div>
        <h1 class="font-primary text-lg font-bold text-slate-900">
          โหลดข้อมูลโปรไฟล์ไม่สำเร็จ
        </h1>
        <p class="mt-1 font-secondary text-sm text-slate-600">
          {{ loadError }}
        </p>
      </div>
    </div>
    <Button
      type="button"
      variant="secondary"
      size="auto"
      class-name="h-11 rounded-md px-5"
      @click="handleRetryLoad"
    >
      <RefreshCw class="size-4" aria-hidden="true" />
      <span>ลองโหลดใหม่อีกครั้ง</span>
    </Button>
  </div>

  <!-- Ready Workspace -->
  <div v-else class="space-y-8">
    <ProfilePageHeader :is-dirty="hasUnsavedChanges" />

    <div class="grid grid-cols-1 gap-8 lg:grid-cols-[340px_1fr] lg:items-start lg:gap-12">
      <ProfileIdentityHeader :user="user" />

      <div class="space-y-8">
        <div
          v-if="isAccountSuspended"
          role="alert"
          class="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50/80 p-4 font-secondary text-sm text-red-900"
        >
          <TriangleAlert
            class="mt-0.5 size-4 shrink-0 text-destructive"
            aria-hidden="true"
          />
          <div>
            <p class="font-semibold">
              บัญชีนี้ถูกระงับการใช้งานชั่วคราว
            </p>
            <p class="mt-0.5 text-red-800">
              ระบบปิดการแก้ไขข้อมูลส่วนตัวและรหัสผ่านชั่วคราว กรุณาติดต่อเจ้าหน้าที่ดูแลสนามหรือผู้ดูแลระบบเพื่อขอเปิดใช้งานบัญชี
            </p>
          </div>
        </div>

        <ProfileDetailsForm
          :values="profileValues"
          :errors="profileErrors"
          :success-message="profileSuccess"
          :is-dirty="isProfileDirty"
          :is-saving="isSavingProfile"
          :is-account-suspended="isAccountSuspended"
          :error-focus-key="profileErrorFocusKey"
          @field-change="handleProfileFieldChange"
          @reset="handleResetProfile"
          @submit="handleProfileSubmit"
        />

        <ProfilePasswordForm
          :values="passwordValues"
          :errors="passwordErrors"
          :success-message="passwordSuccess"
          :is-saving="isSavingPassword"
          :is-account-suspended="isAccountSuspended"
          :reset-signal="passwordResetCount"
          :error-focus-key="passwordErrorFocusKey"
          @field-change="handlePasswordFieldChange"
          @reset="handleResetPassword"
          @submit="handlePasswordSubmit"
        />

        <!-- Account Session & Inline Sign-Out Confirmation -->
        <section
          aria-labelledby="profile-session-heading"
          class="border-t border-slate-200 pt-8"
        >
          <div
            v-if="confirmingLogout"
            role="alert"
            class="flex flex-col gap-4 rounded-lg border border-red-200 bg-red-50/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
          >
            <div>
              <h2
                id="profile-session-heading"
                class="scroll-mt-28 font-primary text-xl font-bold tracking-tight text-slate-900"
              >
                ต้องการออกจากระบบบนอุปกรณ์นี้ใช่หรือไม่?
              </h2>
              <p class="mt-1 font-secondary text-sm text-slate-600">
                {{
                  hasUnsavedChanges
                    ? "คุณมีข้อมูลที่ยังไม่ได้บันทึก และการออกจากระบบจะทำให้ข้อมูลที่กรอกค้างไว้หายไป"
                    : "หากออกจากระบบแล้ว จะต้องเข้าสู่ระบบใหม่อีกครั้งเมื่อใช้งานครั้งถัดไป"
                }}
              </p>
            </div>

            <div class="flex flex-col-reverse gap-2.5 sm:flex-row sm:shrink-0 sm:items-center">
              <Button
                ref="cancelLogoutRef"
                type="button"
                variant="outline"
                size="auto"
                :disabled="isLoggingOut"
                class-name="h-11 w-full rounded-md px-4 sm:w-auto"
                @click="confirmingLogout = false"
              >
                ยกเลิก
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="auto"
                :disabled="isLoggingOut"
                class-name="h-11 w-full rounded-md px-5 sm:w-auto"
                @click="handleLogout"
              >
                <template v-if="isLoggingOut">
                  <Loader2 class="size-4 animate-spin" aria-hidden="true" />
                  <span>กำลังออกจากระบบ...</span>
                </template>
                <template v-else>
                  <LogOut class="size-4" aria-hidden="true" />
                  <span>ยืนยันออกจากระบบ</span>
                </template>
              </Button>
            </div>
          </div>

          <div
            v-else
            class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h2
                id="profile-session-heading"
                class="scroll-mt-28 font-primary text-xl font-bold tracking-tight text-slate-900"
              >
                ออกจากระบบบนอุปกรณ์นี้
              </h2>
              <p class="mt-1 font-secondary text-sm text-slate-600">
                ออกจากระบบบนอุปกรณ์นี้ทันที หากใช้งานบนเครื่องสาธารณะหรือเครื่องร่วมกับผู้อื่น ควรออกจากระบบทุกครั้ง
              </p>
            </div>

            <Button
              ref="logoutTriggerRef"
              type="button"
              variant="destructive"
              size="auto"
              :disabled="isLoggingOut"
              class-name="h-11 w-full shrink-0 rounded-md px-5 sm:w-auto"
              @click="confirmingLogout = true"
            >
              <LogOut class="size-4" aria-hidden="true" />
              <span>ออกจากระบบ</span>
            </Button>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
