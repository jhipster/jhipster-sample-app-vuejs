<template>
  <div>
    <h2 id="configuration-page-heading" data-cy="configurationPageHeading">{{ t$('configuration.title') }}</h2>

    <div>
      <span>{{ t$('configuration.filter') }}</span> <input type="text" v-model="filtered" class="form-control" />
      <div v-for="(section, i) in sections" :key="section.label.text">
        <h3 :id="'configuration-section-' + i">{{ labelText(section.label) }}</h3>
        <table class="table table-striped table-bordered table-responsive d-table" :aria-describedby="'configuration-section-' + i">
          <thead>
            <tr>
              <jhi-sort-header class="w-40" field-name="key" :current-order="orderProp" :reverse="reverse" @sort="changeOrder">
                <span>{{ labelText(section.columns[0]) }}</span>
              </jhi-sort-header>
              <th class="w-60" scope="col">{{ labelText(section.columns[1]) }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in section.rows" :key="row.key">
              <td class="break">
                <span>{{ row.key }}</span>
              </td>
              <td class="break">
                <template v-if="row.properties">
                  <div class="row" v-for="property in row.properties" :key="property.key">
                    <div class="col-md-4">{{ property.key }}</div>
                    <div class="col-md-8">
                      <span class="float-end badge bg-secondary break">{{ property.value }}</span>
                    </div>
                  </div>
                </template>
                <span v-else class="float-end badge bg-secondary break">{{ row.value }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, inject, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { orderAndFilterBy } from '@/utils';
import { type ConfigurationSection } from '@/shared/jhipster/configuration.model';
import { type Label } from '@/shared/jhipster/label';

import ConfigurationService, { configurationServiceKey } from './configuration.service';

defineOptions({ name: 'JhiConfiguration' });

const { t: t$, te } = useI18n();
const configurationService = inject(configurationServiceKey, () => new ConfigurationService(), true);

const labelText = ({ text, translationKey }: Label): string => (translationKey && te(translationKey) ? t$(translationKey) : text);

const orderProp = ref('key');
const reverse = ref(false);
const allSections = ref<ConfigurationSection[]>([]);
const filtered = ref('');

const sections = computed(() =>
  allSections.value.map(section => ({
    ...section,
    rows: orderAndFilterBy(section.rows, { filterByTerm: filtered.value, orderByProp: orderProp.value, reverse: reverse.value }),
  })),
);

const init = (): void => {
  configurationService.loadConfiguration().then(res => {
    allSections.value = res;
  });
};

const changeOrder = (prop: string): void => {
  orderProp.value = prop;
  reverse.value = !reverse.value;
};

onMounted(() => {
  init();
});

defineExpose({
  allSections,
  sections,
  filtered,
  orderProp,
  reverse,
  changeOrder,
  init,
});
</script>
