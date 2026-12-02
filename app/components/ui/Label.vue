<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    htmlFor?: string;
    className?: string;
  }>(),
  {
    htmlFor: undefined,
    className: "",
  }
);
</script>

<template>
  <label
    :for="props.htmlFor"
    data-slot="label"
    :class="[
      'flex items-center gap-2 font-secondary text-sm leading-none font-medium text-slate-800 select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
      props.className,
    ]"
  >
    <slot />
  </label>
</template>
