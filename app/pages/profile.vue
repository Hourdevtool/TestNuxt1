<script setup lang="ts">
import ProfileWorkspace from "~/components/profile/ProfileWorkspace.vue";

useHead({
  title: "จัดการโปรไฟล์ | SFM",
  meta: [
    {
      name: "description",
      content:
        "ตรวจสอบข้อมูลบัญชี แก้ไขชื่อและเบอร์โทรศัพท์ และเปลี่ยนรหัสผ่านสำหรับระบบจัดการสนามกีฬาชุมชน SFM",
    },
  ],
});
</script>

<template>
  <main class="min-h-dvh bg-white pt-24 pb-16 selection:bg-brand-yellow/40 selection:text-slate-900 sm:pt-28 sm:pb-24">
    <div class="mx-auto w-full max-w-[1120px] px-4 sm:px-8 lg:px-10">
      <ProfileWorkspace />
    </div>
  </main>
</template>
