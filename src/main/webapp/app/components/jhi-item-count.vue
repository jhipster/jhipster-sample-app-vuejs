<template>
  <div class="info">
    <span>{{ t$('global.item-count', { first, second, total }) }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const props = withDefaults(defineProps<{ page?: number; total?: number; itemsPerPage?: number }>(), {
  page: 1,
  total: 0,
  itemsPerPage: 20,
});

const { t: t$ } = useI18n();

const first = computed(() => ((props.page - 1) * props.itemsPerPage === 0 ? 1 : (props.page - 1) * props.itemsPerPage + 1));
const second = computed(() => Math.min(props.page * props.itemsPerPage, props.total));
</script>
