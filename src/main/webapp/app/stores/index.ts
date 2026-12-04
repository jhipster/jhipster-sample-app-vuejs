import { useAccountStore as useStore } from '@/stores/account-store';
export type AccountStore = ReturnType<typeof useStore>;
export { useStore };
