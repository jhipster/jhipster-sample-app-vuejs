import { beforeEach, describe, expect, it } from 'vitest';
import { ref } from 'vue';

import { shallowMount } from '@vue/test-utils';

import { envProfilesKey } from '@/config/injection-keys';

import Ribbon from './ribbon.vue';

type RibbonComponentType = InstanceType<typeof Ribbon>;

describe('Ribbon', () => {
  let ribbon: RibbonComponentType;
  const activeProfiles = ref<string[]>([]);
  const ribbonOnProfiles = ref('');

  beforeEach(async () => {
    activeProfiles.value = [];
    ribbonOnProfiles.value = '';
    const wrapper = shallowMount(Ribbon, {
      global: {
        provide: {
          [envProfilesKey as symbol]: { activeProfiles, ribbonOnProfiles },
        },
      },
    });
    ribbon = wrapper.vm;
    await ribbon.$nextTick();
  });

  it('should not have ribbonEnabled when no data', () => {
    expect(ribbon.ribbonEnabled).toBeFalsy();
  });

  it('should have ribbonEnabled set to value of the env profiles', () => {
    const profile = 'dev';
    activeProfiles.value = ['foo', profile, 'bar'];
    ribbonOnProfiles.value = profile;
    expect(ribbon.ribbonEnabled).toBeTruthy();
  });

  it('should not have ribbonEnabled when profile not activated', () => {
    const profile = 'dev';
    activeProfiles.value = ['foo', 'bar'];
    ribbonOnProfiles.value = profile;
    expect(ribbon.ribbonEnabled).toBeFalsy();
  });
});
