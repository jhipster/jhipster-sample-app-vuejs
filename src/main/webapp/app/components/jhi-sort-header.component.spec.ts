import { describe, expect, it } from 'vitest';

import { shallowMount } from '@vue/test-utils';

import JhiSortHeader from './jhi-sort-header.vue';

const global = { stubs: { 'font-awesome-icon': true } };

describe('JhiSortHeader', () => {
  it('should sort by its field with a button', async () => {
    const wrapper = shallowMount(JhiSortHeader, { global, props: { fieldName: 'name' }, slots: { default: 'Name' } });

    await wrapper.find('button').trigger('click');

    expect(wrapper.find('button').attributes('type')).toBe('button');
    expect(wrapper.find('button').text()).toContain('Name');
    expect(wrapper.emitted('sort')).toEqual([['name']]);
  });

  it('should tell the order of the sorted column', () => {
    const ariaSort = (props: Record<string, unknown>) =>
      shallowMount(JhiSortHeader, { global, props: { fieldName: 'name', ...props } }).attributes('aria-sort');

    expect([
      ariaSort({ currentOrder: 'name' }),
      ariaSort({ currentOrder: 'name', reverse: true }),
      ariaSort({ currentOrder: 'id' }),
    ]).toEqual(['ascending', 'descending', undefined]);
  });
});
