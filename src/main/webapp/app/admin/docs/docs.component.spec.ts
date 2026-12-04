import { describe, expect, it } from 'vitest';

import { shallowMount } from '@vue/test-utils';

import Docs from './docs.vue';

describe('Docs Component', () => {
  it('should show the API documentation', () => {
    // WHEN
    const wrapper = shallowMount(Docs);

    // THEN
    expect(wrapper.find('iframe').attributes('src')).toBe('/swagger-ui/index.html');
  });
});
