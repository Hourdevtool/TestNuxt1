<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import { AlertCircle, ArrowLeft } from "lucide-vue-next";
import Button from "~/components/ui/Button.vue";

const props = withDefaults(
  defineProps<{
    isDirty?: boolean;
  }>(),
  {
    isDirty: false,
  }
);

const router = useRouter();
const confirmLeave = ref(false);
const backLinkRef = ref<HTMLAnchorElement | null>(null);
const stayButtonRef = ref<InstanceType<typeof Button> | null>(null);
const hasOpenedLeaveConfirm = ref(false);

watch(
  () => props.isDirty,
  (dirty) => {
    if (!dirty && confirmLeave.value) {
      confirmLeave.value = false;
    }
  }
);

watch(confirmLeave, (open) => {
  if (open) {
    hasOpenedLeaveConfirm.value = true;
    requestAnimationFrame(() => {
      stayButtonRef.value?.focus();
    });
  } else if (hasOpenedLeaveConfirm.value) {
    hasOpenedLeaveConfirm.value = false;
    requestAnimationFrame(() => {
      backLinkRef.value?.focus();
    });
  }
});

function handleKeyDown(event: KeyboardEvent) {
  if (confirmLeave.value && event.key === "Escape") {
    confirmLeave.value = false;
  }
}

onMounted(() => {
  window.addEventListener("keydown", handleKeyDown);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleKeyDown);
});

function handleBackClick(event: MouseEvent) {
  if (!props.isDirty) return;
  event.preventDefault();
  confirmLeave.value = true;
}
</script>

<template>
  <header class="space-y-3 border-b border-slate-200 pb-6">
    <NuxtLink
      ref="backLinkRef"
      to="/"
      class="inline-flex min-h-11 items-center gap-1.5 rounded-md py-1 font-secondary text-sm font-medium text-slate-600 transition-colors duration-150 hover:text-brand-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40"
      @click="handleBackClick"
    >
      <ArrowLeft class="size-4" aria-hidden="true" />
      <span>กลับหน้าหลัก</span>
    </NuxtLink>

    <div
      v-if="confirmLeave"
      role="alert"
      class="flex flex-col gap-3 rounded-lg border border-gold-300 bg-gold-50 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="flex items-start gap-2.5">
        <AlertCircle
          class="mt-0.5 size-4 shrink-0 text-gold-700"
          aria-hidden="true"
        />
        <p class="font-secondary text-sm text-gold-900">
          คุณมีการแก้ไขข้อมูลหรือกรอกรหัสผ่านค้างไว้ ต้องการออกจากหน้านี้โดยไม่บันทึกใช่หรือไม่?
        </p>
      </div>
      <div class="flex shrink-0 flex-col-reverse gap-2 sm:flex-row sm:items-center">
        <Button
          ref="stayButtonRef"
          type="button"
          variant="outline"
          size="auto"
          class-name="h-11 w-full rounded-md px-4 text-sm sm:w-auto"
          @click="confirmLeave = false"
        >
          อยู่หน้านี้ต่อ
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="auto"
          class-name="h-11 w-full rounded-md px-4 text-sm sm:w-auto"
          @click="router.push('/')"
        >
          ออกจากหน้านี้
        </Button>
      </div>
    </div>

    <div class="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
      <h1 class="font-primary text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        จัดการโปรไฟล์
      </h1>
      <p class="font-secondary text-sm text-slate-600">
        ตรวจสอบข้อมูลบัญชี แก้ไขชื่อและเบอร์โทรศัพท์ รวมถึงเปลี่ยนรหัสผ่านของคุณ
      </p>
    </div>
  </header>
</template>
