export const users = {
  standard: { username: 'standard_user', password: 'secret_sauce' },
  lockedOut: { username: 'locked_out_user', password: 'secret_sauce' },
  invalid: { username: 'wrong_user', password: 'wrong_pass' },
} as const;

export const checkoutInfo = {
  firstName: 'Sunil',
  lastName: 'Mahato',
  postalCode: '122001',
} as const;
