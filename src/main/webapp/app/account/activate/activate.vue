<template>
  <div>
    <div class="d-flex justify-content-center">
      <div class="col-md-8">
        <h1>{{ t$('activate.title') }}</h1>
        <div class="alert alert-success" v-if="success">
          <span v-html="t$('activate.messages.success')"></span>
          <router-link class="alert-link" to="/login">{{ t$('global.messages.info.authenticated.link') }}</router-link>.
        </div>
        <div class="alert alert-danger" v-if="error" v-html="t$('activate.messages.error')"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';

import ActivateService, { activateServiceKey } from './activate.service';

const activateService = inject(activateServiceKey, () => new ActivateService(), true);
const route = useRoute();
const { t: t$ } = useI18n();

const success = ref(false);
const error = ref(false);

onMounted(async () => {
  const key = Array.isArray(route.query.key) ? route.query.key[0] : route.query.key;
  try {
    await activateService.activateAccount(key);
    success.value = true;
    error.value = false;
  } catch {
    error.value = true;
    success.value = false;
  }
});

defineExpose({
  success,
  error,
});
</script>
