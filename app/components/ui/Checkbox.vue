<script setup lang="ts">
import { Check } from "lucide-vue-next";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    modelValue?: boolean;
    disabled?: boolean;
    className?: string;
    id?: string;
    name?: string;
  }>(),
  {
    modelValue: false,
    disabled: false,
    className: "",
    id: undefined,
    name: undefined,
  }
);

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
}>();

function toggle() {
  if (props.disabled) return;
  emit("update:modelValue", !props.modelValue);
}
</script>

<template>
  <button
    v-bind="$attrs"
    :id="props.id"
    type="button"
    role="checkbox"
    :aria-checked="props.modelValue"
    :disabled="props.disabled"
    :data-checked="props.modelValue ? '' : undefined"
    data-slot="checkbox"
    :class="[
      'peer relative inline-flex size-[18px] shrink-0 cursor-pointer items-center justify-center rounded-[5px] border border-slate-300 bg-white text-white transition-[background-color,border-color,box-shadow,transform] duration-150 outline-none hover:border-brand-blue/70 focus-visible:border-brand-blue focus-visible:ring-3 focus-visible:ring-brand-blue/25 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 data-checked:border-brand-blue data-checked:bg-brand-blue aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20',
      props.className,
    ]"
    @click="toggle"
  >
    <Check
      v-if="props.modelValue"
      class="size-3.5 stroke-[2.75]"
      aria-hidden="true"
    />
  </button>
</template>
