import { describe, expect, it } from 'vitest';

import { shallowMount } from '@vue/test-utils';

import Entities from './entities.vue';

describe('Entities', () => {
  it('should provide a factory of the service of each entity', () => {
    const wrapper = shallowMount(Entities, { global: { stubs: { 'router-view': true } } });

    // The values the component provides itself, its own properties, by their injection keys.
    const { provides } = wrapper.vm.$ as unknown as { provides: Record<symbol, () => unknown> };
    for (const key of Object.getOwnPropertySymbols(provides)) {
      expect({ key: key.description, service: provides[key]() }).toEqual({ key: key.description, service: expect.any(Object) });
    }
  });
});
