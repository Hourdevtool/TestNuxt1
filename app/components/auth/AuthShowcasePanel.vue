<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    titleLines?: readonly [string, string];
    subtitle?: string;
    className?: string;
  }>(),
  {
    titleLines: () => ["ดูตารางสนามว่าง", "จองได้ในไม่กี่ขั้นตอน"] as const,
    subtitle: "สำหรับผู้ใช้งาน โค้ช เจ้าหน้าที่ และคณะกรรมการ",
    className: "",
  }
);
</script>

<template>
  <aside
    aria-label="ข้อมูลระบบ SFM"
    :class="[
      'relative flex flex-col justify-between overflow-hidden bg-brand-blue text-brand-text selection:bg-brand-yellow selection:text-slate-900',
      'w-full pt-24 sm:pt-28 lg:min-h-dvh lg:w-[44%] lg:pt-10 xl:w-[42%]',
      props.className,
    ]"
  >
    <!-- Top Brand Logo + Editorial Copy -->
    <div class="relative z-10 flex flex-col px-6 sm:px-10 lg:px-12 xl:px-14">
      <NuxtLink
        to="/"
        aria-label="กลับหน้าหลัก SFM"
        class="inline-flex size-10 items-center justify-center rounded-[12px] bg-white p-2 shadow-[0_8px_20px_rgba(15,23,42,0.18)] transition-transform duration-200 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand-yellow/80 active:scale-[0.98] sm:size-11"
      >
        <img
          src="/icon.svg"
          alt="โลโก้ SFM"
          width="28"
          height="28"
          class="size-full object-contain"
        />
      </NuxtLink>

      <div class="mt-7 sm:mt-9 lg:mt-24 xl:mt-28">
        <h2 class="font-primary text-[26px] leading-[1.28] font-bold tracking-tight text-balance text-white sm:text-3xl lg:text-[34px] xl:text-[38px]">
          {{ props.titleLines[0] }}
          <br />
          {{ props.titleLines[1] }}
        </h2>
        <p class="mt-3 hidden max-w-sm font-secondary text-sm leading-relaxed text-white/85 sm:block sm:text-[15px]">
          {{ props.subtitle }}
        </p>
      </div>
    </div>

    <!-- Bottom Court Blueprint Graphic -->
    <div class="relative z-0 mt-6 flex w-full items-end justify-center px-4 sm:mt-8 sm:px-8 lg:mt-10 lg:px-6 xl:px-8">
      <div class="relative w-full max-w-[440px] lg:max-w-[540px]">
        <img
          src="/authasset/feild.svg"
          alt=""
          width="600"
          height="400"
          aria-hidden="true"
          class="pointer-events-none block h-auto w-full translate-y-4 select-none object-contain object-bottom lg:translate-y-2"
        />
      </div>
    </div>
  </aside>
</template>
