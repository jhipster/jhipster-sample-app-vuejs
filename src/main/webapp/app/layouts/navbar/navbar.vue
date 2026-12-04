<template>
  <b-navbar data-cy="navbar" toggleable="md" variant="dark" data-bs-theme="dark">
    <b-navbar-brand class="logo" to="/">
      <span class="logo-img"></span>&nbsp;<span class="navbar-title">{{ t$('global.title') }}</span
      >&nbsp;<span class="navbar-version">{{ version }}</span>
    </b-navbar-brand>
    <b-navbar-toggle class="jh-navbar-toggler d-lg-none" target="header-tabs" aria-expanded="false" aria-label="Toggle navigation">
      <font-awesome-icon icon="bars" />
    </b-navbar-toggle>

    <b-collapse is-nav id="header-tabs">
      <b-navbar-nav class="ms-auto">
        <b-nav-item to="/" exact>
          <span>
            <font-awesome-icon icon="house" />
            <span>{{ t$('global.menu.home') }}</span>
          </span>
        </b-nav-item>
        <b-nav-item-dropdown
          :no-size="true"
          end
          id="entity-menu"
          v-if="authenticated"
          active-class="active"
          class="pointer"
          data-cy="entity"
        >
          <template #button-content>
            <span class="navbar-dropdown-menu">
              <font-awesome-icon icon="table-list" />
              <span class="no-bold">{{ t$('global.menu.entities.main') }}</span>
            </span>
          </template>
          <entities-menu></entities-menu>
          <!-- jhipster-needle-add-entity-to-menu - JHipster will add entities to the menu here -->
        </b-nav-item-dropdown>
        <b-nav-item-dropdown
          id="admin-menu"
          v-if="hasAnyAuthority('ROLE_ADMIN')"
          :class="{ 'router-link-active': subIsActive('/admin') }"
          active-class="active"
          class="pointer"
          data-cy="adminMenu"
        >
          <template #button-content>
            <span class="navbar-dropdown-menu">
              <font-awesome-icon icon="users-gear" />
              <span class="no-bold">{{ t$('global.menu.admin.main') }}</span>
            </span>
          </template>
          <b-dropdown-item to="/admin/user-management" active-class="active">
            <font-awesome-icon icon="users" />
            <span>{{ $t('userManagement.home.title') }}</span>
          </b-dropdown-item>
          <b-dropdown-item to="/admin/authority" active-class="active">
            <font-awesome-icon icon="asterisk" />
            <span>{{ $t('global.menu.entities.adminAuthority') }}</span>
          </b-dropdown-item>
          <!-- jhipster-needle-add-element-to-admin-menu - JHipster will add entities to the admin menu here -->
          <b-dropdown-item to="/admin/metrics" active-class="active">
            <font-awesome-icon icon="gauge-high" />
            <span>{{ t$('global.menu.admin.metrics') }}</span>
          </b-dropdown-item>
          <b-dropdown-item to="/admin/health" active-class="active">
            <font-awesome-icon icon="heart" />
            <span>{{ t$('global.menu.admin.health') }}</span>
          </b-dropdown-item>
          <b-dropdown-item to="/admin/configuration" active-class="active">
            <font-awesome-icon icon="gears" />
            <span>{{ t$('global.menu.admin.configuration') }}</span>
          </b-dropdown-item>
          <b-dropdown-item to="/admin/logs" active-class="active">
            <font-awesome-icon icon="list-check" />
            <span>{{ t$('global.menu.admin.logs') }}</span>
          </b-dropdown-item>
          <b-dropdown-item v-if="openAPIEnabled" to="/admin/docs" active-class="active">
            <font-awesome-icon icon="book" />
            <span>{{ t$('global.menu.admin.apidocs') }}</span>
          </b-dropdown-item>
          <b-dropdown-item v-if="!inProduction" href="./h2-console/" target="_blank">
            <font-awesome-icon icon="database" />
            <span>{{ t$('global.menu.admin.database') }}</span>
          </b-dropdown-item>
        </b-nav-item-dropdown>
        <b-nav-item-dropdown id="languagesnavBarDropdown" data-cy="languageMenu" end v-if="languages && Object.keys(languages).length > 1">
          <template #button-content>
            <font-awesome-icon icon="flag" />
            <span class="no-bold">{{ t$('global.menu.language') }}</span>
          </template>
          <b-dropdown-item
            v-for="(value, key) in languages"
            :key="`lang-${key}`"
            :data-cy="`language-${key}`"
            @click="changeLanguage(key)"
            :class="{ active: isActiveLanguage(key) }"
          >
            {{ value.name }}
          </b-dropdown-item>
        </b-nav-item-dropdown>
        <b-nav-item-dropdown
          id="account-menu"
          :class="{ 'router-link-active': subIsActive('/account') }"
          active-class="active"
          class="pointer"
          data-cy="accountMenu"
        >
          <template #button-content>
            <span class="navbar-dropdown-menu">
              <font-awesome-icon icon="user" />
              <span class="no-bold">{{ t$('global.menu.account.main') }}</span>
            </span>
          </template>
          <b-dropdown-item data-cy="settings" to="/account/settings" v-if="authenticated" active-class="active">
            <font-awesome-icon icon="wrench" />
            <span>{{ t$('global.menu.account.settings') }}</span>
          </b-dropdown-item>
          <b-dropdown-item data-cy="passwordItem" to="/account/password" v-if="authenticated" active-class="active">
            <font-awesome-icon icon="lock" />
            <span>{{ t$('global.menu.account.password') }}</span>
          </b-dropdown-item>
          <b-dropdown-item data-cy="logout" v-if="authenticated" @click="logout()" id="logout" active-class="active">
            <font-awesome-icon icon="right-from-bracket" />
            <span>{{ t$('global.menu.account.logout') }}</span>
          </b-dropdown-item>
          <b-dropdown-item data-cy="login" v-if="!authenticated" to="/login" id="login" active-class="active">
            <font-awesome-icon icon="right-to-bracket" />
            <span>{{ t$('global.menu.account.login') }}</span>
          </b-dropdown-item>
          <b-dropdown-item data-cy="register" to="/account/register" id="register" v-if="!authenticated" active-class="active">
            <font-awesome-icon icon="user-plus" />
            <span>{{ t$('global.menu.account.register') }}</span>
          </b-dropdown-item>
          <!-- jhipster-needle-add-element-to-account-menu - JHipster will add elements to the account menu here -->
        </b-nav-item-dropdown>
      </b-navbar-nav>
    </b-collapse>
  </b-navbar>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';

import { accountServiceKey } from '@/account/account.service';
import EntitiesMenu from '@/entities/entities-menu.vue';
import { changeLanguageKey, currentLanguageKey } from '@/config/injection-keys';
import getLanguages from '@/config/languages';
import { useCurrentAccount, useCurrentEnvProfiles } from '@/composables';

defineOptions({
  name: 'JhiNavbar',
  components: {
    'entities-menu': EntitiesMenu,
  },
});

const accountService = inject(accountServiceKey)!;
const currentLanguage = inject(currentLanguageKey, () => computed(() => navigator.language ?? 'en'), true);
const changeLanguage = inject(changeLanguageKey)!;
const languages = computed(() => getLanguages());
const { t: t$ } = useI18n();

const isActiveLanguage = (key: string) => key === currentLanguage.value;

const router = useRouter();

const version = VERSION.toLowerCase().startsWith('v') ? VERSION : `v${VERSION}`;

const { activeProfiles } = useCurrentEnvProfiles();
const openAPIEnabled = computed(() => activeProfiles.value.includes('api-docs'));
const inProduction = computed(() => activeProfiles.value.includes('prod'));
const { authenticated, hasAnyAuthority } = useCurrentAccount();

const subIsActive = (input: string | string[]) => {
  const paths = Array.isArray(input) ? input : [input];
  // current path starts with this path string
  return paths.some(path => router.currentRoute.value.path.startsWith(path));
};

const logout = async () => {
  accountService.logout();
  if (router.currentRoute.value.path !== '/') {
    await router.push('/');
  }
};

defineExpose({
  authenticated,
  hasAnyAuthority,
  openAPIEnabled,
  subIsActive,
  logout,
  currentLanguage,
  changeLanguage,
  isActiveLanguage,
  inProduction,
});
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style scoped>
/* ==========================================================================
  Navbar
  ========================================================================== */
.navbar-version {
  font-size: 0.65em;
  color: rgba(255, 255, 255, 0.55);
}

.navbar {
  padding: 0.2rem 1rem;
}

.navbar :deep(a.nav-link) {
  font-weight: 400;
}

.navbar :deep(.navbar-nav .nav-item) {
  margin-left: 0.5em;
}

@media screen and (min-width: 768px) {
  .jh-navbar-toggler {
    display: none;
  }
}

@media screen and (min-width: 768px) and (max-width: 1150px) {
  span span {
    display: none;
  }
}

/* ==========================================================================
  Logo styles
  ========================================================================== */
.logo-img {
  height: 45px;
  width: 45px;
  display: inline-block;
  vertical-align: middle;
  background: url('/content/images/logo-jhipster.png') no-repeat center center;
  background-size: contain;
}
</style>
