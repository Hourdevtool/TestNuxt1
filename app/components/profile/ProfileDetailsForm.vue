<script setup lang="ts">
import { computed, ref, useId, watch } from "vue";
import { AlertCircle, CheckCircle2, Loader2, RotateCcw } from "lucide-vue-next";
import Button from "~/components/ui/Button.vue";
import Input from "~/components/ui/Input.vue";
import Label from "~/components/ui/Label.vue";

export interface ProfileFormValues {
  fullName: string;
  phoneNumber: string;
}

export interface ProfileFormErrors {
  fullName?: string;
  phoneNumber?: string;
  form?: string;
}

const props = withDefaults(
  defineProps<{
    values: ProfileFormValues;
    errors: ProfileFormErrors;
    successMessage: string;
    isDirty: boolean;
    isSaving: boolean;
    isAccountSuspended?: boolean;
    errorFocusKey?: number;
  }>(),
  {
    isAccountSuspended: false,
    errorFocusKey: 0,
  }
);

const emit = defineEmits<{
  (e: "field-change", field: keyof ProfileFormValues, value: string): void;
  (e: "reset"): void;
  (e: "submit"): void;
}>();

const fullNameId = useId();
const phoneId = useId();
const fullNameErrorId = `${fullNameId}-error`;
const phoneErrorId = `${phoneId}-error`;
const phoneHelpId = `${phoneId}-help`;

const fullNameRef = ref<InstanceType<typeof Input> | null>(null);
const phoneRef = ref<InstanceType<typeof Input> | null>(null);
const formAlertRef = ref<HTMLDivElement | null>(null);

watch(
  () => props.errorFocusKey,
  (key) => {
    if (key === 0) return;
    if (props.errors.fullName) {
      fullNameRef.value?.focus();
    } else if (props.errors.phoneNumber) {
      phoneRef.value?.focus();
    } else if (props.errors.form) {
      formAlertRef.value?.focus();
    }
  }
);

function handleResetClick() {
  emit("reset");
  requestAnimationFrame(() => {
    fullNameRef.value?.focus();
  });
}

const fieldsDisabled = computed(
  () => props.isSaving || props.isAccountSuspended
);
</script>

<template>
  <section
    aria-labelledby="profile-details-heading"
    class="border-t border-slate-200 pt-8 lg:border-t-0 lg:pt-0"
  >
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2
          id="profile-details-heading"
          class="scroll-mt-28 font-primary text-xl font-bold tracking-tight text-slate-900"
        >
          ข้อมูลส่วนตัวที่แก้ไขได้
        </h2>
        <p class="mt-1 font-secondary text-sm text-slate-600">
          แก้ไขชื่อที่แสดงและเบอร์โทรศัพท์สำหรับติดต่อเรื่องการจองสนาม
        </p>
      </div>

      <span
        v-if="props.isDirty"
        role="status"
        class="inline-flex shrink-0 items-center rounded-md border border-gold-300 bg-gold-50 px-2.5 py-1 font-secondary text-xs font-medium text-gold-900"
      >
        มีการแก้ไขที่ยังไม่บันทึก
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
      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div class="space-y-2">
          <Label
            :html-for="fullNameId"
            class-name="text-sm font-medium text-slate-900"
          >
            ชื่อ - นามสกุล
          </Label>
          <Input
            :id="fullNameId"
            ref="fullNameRef"
            name="full_name"
            type="text"
            autocomplete="name"
            placeholder="กรอกชื่อ - นามสกุล"
            :model-value="props.values.fullName"
            :disabled="fieldsDisabled"
            :aria-invalid="Boolean(props.errors.fullName)"
            :aria-describedby="props.errors.fullName ? fullNameErrorId : undefined"
            class-name="h-11 rounded-md border-slate-300 bg-white px-3.5 text-base"
            @update:model-value="(v) => emit('field-change', 'fullName', v)"
          />
          <p
            v-if="props.errors.fullName"
            :id="fullNameErrorId"
            class="flex items-center gap-1.5 font-secondary text-sm text-destructive"
          >
            <AlertCircle class="size-3.5 shrink-0" aria-hidden="true" />
            <span>{{ props.errors.fullName }}</span>
          </p>
        </div>

        <div class="space-y-2">
          <Label
            :html-for="phoneId"
            class-name="text-sm font-medium text-slate-900"
          >
            เบอร์โทรศัพท์
          </Label>
          <Input
            :id="phoneId"
            ref="phoneRef"
            name="phone_number"
            type="tel"
            inputmode="tel"
            autocomplete="tel"
            placeholder="0812345678"
            :model-value="props.values.phoneNumber"
            :disabled="fieldsDisabled"
            :aria-invalid="Boolean(props.errors.phoneNumber)"
            :aria-describedby="
              props.errors.phoneNumber
                ? `${phoneHelpId} ${phoneErrorId}`
                : phoneHelpId
            "
            class-name="h-11 rounded-md border-slate-300 bg-white px-3.5 text-base tabular-nums"
            @update:model-value="(v) => emit('field-change', 'phoneNumber', v)"
          />
          <p :id="phoneHelpId" class="font-secondary text-sm text-slate-600">
            กรอกตัวเลข 9–10 หลัก ขึ้นต้นด้วย 0 เช่น 0812345678 (ใช้แจ้งเตือนเรื่องการจองสนาม)
          </p>
          <p
            v-if="props.errors.phoneNumber"
            :id="phoneErrorId"
            class="flex items-center gap-1.5 font-secondary text-sm text-destructive"
          >
            <AlertCircle class="size-3.5 shrink-0" aria-hidden="true" />
            <span>{{ props.errors.phoneNumber }}</span>
          </p>
        </div>
      </div>

      <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Button
          type="button"
          variant="outline"
          size="auto"
          :disabled="!props.isDirty || fieldsDisabled"
          class-name="h-11 w-full rounded-md px-5 sm:w-auto"
          @click="handleResetClick"
        >
          <RotateCcw class="size-4" aria-hidden="true" />
          <span>ยกเลิกการแก้ไข</span>
        </Button>

        <Button
          type="submit"
          variant="primary"
          size="auto"
          :disabled="!props.isDirty || fieldsDisabled"
          class-name="h-11 w-full rounded-md px-6 text-sm font-semibold sm:w-auto"
        >
          <template v-if="props.isSaving">
            <Loader2 class="size-4 animate-spin" aria-hidden="true" />
            <span>กำลังบันทึก...</span>
          </template>
          <template v-else>บันทึกการเปลี่ยนแปลง</template>
        </Button>
      </div>
    </form>
  </section>
</template>
