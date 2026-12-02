<script setup lang="ts">
import { computed, ref } from "vue";
import type { ButtonVariant, ButtonSize } from "~/types/Button";

export interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

const props = withDefaults(defineProps<ButtonProps>(), {
  variant: "primary",
  size: "default",
  className: "",
  disabled: false,
  type: "button",
});

const buttonEl = ref<HTMLButtonElement | null>(null);
defineExpose({
  focus: () => buttonEl.value?.focus(),
  el: buttonEl,
});

const baseStyles =
  "inline-flex shrink-0 items-center justify-center gap-1.5 font-primary font-medium rounded-[10px] border border-transparent transition-all duration-200 cursor-pointer outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 select-none";

const sizeStyles: Record<ButtonSize, string> = {
  default: "w-[145px] h-[37px] text-sm",
  sm: "w-[110px] h-[32px] text-xs",
  lg: "w-[180px] h-[44px] text-base",
  auto: "px-4 py-2 text-sm w-auto h-auto",
  full: "w-full h-[37px] text-sm",
};

const variantStyles: Record<ButtonVariant, string> = {
  default: "bg-brand-yellow text-black hover:brightness-95 active:scale-[0.98]",
  primary: "bg-brand-yellow text-black hover:brightness-95 active:scale-[0.98]",
  secondary:
    "bg-button-primary text-brand-text hover:brightness-110 active:scale-[0.98]",
  gold: "bg-gold-400 text-black hover:bg-gold-500 active:scale-[0.98]",
  outline:
    "border-border bg-background text-foreground hover:bg-muted hover:text-foreground active:scale-[0.98]",
  ghost: "hover:bg-muted hover:text-foreground active:scale-[0.98]",
  destructive:
    "bg-destructive text-white hover:bg-destructive/90 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 active:scale-[0.98]",
  link: "text-brand-blue underline-offset-4 hover:underline",
};

const computedClass = computed(
  () =>
    `${baseStyles} ${sizeStyles[props.size]} ${variantStyles[props.variant]} ${props.className}`
);
</script>

<template>
  <button
    ref="buttonEl"
    :type="props.type"
    :class="computedClass"
    :disabled="props.disabled"
  >
    <slot />
  </button>
</template>
