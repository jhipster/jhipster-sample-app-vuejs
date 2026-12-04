import { describe, expect, it } from 'vitest';

import { shallowMount } from '@vue/test-utils';

import { contentStub } from '@/testing/stubs';

import EntitiesMenu from './entities-menu.vue';

describe('EntitiesMenu', () => {
  it('should render a labelled item for each entity', () => {
    const wrapper = shallowMount(EntitiesMenu, {
      global: {
        stubs: {
          'b-dropdown-item': contentStub,
          'font-awesome-icon': true,
        },
      },
    });

    for (const item of wrapper.findAllComponents(contentStub)) {
      expect(item.find('span').text()).not.toBe('');
    }
  });
});
