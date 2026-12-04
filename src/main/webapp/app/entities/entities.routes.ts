const Entities = () => import('@/entities/entities.vue');

const BankAccountMySuffix = () => import('@/entities/test-root/bank-account-my-suffix/bank-account-my-suffix.vue');
const BankAccountMySuffixUpdate = () => import('@/entities/test-root/bank-account-my-suffix/bank-account-my-suffix-update.vue');
const BankAccountMySuffixDetails = () => import('@/entities/test-root/bank-account-my-suffix/bank-account-my-suffix-details.vue');

const Label = () => import('@/entities/test-root/label/label.vue');
const LabelUpdate = () => import('@/entities/test-root/label/label-update.vue');
const LabelDetails = () => import('@/entities/test-root/label/label-details.vue');

const Operation = () => import('@/entities/test-root/operation/operation.vue');
const OperationUpdate = () => import('@/entities/test-root/operation/operation-update.vue');
const OperationDetails = () => import('@/entities/test-root/operation/operation-details.vue');

const UserManagement = () => import('@/entities/admin/user-management/user-management.vue');
const UserManagementUpdate = () => import('@/entities/admin/user-management/user-management-update.vue');
const UserManagementDetails = () => import('@/entities/admin/user-management/user-management-details.vue');

const Authority = () => import('@/entities/admin/authority/authority.vue');
const AuthorityUpdate = () => import('@/entities/admin/authority/authority-update.vue');
const AuthorityDetails = () => import('@/entities/admin/authority/authority-details.vue');

// jhipster-needle-add-entity-to-router-import - JHipster will import entities to the router here

export default {
  path: '/',
  component: Entities,
  children: [
    {
      path: 'bank-account-my-suffix',
      name: 'BankAccountMySuffix',
      component: BankAccountMySuffix,
      meta: { authorities: ['ROLE_USER'] },
    },
    {
      path: 'bank-account-my-suffix/new',
      name: 'BankAccountMySuffixCreate',
      component: BankAccountMySuffixUpdate,
      meta: { authorities: ['ROLE_USER'] },
    },
    {
      path: 'bank-account-my-suffix/:bankAccountId/edit',
      name: 'BankAccountMySuffixEdit',
      component: BankAccountMySuffixUpdate,
      meta: { authorities: ['ROLE_USER'] },
    },
    {
      path: 'bank-account-my-suffix/:bankAccountId/view',
      name: 'BankAccountMySuffixView',
      component: BankAccountMySuffixDetails,
      meta: { authorities: ['ROLE_USER'] },
    },
    {
      path: 'label',
      name: 'Label',
      component: Label,
      meta: { authorities: ['ROLE_USER'] },
    },
    {
      path: 'label/new',
      name: 'LabelCreate',
      component: LabelUpdate,
      meta: { authorities: ['ROLE_USER'] },
    },
    {
      path: 'label/:labelId/edit',
      name: 'LabelEdit',
      component: LabelUpdate,
      meta: { authorities: ['ROLE_USER'] },
    },
    {
      path: 'label/:labelId/view',
      name: 'LabelView',
      component: LabelDetails,
      meta: { authorities: ['ROLE_USER'] },
    },
    {
      path: 'operation',
      name: 'Operation',
      component: Operation,
      meta: { authorities: ['ROLE_USER'] },
    },
    {
      path: 'operation/new',
      name: 'OperationCreate',
      component: OperationUpdate,
      meta: { authorities: ['ROLE_USER'] },
    },
    {
      path: 'operation/:operationId/edit',
      name: 'OperationEdit',
      component: OperationUpdate,
      meta: { authorities: ['ROLE_USER'] },
    },
    {
      path: 'operation/:operationId/view',
      name: 'OperationView',
      component: OperationDetails,
      meta: { authorities: ['ROLE_USER'] },
    },
    {
      path: 'admin/user-management',
      name: 'UserManagement',
      component: UserManagement,
      meta: { authorities: ['ROLE_ADMIN'] },
    },
    {
      path: 'admin/user-management/new',
      name: 'UserManagementCreate',
      component: UserManagementUpdate,
      meta: { authorities: ['ROLE_ADMIN'] },
    },
    {
      path: 'admin/user-management/:userManagementId/edit',
      name: 'UserManagementEdit',
      component: UserManagementUpdate,
      meta: { authorities: ['ROLE_ADMIN'] },
    },
    {
      path: 'admin/user-management/:userManagementId/view',
      name: 'UserManagementView',
      component: UserManagementDetails,
      meta: { authorities: ['ROLE_ADMIN'] },
    },
    {
      path: 'admin/authority',
      name: 'Authority',
      component: Authority,
      meta: { authorities: ['ROLE_ADMIN'] },
    },
    {
      path: 'admin/authority/new',
      name: 'AuthorityCreate',
      component: AuthorityUpdate,
      meta: { authorities: ['ROLE_ADMIN'] },
    },
    {
      path: 'admin/authority/:authorityId/edit',
      name: 'AuthorityEdit',
      component: AuthorityUpdate,
      meta: { authorities: ['ROLE_ADMIN'] },
    },
    {
      path: 'admin/authority/:authorityId/view',
      name: 'AuthorityView',
      component: AuthorityDetails,
      meta: { authorities: ['ROLE_ADMIN'] },
    },
    // jhipster-needle-add-entity-to-router - JHipster will add entities to the router here
  ],
};
