<script setup lang="ts">
import { computed } from "vue";
import {
  CheckCircle2,
  KeyRound,
  Lock,
  LogOut,
  TriangleAlert,
  User,
  UserPen,
} from "lucide-vue-next";
import { getUserRoleLabel } from "~/utils/roles";
import type { UserProfileDTO } from "~/types/auth";

const props = defineProps<{
  user: UserProfileDTO;
}>();

function formatThaiDate(isoString: string | null): string {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("th-TH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

const roleLabel = computed(() => getUserRoleLabel(props.user.role));
const joinedDate = computed(() => formatThaiDate(props.user.created_at));
</script>

<template>
  <aside
    aria-label="ข้อมูลตัวตนและเมนูข้ามหมวด"
    class="space-y-4 lg:sticky lg:top-28"
  >
    <!-- Crisp Member Identity Pass -->
    <section
      aria-label="ข้อมูลตัวตนและรายละเอียดบัญชีที่ระบบล็อกไว้"
      class="overflow-hidden rounded-lg border border-slate-200 bg-white"
    >
      <div class="bg-navy-surface px-5 py-5 text-brand-text sm:px-6">
        <div class="flex items-center gap-3.5">
          <div class="flex size-12 shrink-0 items-center justify-center rounded-lg bg-button-primary text-white">
            <User class="size-6 stroke-[1.85]" aria-hidden="true" />
          </div>

          <div class="min-w-0 flex-1">
            <h2 class="truncate font-primary text-lg font-bold tracking-tight text-white">
              {{ props.user.full_name }}
            </h2>
            <div class="mt-1.5 flex flex-wrap items-center gap-2.5">
              <span class="inline-flex shrink-0 items-center rounded bg-brand-yellow px-2 py-0.5 font-primary text-xs font-bold text-black">
                {{ roleLabel }}
              </span>

              <span
                v-if="props.user.status"
                class="inline-flex shrink-0 items-center gap-1.5 font-secondary text-xs font-medium text-white/90"
              >
                <CheckCircle2
                  class="size-3.5 shrink-0 text-brand-yellow"
                  aria-hidden="true"
                />
                <span>บัญชีใช้งานปกติ</span>
              </span>
              <span
                v-else
                class="inline-flex shrink-0 items-center gap-1.5 font-secondary text-xs font-medium text-red-200"
              >
                <TriangleAlert
                  class="size-3.5 shrink-0 text-brand-yellow"
                  aria-hidden="true"
                />
                <span>บัญชีถูกระงับ</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Locked System Facts -->
      <div class="border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
        <div class="mb-3 flex items-center gap-2 font-secondary text-xs font-medium text-slate-600">
          <Lock class="size-3.5 shrink-0 text-slate-600" aria-hidden="true" />
          <span>ข้อมูลที่ระบบล็อกไว้ (ไม่สามารถแก้ไขเองได้)</span>
        </div>

        <dl class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <div class="min-w-0">
            <dt class="font-secondary text-sm text-slate-600">
              ชื่อผู้ใช้ (สำหรับเข้าสู่ระบบ)
            </dt>
            <dd class="mt-0.5 truncate font-secondary text-base font-semibold text-slate-900">
              {{ props.user.username }}
            </dd>
          </div>

          <div class="min-w-0 border-t border-slate-200 pt-3 sm:border-t-0 sm:pt-0 lg:border-t lg:pt-3">
            <dt class="font-secondary text-sm text-slate-600">
              สมาชิกตั้งแต่
            </dt>
            <dd class="mt-0.5 font-secondary text-base font-semibold text-slate-900 tabular-nums">
              {{ joinedDate }}
            </dd>
          </div>
        </dl>

        <p class="mt-4 border-t border-slate-200 pt-3 font-secondary text-xs leading-relaxed text-slate-600">
          หากต้องการแก้ไขชื่อผู้ใช้หรือสิทธิ์การใช้งาน กรุณาติดต่อเจ้าหน้าที่ดูแลสนามหรือผู้ดูแลระบบ
        </p>
      </div>
    </section>

    <!-- Mobile Compact Quick Jump Bar -->
    <nav
      aria-label="ข้ามไปยังหมวดตั้งค่า"
      class="flex flex-wrap gap-2 lg:hidden"
    >
      <a
        href="#profile-details-heading"
        class="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 font-secondary text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40"
      >
        <UserPen class="size-4 text-slate-600" aria-hidden="true" />
        <span>ข้อมูลส่วนตัว</span>
      </a>
      <a
        href="#profile-password-heading"
        class="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 font-secondary text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40"
      >
        <KeyRound class="size-4 text-slate-600" aria-hidden="true" />
        <span>เปลี่ยนรหัสผ่าน</span>
      </a>
      <a
        href="#profile-session-heading"
        class="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 font-secondary text-sm font-medium text-destructive hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40"
      >
        <LogOut class="size-4 text-destructive" aria-hidden="true" />
        <span>ออกจากระบบ</span>
      </a>
    </nav>

    <!-- Desktop Quick Section Navigation -->
    <nav
      aria-label="หมวดการตั้งค่าโปรไฟล์"
      class="hidden pt-2 lg:block"
    >
      <ul class="space-y-1 border-l border-slate-200 pl-3">
        <li>
          <a
            href="#profile-details-heading"
            class="flex items-center gap-2.5 rounded-md px-2.5 py-2 font-secondary text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40"
          >
            <UserPen class="size-4 text-slate-500" aria-hidden="true" />
            <span>ข้อมูลส่วนตัวที่แก้ไขได้</span>
          </a>
        </li>
        <li>
          <a
            href="#profile-password-heading"
            class="flex items-center gap-2.5 rounded-md px-2.5 py-2 font-secondary text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40"
          >
            <KeyRound class="size-4 text-slate-500" aria-hidden="true" />
            <span>เปลี่ยนรหัสผ่าน</span>
          </a>
        </li>
        <li>
          <a
            href="#profile-session-heading"
            class="flex items-center gap-2.5 rounded-md px-2.5 py-2 font-secondary text-sm font-medium text-slate-700 transition-colors hover:bg-red-50 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40"
          >
            <LogOut class="size-4 text-destructive" aria-hidden="true" />
            <span>ออกจากระบบ</span>
          </a>
        </li>
      </ul>
    </nav>
  </aside>
</template>
