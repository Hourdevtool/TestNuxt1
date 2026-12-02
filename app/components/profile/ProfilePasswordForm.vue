<script setup lang="ts">
import { computed, ref, useId, watch } from "vue";
import {
  AlertCircle,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Loader2,
  RotateCcw,
} from "lucide-vue-next";
import Button from "~/components/ui/Button.vue";
import Input from "~/components/ui/Input.vue";
import Label from "~/components/ui/Label.vue";

export interface PasswordFormValues {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface PasswordFormErrors {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
  form?: string;
}

const props = withDefaults(
  defineProps<{
    values: PasswordFormValues;
    errors: PasswordFormErrors;
    successMessage: string;
    isSaving: boolean;
    isAccountSuspended?: boolean;
    resetSignal: number;
    errorFocusKey?: number;
  }>(),
  {
    isAccountSuspended: false,
    errorFocusKey: 0,
  }
);

const emit = defineEmits<{
  (e: "field-change", field: keyof PasswordFormValues, value: string): void;
  (e: "reset"): void;
  (e: "submit"): void;
}>();

const currentPasswordId = useId();
const newPasswordId = useId();
const confirmPasswordId = useId();
const rulesListId = useId();

const showCurrent = ref(false);
const showNew = ref(false);
const showConfirm = ref(false);

const currentPasswordRef = ref<InstanceType<typeof Input> | null>(null);
const newPasswordRef = ref<InstanceType<typeof Input> | null>(null);
const confirmPasswordRef = ref<InstanceType<typeof Input> | null>(null);
const formAlertRef = ref<HTMLDivElement | null>(null);

watch(
  () => props.resetSignal,
  () => {
    showCurrent.value = false;
    showNew.value = false;
    showConfirm.value = false;
  }
);

watch(
  () => props.errorFocusKey,
  (key) => {
    if (key === 0) return;
    if (props.errors.currentPassword) {
      currentPasswordRef.value?.focus();
    } else if (props.errors.newPassword) {
      newPasswordRef.value?.focus();
    } else if (props.errors.confirmPassword) {
      confirmPasswordRef.value?.focus();
    } else if (props.errors.form) {
      formAlertRef.value?.focus();
    }
  }
);

const hasInput = computed(
  () =>
    props.values.currentPassword.length > 0 ||
    props.values.newPassword.length > 0 ||
    props.values.confirmPassword.length > 0
);

const hasMinLength = computed(() => props.values.newPassword.length >= 8);
const differsFromCurrent = computed(
  () =>
    props.values.currentPassword.length > 0 &&
    props.values.newPassword.length > 0 &&
    props.values.newPassword !== props.values.currentPassword
);
const matchesConfirm = computed(
  () =>
    props.values.confirmPassword.length > 0 &&
    props.values.confirmPassword === props.values.newPassword
);

const fieldsDisabled = computed(
  () => props.isSaving || props.isAccountSuspended
);

function handleResetClick() {
  emit("reset");
  requestAnimationFrame(() => {
    currentPasswordRef.value?.focus();
  });
}
</script>

<template>
  <section
    aria-labelledby="profile-password-heading"
    class="border-t border-slate-200 pt-8"
  >
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2
          id="profile-password-heading"
          class="scroll-mt-28 font-primary text-xl font-bold tracking-tight text-slate-900"
        >
          เปลี่ยนรหัสผ่าน
        </h2>
        <p class="mt-1 font-secondary text-sm text-slate-600">
          ตั้งรหัสผ่านใหม่ที่ปลอดภัยและจำได้ง่ายสำหรับบัญชีของคุณ
        </p>
      </div>

      <span
        v-if="hasInput"
        role="status"
        class="inline-flex shrink-0 items-center rounded-md border border-gold-300 bg-gold-50 px-2.5 py-1 font-secondary text-xs font-medium text-gold-900"
      >
        มีการกรอกข้อมูลค้างไว้
      </span>
    </div>

    <div
      v-if="props.successMessage"
      role="status"
      class="mt-5 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 font-secondary text-sm text-emerald-900"
    >
      <CheckCircle2
        class="mt-0.5 size-4 shrink-0 text-emerald-600"
        aria-hidden="true"
      />
      <span>{{ props.successMessage }}</span>
    </div>

    <div
      v-if="props.errors.form"
      ref="formAlertRef"
      tabindex="-1"
      role="alert"
      class="mt-5 flex items-start gap-2.5 rounded-lg border border-destructive/20 bg-red-50 px-4 py-3 font-secondary text-sm text-destructive outline-none focus-visible:ring-2 focus-visible:ring-destructive/30"
    >
      <AlertCircle
        class="mt-0.5 size-4 shrink-0 text-destructive"
        aria-hidden="true"
      />
      <span>{{ props.errors.form }}</span>
    </div>

    <form novalidate class="mt-6" @submit.prevent="emit('submit')">
      <div class="space-y-5">
        <!-- Current Password -->
        <div class="space-y-2">
          <Label
            :html-for="currentPasswordId"
            class-name="text-sm font-medium text-slate-900"
          >
            รหัสผ่านปัจจุบัน
          </Label>
          <div class="relative">
            <Input
              :id="currentPasswordId"
              ref="currentPasswordRef"
              name="current_password"
              :type="showCurrent ? 'text' : 'password'"
              autocomplete="current-password"
              placeholder="กรอกรหัสผ่านปัจจุบัน"
              :model-value="props.values.currentPassword"
              :disabled="fieldsDisabled"
              :aria-invalid="Boolean(props.errors.currentPassword)"
              :aria-describedby="
                props.errors.currentPassword
                  ? `${currentPasswordId}-error`
                  : undefined
              "
              class-name="h-11 rounded-md border-slate-300 bg-white pr-12 pl-3.5 text-base"
              @update:model-value="
                (v) => emit('field-change', 'currentPassword', v)
              "
            />
            <button
              type="button"
              :disabled="fieldsDisabled"
              :aria-label="
                showCurrent ? 'ซ่อนรหัสผ่านปัจจุบัน' : 'แสดงรหัสผ่านปัจจุบัน'
              "
              :aria-pressed="showCurrent"
              class="absolute top-1/2 right-0 inline-flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40 disabled:pointer-events-none disabled:opacity-50"
              @click="showCurrent = !showCurrent"
            >
              <EyeOff v-if="showCurrent" class="size-[18px]" aria-hidden="true" />
              <Eye v-else class="size-[18px]" aria-hidden="true" />
            </button>
          </div>
          <p
            v-if="props.errors.currentPassword"
            :id="`${currentPasswordId}-error`"
            class="flex items-center gap-1.5 font-secondary text-sm text-destructive"
          >
            <AlertCircle class="size-3.5 shrink-0" aria-hidden="true" />
            <span>{{ props.errors.currentPassword }}</span>
          </p>
        </div>

        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <!-- New Password -->
          <div class="space-y-2">
            <Label
              :html-for="newPasswordId"
              class-name="text-sm font-medium text-slate-900"
            >
              รหัสผ่านใหม่
            </Label>
            <div class="relative">
              <Input
                :id="newPasswordId"
                ref="newPasswordRef"
                name="new_password"
                :type="showNew ? 'text' : 'password'"
                autocomplete="new-password"
                placeholder="อย่างน้อย 8 ตัวอักษร"
                :model-value="props.values.newPassword"
                :disabled="fieldsDisabled"
                :aria-invalid="Boolean(props.errors.newPassword)"
                :aria-describedby="
                  props.errors.newPassword
                    ? `${rulesListId} ${newPasswordId}-error`
                    : rulesListId
                "
                class-name="h-11 rounded-md border-slate-300 bg-white pr-12 pl-3.5 text-base"
                @update:model-value="
                  (v) => emit('field-change', 'newPassword', v)
                "
              />
              <button
                type="button"
                :disabled="fieldsDisabled"
                :aria-label="
                  showNew ? 'ซ่อนรหัสผ่านใหม่' : 'แสดงรหัสผ่านใหม่'
                "
                :aria-pressed="showNew"
                class="absolute top-1/2 right-0 inline-flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40 disabled:pointer-events-none disabled:opacity-50"
                @click="showNew = !showNew"
              >
                <EyeOff v-if="showNew" class="size-[18px]" aria-hidden="true" />
                <Eye v-else class="size-[18px]" aria-hidden="true" />
              </button>
            </div>
            <p
              v-if="props.errors.newPassword"
              :id="`${newPasswordId}-error`"
              class="flex items-center gap-1.5 font-secondary text-sm text-destructive"
            >
              <AlertCircle class="size-3.5 shrink-0" aria-hidden="true" />
              <span>{{ props.errors.newPassword }}</span>
            </p>
          </div>

          <!-- Confirm Password -->
          <div class="space-y-2">
            <Label
              :html-for="confirmPasswordId"
              class-name="text-sm font-medium text-slate-900"
            >
              ยืนยันรหัสผ่านใหม่
            </Label>
            <div class="relative">
              <Input
                :id="confirmPasswordId"
                ref="confirmPasswordRef"
                name="confirm_password"
                :type="showConfirm ? 'text' : 'password'"
                autocomplete="new-password"
                placeholder="กรอกรหัสผ่านอีกครั้ง"
                :model-value="props.values.confirmPassword"
                :disabled="fieldsDisabled"
                :aria-invalid="Boolean(props.errors.confirmPassword)"
                :aria-describedby="
                  props.errors.confirmPassword
                    ? `${confirmPasswordId}-error`
                    : undefined
                "
                class-name="h-11 rounded-md border-slate-300 bg-white pr-12 pl-3.5 text-base"
                @update:model-value="
                  (v) => emit('field-change', 'confirmPassword', v)
                "
              />
              <button
                type="button"
                :disabled="fieldsDisabled"
                :aria-label="
                  showConfirm ? 'ซ่อนยืนยันรหัสผ่านใหม่' : 'แสดงยืนยันรหัสผ่านใหม่'
                "
                :aria-pressed="showConfirm"
                class="absolute top-1/2 right-0 inline-flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-slate-600 transition-colors duration-150 hover:bg-slate-100 hover:text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40 disabled:pointer-events-none disabled:opacity-50"
                @click="showConfirm = !showConfirm"
              >
                <EyeOff
                  v-if="showConfirm"
                  class="size-[18px]"
                  aria-hidden="true"
                />
                <Eye v-else class="size-[18px]" aria-hidden="true" />
              </button>
            </div>
            <p
              v-if="props.errors.confirmPassword"
              :id="`${confirmPasswordId}-error`"
              class="flex items-center gap-1.5 font-secondary text-sm text-destructive"
            >
              <AlertCircle class="size-3.5 shrink-0" aria-hidden="true" />
              <span>{{ props.errors.confirmPassword }}</span>
            </p>
          </div>
        </div>

        <ul
          :id="rulesListId"
          aria-label="เงื่อนไขรหัสผ่านใหม่"
          class="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-3"
        >
          <li
            :class="[
              'flex items-center gap-2 font-secondary text-sm',
              hasMinLength ? 'text-emerald-800' : 'text-slate-600',
            ]"
          >
            <CheckCircle2
              v-if="hasMinLength"
              class="size-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <Circle v-else class="size-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>
              <span class="sr-only">{{ hasMinLength ? "ผ่านแล้ว: " : "ยังไม่ผ่าน: " }}</span>
              อย่างน้อย 8 ตัวอักษร
            </span>
          </li>
          <li
            :class="[
              'flex items-center gap-2 font-secondary text-sm',
              differsFromCurrent ? 'text-emerald-800' : 'text-slate-600',
            ]"
          >
            <CheckCircle2
              v-if="differsFromCurrent"
              class="size-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <Circle v-else class="size-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>
              <span class="sr-only">{{
                differsFromCurrent ? "ผ่านแล้ว: " : "ยังไม่ผ่าน: "
              }}</span>
              ไม่ซ้ำรหัสผ่านเดิม
            </span>
          </li>
          <li
            :class="[
              'flex items-center gap-2 font-secondary text-sm',
              matchesConfirm ? 'text-emerald-800' : 'text-slate-600',
            ]"
          >
            <CheckCircle2
              v-if="matchesConfirm"
              class="size-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <Circle v-else class="size-4 shrink-0 text-slate-400" aria-hidden="true" />
            <span>
              <span class="sr-only">{{ matchesConfirm ? "ผ่านแล้ว: " : "ยังไม่ผ่าน: " }}</span>
              ยืนยันรหัสผ่านตรงกัน
            </span>
          </li>
        </ul>
      </div>

      <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Button
          type="button"
          variant="outline"
          size="auto"
          :disabled="!hasInput || fieldsDisabled"
          class-name="h-11 w-full rounded-md px-5 sm:w-auto"
          @click="handleResetClick"
        >
          <RotateCcw class="size-4" aria-hidden="true" />
          <span>ล้างข้อมูล</span>
        </Button>

        <Button
          type="submit"
          variant="primary"
          size="auto"
          :disabled="!hasInput || fieldsDisabled"
          class-name="h-11 w-full rounded-md px-6 text-sm font-semibold sm:w-auto"
        >
          <template v-if="props.isSaving">
            <Loader2 class="size-4 animate-spin" aria-hidden="true" />
            <span>กำลังอัปเดตรหัสผ่าน...</span>
          </template>
          <template v-else>อัปเดตรหัสผ่าน</template>
        </Button>
      </div>
    </form>
  </section>
</template>
