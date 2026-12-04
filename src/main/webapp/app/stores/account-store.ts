import { computed, ref } from 'vue';

import { defineStore } from 'pinia';

import { type IUser } from '@/entities/user/user.model';

export const useAccountStore = defineStore('main', () => {
  const userIdentity = ref<IUser | null>(null);
  const logon = ref<Promise<boolean> | null>(null);

  const account = computed(() => userIdentity.value);
  const authenticated = computed(() => !!userIdentity.value);

  function authenticate(promise: Promise<boolean> | null) {
    logon.value = promise;
  }

  function setAuthentication(identity: IUser | null) {
    userIdentity.value = identity;
    logon.value = null;
  }

  function logout() {
    userIdentity.value = null;
    logon.value = null;
  }

  return {
    // State
    userIdentity,
    logon,
    // Getters
    account,
    authenticated,
    // Actions
    authenticate,
    setAuthentication,
    logout,
  };
});
