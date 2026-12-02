<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import gsap from "gsap";
import { Loader2, LogOut, User, UserCog } from "lucide-vue-next";
import { AUTH_CHANGED_EVENT, notifyAuthChanged } from "~/utils/auth-events";
import { getUserRoleLabel } from "~/utils/roles";
import type { UserProfileDTO } from "~/types/auth";
import type { MenuItem } from "~/types/MenuItem";

type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface MeApiSuccess {
  ok: true;
  data: {
    user: UserProfileDTO;
  };
}

function isMeApiSuccess(raw: unknown): raw is MeApiSuccess {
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
    typeof user.role === "string"
  );
}

const route = useRoute();
const router = useRouter();

const mobileMenuOpen = ref(false);
const profileMenuOpen = ref(false);
const authStatus = ref<AuthStatus>("loading");
const currentUser = ref<UserProfileDTO | null>(null);
const isLoggingOut = ref(false);

const navRef = ref<HTMLElement | null>(null);
const profileMenuRef = ref<HTMLDivElement | null>(null);
const hasMounted = ref(false);

const menulist: readonly MenuItem[] = [
  { path: "/", name: "หน้าหลัก" },
  { path: "/booking", name: "จองสนาม" },
  { path: "/reportproplem", name: "แจ้งปัญหา" },
  { path: "/news", name: "ประชาสัมพันธ์" },
];

const isProfileActive = computed(() => route.path === "/profile");

let abortController: AbortController | null = null;
let mm: gsap.MatchMedia | null = null;

async function syncUser() {
  abortController?.abort();
  abortController = new AbortController();

  try {
    const response = await fetch("/api/me", {
      method: "GET",
      cache: "no-store",
      signal: abortController.signal,
    });

    if (!response.ok) {
      currentUser.value = null;
      authStatus.value = "unauthenticated";
      return;
    }

    const parsed: unknown = await response.json();
    if (isMeApiSuccess(parsed)) {
      currentUser.value = parsed.data.user;
      authStatus.value = "authenticated";
    } else {
      currentUser.value = null;
      authStatus.value = "unauthenticated";
    }
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return;
    }
    currentUser.value = null;
    authStatus.value = "unauthenticated";
  }
}

function handleAuthChanged() {
  void syncUser();
}

function handlePointerDown(event: MouseEvent) {
  if (!profileMenuOpen.value) return;
  if (
    profileMenuRef.value &&
    !profileMenuRef.value.contains(event.target as Node)
  ) {
    profileMenuOpen.value = false;
  }
}

function handleKeyDown(event: KeyboardEvent) {
  if (profileMenuOpen.value && event.key === "Escape") {
    profileMenuOpen.value = false;
  }
}

async function handleLogout() {
  if (isLoggingOut.value) return;
  isLoggingOut.value = true;

  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } finally {
    currentUser.value = null;
    authStatus.value = "unauthenticated";
    profileMenuOpen.value = false;
    mobileMenuOpen.value = false;
    isLoggingOut.value = false;
    notifyAuthChanged();
    await router.push("/");
  }
}

watch(
  () => route.path,
  () => {
    mobileMenuOpen.value = false;
    profileMenuOpen.value = false;
    void syncUser();
  }
);

onMounted(() => {
  void syncUser();
  window.addEventListener(AUTH_CHANGED_EVENT, handleAuthChanged);
  document.addEventListener("mousedown", handlePointerDown);
  document.addEventListener("keydown", handleKeyDown);

  const navEl = navRef.value;
  if (!navEl) {
    hasMounted.value = true;
    return;
  }

  mm = gsap.matchMedia();

  mm.add(
    {
      isMotionAllowed: "(prefers-reduced-motion: no-preference)",
      isReducedMotion: "(prefers-reduced-motion: reduce)",
    },
    (context) => {
      const { isMotionAllowed } = context.conditions as {
        isMotionAllowed: boolean;
        isReducedMotion: boolean;
      };

      if (!isMotionAllowed) {
        gsap.set(
          [
            navEl,
            ".gsap-nav-corner",
            ".gsap-nav-brand",
            ".gsap-nav-item",
            ".gsap-nav-action",
            ".gsap-nav-mobile-btn",
          ],
          { clearProps: "all" }
        );
        return;
      }

      const tl = gsap.timeline({ delay: 0.12 });

      gsap.set(navEl, {
        scaleX: 0.28,
        scaleY: 0.52,
        y: -16,
        opacity: 0,
        filter: "blur(6px)",
        transformOrigin: "50% 0%",
      });

      gsap.set(".gsap-nav-corner", {
        opacity: 0,
        scale: 0.4,
        transformOrigin: "50% 0%",
      });

      gsap.set(
        [
          ".gsap-nav-brand",
          ".gsap-nav-item",
          ".gsap-nav-action",
          ".gsap-nav-mobile-btn",
        ],
        {
          opacity: 0,
          y: -8,
          scale: 0.92,
          filter: "blur(4px)",
        }
      );

      tl.to(navEl, {
        scaleX: 0.42,
        scaleY: 0.86,
        y: 0,
        opacity: 1,
        filter: "blur(0px)",
        duration: 0.28,
        ease: "power3.out",
      })
        .to(navEl, {
          scaleX: 1,
          scaleY: 1,
          duration: 0.68,
          ease: "back.out(1.6)",
        })
        .to(
          ".gsap-nav-corner",
          {
            opacity: 1,
            scale: 1,
            duration: 0.35,
            ease: "power2.out",
          },
          "-=0.45"
        )
        .to(
          [
            ".gsap-nav-brand",
            ".gsap-nav-item",
            ".gsap-nav-action",
            ".gsap-nav-mobile-btn",
          ],
          {
            opacity: 1,
            y: 0,
            scale: 1,
            filter: "blur(0px)",
            duration: 0.45,
            stagger: 0.04,
            ease: "expo.out",
            clearProps: "filter,transform",
          },
          "-=0.42"
        );
    },
    navEl
  );

  hasMounted.value = true;
});

onUnmounted(() => {
  abortController?.abort();
  window.removeEventListener(AUTH_CHANGED_EVENT, handleAuthChanged);
  document.removeEventListener("mousedown", handlePointerDown);
  document.removeEventListener("keydown", handleKeyDown);
  if (mm) {
    mm.revert();
  }
});

watch(mobileMenuOpen, () => {
  if (!hasMounted.value) return;
  const navEl = navRef.value;
  if (!navEl) return;

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if (prefersReduced) return;

  gsap.fromTo(
    navEl,
    { scaleX: 0.97, transformOrigin: "50% 0%" },
    {
      scaleX: 1,
      duration: 0.5,
      ease: "elastic.out(1, 0.55)",
    }
  );
});
</script>

<template>
  <!-- Backdrop Overlay เมื่อเปิดเมนูบนมือถือ -->
  <div
    v-if="mobileMenuOpen"
    class="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden"
    aria-hidden="true"
    @click="mobileMenuOpen = false"
  />

  <header class="fixed top-0 left-1/2 z-50 flex w-full max-w-fit -translate-x-1/2 flex-col items-center px-4">
    <nav
      ref="navRef"
      aria-label="เมนูหลัก"
      :class="[
        'relative w-[calc(100vw-2rem)] max-w-md border-x border-b border-white/15 bg-[#0a0a0a] px-6 pt-3.5 text-white shadow-[0_20px_50px_rgba(0,0,0,0.7)] transition-[border-radius,padding,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform lg:w-auto lg:max-w-max',
        mobileMenuOpen
          ? 'rounded-b-[2.5rem] pb-6'
          : 'rounded-b-2xl pb-3.5 sm:rounded-b-3xl',
      ]"
    >
      <!-- ตัวเว้าด้านซ้าย (Left Inverted Concave Corner 20px) -->
      <div class="gsap-nav-corner pointer-events-none absolute top-0 -left-[19px] h-5 w-5">
        <svg viewBox="0 0 20 20" class="h-full w-full fill-current text-[#0a0a0a]">
          <path d="M0 0 H20 V20 A20 20 0 0 0 0 0 Z" />
          <path
            d="M0 0 A20 20 0 0 1 20 20"
            fill="none"
            stroke="rgba(255,255,255,0.15)"
            stroke-width="1"
          />
        </svg>
      </div>

      <!-- ตัวเว้าด้านขวา (Right Inverted Concave Corner 20px) -->
      <div class="gsap-nav-corner pointer-events-none absolute top-0 -right-[19px] h-5 w-5 scale-x-[-1]">
        <svg viewBox="0 0 20 20" class="h-full w-full fill-current text-[#0a0a0a]">
          <path d="M0 0 H20 V20 A20 20 0 0 0 0 0 Z" />
          <path
            d="M0 0 A20 20 0 0 1 20 20"
            fill="none"
            stroke="rgba(255,255,255,0.15)"
            stroke-width="1"
          />
        </svg>
      </div>

      <!-- แถบด้านบน: Logo, Menu Desktop และปุ่มบัญชีผู้ใช้ / Hamburger -->
      <div class="flex w-full items-center justify-between gap-6 sm:gap-10">
        <!-- ด้านซ้าย: Brand Icon + ชื่อระบบ -->
        <NuxtLink
          to="/"
          class="gsap-nav-brand group flex shrink-0 items-center gap-3"
        >
          <div class="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 shadow-md sm:h-9 sm:w-9">
            <img
              src="/icon.svg"
              width="26"
              height="26"
              alt="SFM Icon"
              class="object-contain"
            />
          </div>
          <span class="font-primary text-base font-bold tracking-tight whitespace-nowrap text-white transition-colors group-hover:text-brand-yellow sm:text-lg">
            SFM
          </span>
        </NuxtLink>

        <!-- ตรงกลาง: รายการเมนูบน Desktop -->
        <ul class="hidden items-center gap-2 lg:flex xl:gap-3">
          <li v-for="menu in menulist" :key="menu.path" class="gsap-nav-item">
            <NuxtLink
              :to="menu.path"
              :class="[
                'block rounded-full px-4 py-2 font-primary text-sm font-medium whitespace-nowrap transition-colors duration-200',
                route.path === menu.path
                  ? 'bg-white/15 font-semibold text-white shadow-inner'
                  : 'text-zinc-300 hover:bg-white/10 hover:text-white',
              ]"
            >
              {{ menu.name }}
            </NuxtLink>
          </li>
        </ul>

        <!-- ด้านขวาบน Desktop: สลับระหว่างปุ่มล็อกอิน กับ ไอคอนโปรไฟล์เมื่อล็อกอินแล้ว -->
        <div class="gsap-nav-action hidden shrink-0 items-center gap-4 lg:flex">
          <div
            v-if="authStatus === 'loading'"
            aria-hidden="true"
            class="size-10 animate-pulse rounded-full bg-white/10"
          />

          <div
            v-else-if="authStatus === 'authenticated' && currentUser"
            ref="profileMenuRef"
            class="relative"
          >
            <button
              type="button"
              aria-label="เมนูบัญชีผู้ใช้"
              :aria-expanded="profileMenuOpen"
              aria-haspopup="menu"
              :class="[
                'relative flex size-10 cursor-pointer items-center justify-center rounded-full bg-button-primary text-white shadow-md transition-all duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a] active:scale-95',
                profileMenuOpen || isProfileActive
                  ? 'ring-2 ring-brand-yellow'
                  : 'ring-2 ring-white/20 hover:ring-brand-yellow/80',
              ]"
              @click="profileMenuOpen = !profileMenuOpen"
            >
              <User class="size-5" aria-hidden="true" />
            </button>

            <div
              v-if="profileMenuOpen"
              role="menu"
              aria-label="ตัวเลือกบัญชีผู้ใช้"
              class="absolute top-[calc(100%+16px)] right-0 z-50 w-64 origin-top-right rounded-[18px] border border-slate-200 bg-white p-2 text-slate-900 shadow-[0_18px_40px_rgba(15,23,42,0.2)]"
            >
              <!-- ส่วนข้อมูลผู้ใช้ย่อ -->
              <div class="border-b border-slate-100 px-3 py-2.5">
                <p class="truncate font-primary text-sm font-semibold text-slate-900">
                  {{ currentUser.full_name }}
                </p>
                <div class="mt-1 flex items-center justify-between gap-2">
                  <span class="truncate font-secondary text-xs text-slate-500">
                    @{{ currentUser.username }}
                  </span>
                  <span class="shrink-0 rounded-full bg-gold-100 px-2 py-0.5 font-secondary text-[11px] font-medium text-gold-900">
                    {{ getUserRoleLabel(currentUser.role) }}
                  </span>
                </div>
              </div>

              <!-- รายการคำสั่ง -->
              <div class="mt-1.5 flex flex-col gap-0.5">
                <NuxtLink
                  to="/profile"
                  role="menuitem"
                  :class="[
                    'flex items-center gap-2.5 rounded-[10px] px-3 py-2.5 font-secondary text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/40',
                    isProfileActive
                      ? 'bg-brand-blue/10 text-brand-blue'
                      : 'text-slate-800 hover:bg-slate-100',
                  ]"
                  @click="profileMenuOpen = false"
                >
                  <UserCog class="size-4 shrink-0 text-brand-blue" aria-hidden="true" />
                  <span>จัดการโปรไฟล์</span>
                </NuxtLink>

                <button
                  type="button"
                  role="menuitem"
                  :disabled="isLoggingOut"
                  class="flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-left font-secondary text-sm font-medium text-destructive transition-colors duration-150 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive/40 disabled:pointer-events-none disabled:opacity-60"
                  @click="handleLogout"
                >
                  <Loader2
                    v-if="isLoggingOut"
                    class="size-4 shrink-0 animate-spin text-destructive"
                    aria-hidden="true"
                  />
                  <LogOut
                    v-else
                    class="size-4 shrink-0 text-destructive"
                    aria-hidden="true"
                  />
                  <span>{{ isLoggingOut ? "กำลังออกจากระบบ..." : "ออกจากระบบ" }}</span>
                </button>
              </div>
            </div>
          </div>

          <template v-else>
            <NuxtLink
              to="/register"
              class="rounded-full px-3 py-2 font-primary text-sm font-medium whitespace-nowrap text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
            >
              สมัครใช้งาน
            </NuxtLink>
            <NuxtLink
              to="/login"
              class="flex items-center gap-2 rounded-full bg-white px-6 py-2.5 font-primary text-sm font-bold whitespace-nowrap text-black shadow-md transition-all duration-150 hover:bg-zinc-200 active:scale-95"
            >
              เข้าสู่ระบบ
            </NuxtLink>
          </template>
        </div>

        <!-- ด้านขวาบน Mobile: ไอคอนโปรไฟล์ + ปุ่ม Hamburger / X -->
        <div class="flex items-center gap-2.5 lg:hidden">
          <NuxtLink
            v-if="authStatus === 'authenticated' && currentUser"
            to="/profile"
            aria-label="จัดการโปรไฟล์"
            :class="[
              'flex size-9 items-center justify-center rounded-full bg-button-primary text-white shadow-md transition-all duration-200 active:scale-95',
              isProfileActive ? 'ring-2 ring-brand-yellow' : 'ring-2 ring-white/20',
            ]"
          >
            <User class="size-[18px]" aria-hidden="true" />
          </NuxtLink>

          <button
            type="button"
            class="gsap-nav-mobile-btn flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/5 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow active:scale-95"
            :aria-label="mobileMenuOpen ? 'ปิดเมนู' : 'เปิดเมนู'"
            :aria-expanded="mobileMenuOpen"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <span
              :class="[
                'h-0.5 w-5 origin-center transform rounded-full bg-white transition-all duration-300',
                mobileMenuOpen ? 'translate-y-2 rotate-45' : '',
              ]"
            />
            <span
              :class="[
                'h-0.5 w-5 rounded-full bg-white transition-all duration-300',
                mobileMenuOpen ? 'scale-0 opacity-0' : 'opacity-100',
              ]"
            />
            <span
              :class="[
                'h-0.5 w-5 origin-center transform rounded-full bg-white transition-all duration-300',
                mobileMenuOpen ? '-translate-y-2 -rotate-45' : '',
              ]"
            />
          </button>
        </div>
      </div>

      <!-- เนื้อหา Dropdown บน Mobile -->
      <div
        :class="[
          'overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden',
          mobileMenuOpen
            ? 'pointer-events-auto max-h-[680px] pt-6 opacity-100'
            : 'pointer-events-none max-h-0 pt-0 opacity-0',
        ]"
      >
        <div class="flex flex-col gap-2 pb-5">
          <NuxtLink
            v-for="menu in menulist"
            :key="menu.path"
            :to="menu.path"
            :class="[
              'block px-1 py-2.5 font-primary text-2xl font-semibold transition-colors duration-150',
              route.path === menu.path
                ? 'text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]'
                : 'text-zinc-400 hover:text-white',
            ]"
            @click="mobileMenuOpen = false"
          >
            <span>{{ menu.name }}</span>
          </NuxtLink>

          <NuxtLink
            v-if="authStatus === 'unauthenticated'"
            to="/register"
            class="block px-1 py-2 font-primary text-xl font-medium text-zinc-400 transition-colors hover:text-white"
            @click="mobileMenuOpen = false"
          >
            สมัครใช้งาน
          </NuxtLink>
        </div>

        <div
          v-if="authStatus === 'authenticated' && currentUser"
          class="space-y-3 border-t border-white/10 pt-4"
        >
          <div class="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-3.5 py-3">
            <div class="flex size-10 shrink-0 items-center justify-center rounded-full bg-button-primary text-white">
              <User class="size-5" aria-hidden="true" />
            </div>
            <div class="min-w-0 flex-1">
              <p class="truncate font-primary text-sm font-semibold text-white">
                {{ currentUser.full_name }}
              </p>
              <p class="truncate font-secondary text-xs text-zinc-400">
                @{{ currentUser.username }} · {{ getUserRoleLabel(currentUser.role) }}
              </p>
            </div>
          </div>

          <NuxtLink
            to="/profile"
            class="flex w-full items-center justify-center gap-2 rounded-full bg-brand-yellow px-6 py-3.5 font-primary text-base font-bold text-slate-950 shadow-md transition-all hover:bg-gold-500 active:scale-[0.98]"
            @click="mobileMenuOpen = false"
          >
            <UserCog class="size-5" aria-hidden="true" />
            <span>จัดการโปรไฟล์</span>
          </NuxtLink>

          <button
            type="button"
            :disabled="isLoggingOut"
            class="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-red-400/30 bg-destructive/90 px-6 py-3.5 font-primary text-base font-semibold text-white transition-all hover:bg-destructive active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"
            @click="handleLogout"
          >
            <Loader2
              v-if="isLoggingOut"
              class="size-5 animate-spin"
              aria-hidden="true"
            />
            <LogOut v-else class="size-5" aria-hidden="true" />
            <span>{{ isLoggingOut ? "กำลังออกจากระบบ..." : "ออกจากระบบ" }}</span>
          </button>
        </div>

        <NuxtLink
          v-else-if="authStatus === 'unauthenticated'"
          to="/login"
          class="flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-4 text-center font-primary text-base font-bold text-black shadow-xl transition-all hover:bg-zinc-200 active:scale-[0.98]"
          @click="mobileMenuOpen = false"
        >
          เข้าสู่ระบบ
        </NuxtLink>
      </div>
    </nav>
  </header>
</template>
