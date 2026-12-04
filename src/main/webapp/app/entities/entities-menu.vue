<template>
  <div>
    <b-dropdown-item to="/bank-account-my-suffix">
      <font-awesome-icon icon="asterisk" />
      <span>{{ t$('global.menu.entities.testRootBankAccount') }}</span>
    </b-dropdown-item>
    <b-dropdown-item to="/label">
      <font-awesome-icon icon="asterisk" />
      <span>{{ t$('global.menu.entities.testRootLabel') }}</span>
    </b-dropdown-item>
    <b-dropdown-item to="/operation">
      <font-awesome-icon icon="asterisk" />
      <span>{{ t$('global.menu.entities.testRootOperation') }}</span>
    </b-dropdown-item>
    <!-- jhipster-needle-add-entity-to-menu - JHipster will add entities to the menu here -->
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';

defineOptions({ name: 'EntitiesMenu' });

const { t: t$ } = useI18n();
</script>
