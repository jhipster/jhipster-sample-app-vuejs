<template>
  <div class="d-flex justify-content-center" id="login-page">
    <div class="col-lg-6 col-md-8 col-sm-10">
      <h1 id="login-title" data-cy="loginTitle">{{ t$('login.title') }}</h1>
      <div>
        <b-alert data-cy="sessionExpired" variant="warning" :model-value="sessionExpired && !authenticationError">{{
          t$('login.messages.error.sessionExpired')
        }}</b-alert>
        <b-alert
          data-cy="loginError"
          variant="danger"
          :model-value="authenticationError"
          v-html="t$('login.messages.error.authentication')"
        ></b-alert>
      </div>
      <div>
        <b-form class="mb-3" @submit.prevent="doLogin()">
          <b-form-group :label="t$('global.form[\'username.label\']')" label-for="username">
            <b-form-input
              id="username"
              type="text"
              name="username"
              :placeholder="t$('global.form[\'username.placeholder\']')"
              v-model="login"
              :class="{ 'is-valid': submitted && !!login, 'is-invalid': submitted && !login, 'is-touched': submitted }"
              data-cy="username"
              autofocus
            >
            </b-form-input>
            <small class="form-text text-danger" v-if="submitted && !login">{{ t$('entity.validation.required') }}</small>
          </b-form-group>
          <b-form-group :label="t$('login.form.password')" label-for="password">
            <b-form-input
              id="password"
              type="password"
              name="password"
              :placeholder="t$('login.form[\'password.placeholder\']')"
              v-model="password"
              :class="{ 'is-valid': submitted && !!password, 'is-invalid': submitted && !password, 'is-touched': submitted }"
              data-cy="password"
            >
            </b-form-input>
            <small class="form-text text-danger" v-if="submitted && !password">{{ t$('entity.validation.required') }}</small>
          </b-form-group>
          <b-form-checkbox id="rememberMe" name="rememberMe" v-model="rememberMe">
            <span>{{ t$('login.form.rememberme') }}</span>
          </b-form-checkbox>
          <div>
            <b-button data-cy="submit" type="submit" variant="primary">{{ t$('login.form.button') }}</b-button>
          </div>
        </b-form>
        <div>
          <b-alert :model-value="true" variant="warning">
            <b-link to="/account/reset/request" class="alert-link" data-cy="forgetYourPasswordSelector">{{
              t$('login.password.forgot')
            }}</b-link>
          </b-alert>
        </div>
        <div>
          <b-alert :model-value="true" variant="warning">
            <span>{{ t$('global.messages.info.register.noaccount') }}</span>
            <b-link to="/account/register" class="alert-link ms-1">{{ t$('global.messages.info.register.link') }}</b-link>
          </b-alert>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { inject, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';

import axios from 'axios';

import { storeAuthenticationToken } from '../authentication-token';
import { accountServiceKey } from '../account.service';

const { t: t$ } = useI18n();

const authenticationError = ref(false);
// A session that expired leaves for the login, which tells it.
const sessionExpired = ref(window.history.state?.sessionExpired === true);
if (sessionExpired.value) {
  // Told once: a reload of the login, or a return to it, does not tell it again.
  window.history.replaceState({ ...window.history.state, sessionExpired: undefined }, '');
}
const submitted = ref(false);
const login = ref<string | null>(null);
const password = ref<string | null>(null);
const rememberMe = ref(false);

const route = useRoute();
const router = useRouter();

/** The page to go back to: a path of the application, else home. */
const redirectPath = (): string => {
  const { redirect } = route.query;
  return typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/';
};

const accountService = inject(accountServiceKey)!;

const doLogin = async () => {
  submitted.value = true;
  if (!login.value || !password.value) {
    return;
  }
  const data = { username: login.value, password: password.value, rememberMe: rememberMe.value };
  try {
    const result = await axios.post('api/authenticate', data);
    const bearerToken = result.headers.authorization;
    if (bearerToken?.startsWith('Bearer ')) {
      storeAuthenticationToken(bearerToken.slice(7), rememberMe.value);
    }

    authenticationError.value = false;
    await accountService.retrieveAccount();
    await router.replace(redirectPath());
  } catch {
    authenticationError.value = true;
  }
};

defineExpose({
  authenticationError,
  sessionExpired,
  submitted,
  login,
  password,
  rememberMe,
  doLogin,
});
</script>
