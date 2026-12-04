<template>
  <router-view></router-view>
</template>

<script setup lang="ts">
import { provide } from 'vue';

import UserService, { userServiceKey } from '@/entities/user/user.service';
import BankAccountMySuffixService, { bankAccountServiceKey } from './test-root/bank-account-my-suffix/bank-account-my-suffix.service';
import LabelService, { labelServiceKey } from './test-root/label/label.service';
import OperationService, { operationServiceKey } from './test-root/operation/operation.service';
import UserManagementService, { userManagementServiceKey } from './admin/user-management/user-management.service';
import AuthorityService, { authorityServiceKey } from './admin/authority/authority.service';
// jhipster-needle-add-entity-service-to-entities-component-import - JHipster will import entities services here

defineOptions({ name: 'Entities' });

provide(userServiceKey, () => new UserService());
provide(bankAccountServiceKey, () => new BankAccountMySuffixService());
provide(labelServiceKey, () => new LabelService());
provide(operationServiceKey, () => new OperationService());
provide(userManagementServiceKey, () => new UserManagementService());
provide(authorityServiceKey, () => new AuthorityService());
// jhipster-needle-add-entity-service-to-entities-component - JHipster will import entities services here
</script>
