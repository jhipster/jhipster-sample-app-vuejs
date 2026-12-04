<template>
  <div class="footer">
    <p>{{ t$('footer') }}</p>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';

defineOptions({ name: 'JhiFooter' });

const { t: t$ } = useI18n();
</script>
