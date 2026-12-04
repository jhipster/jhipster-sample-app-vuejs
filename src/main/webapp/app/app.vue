<template>
  <BApp>
    <div id="app-root">
      <Ribbon></Ribbon>
      <div id="app-header">
        <JhiNavbar></JhiNavbar>
      </div>
      <div class="container-fluid">
        <div class="card jh-card">
          <router-view></router-view>
        </div>
        <JhiFooter></JhiFooter>
      </div>
    </div>
  </BApp>
</template>

<script setup lang="ts">
import { provide } from 'vue';

import { BApp } from 'bootstrap-vue-next';

import JhiFooter from '@/layouts/footer/footer.vue';
import JhiNavbar from '@/layouts/navbar/navbar.vue';
import Ribbon from '@/layouts/ribbon/ribbon.vue';
import { alertServiceKey, useAlertService } from '@/shared/alert/alert.service';
import '@/config/dayjs';

defineOptions({ name: 'App' });

provide(alertServiceKey, useAlertService());
</script>
