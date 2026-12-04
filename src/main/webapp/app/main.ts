import { createApp, h } from 'vue';
import { useI18n } from 'vue-i18n';

import { createPinia } from 'pinia';

import JhiItemCount from '@/components/jhi-item-count.vue';
import JhiSortHeader from '@/components/jhi-sort-header.vue';
import { useAccount } from '@/composables/account';
import { useEnvProfiles } from '@/composables/env-profiles';
import { useLanguage } from '@/composables/language';
import { initFortAwesome, initI18N } from '@/config/config';
import { initBootstrapVue } from '@/config/config-bootstrap-vue';

import App from './app.vue';
import router from './router';

import '../content/scss/global.scss';
import '../content/scss/vendor.scss';

const pinia = createPinia();

// jhipster-needle-add-entity-service-to-main-import - JHipster will import entities services here

const i18n = initI18N();

const app = createApp({
  setup() {
    const { store } = useAccount({ router });
    useEnvProfiles();
    useLanguage({ composer: useI18n(), store });
    // jhipster-needle-add-entity-service-to-main - JHipster will import entities services here
  },
  render: () => h(App),
});

initFortAwesome(app);

initBootstrapVue(app);

app.component('JhiItemCount', JhiItemCount).component('JhiSortHeader', JhiSortHeader).use(router).use(pinia).use(i18n).mount('#app');
