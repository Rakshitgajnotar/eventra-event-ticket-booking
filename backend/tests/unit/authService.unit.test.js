const authService = require('../../services/authService');
const User = require('../../models/User');

describe('authService unit tests', () => {
  it('registers user with hashed password and default user role', async () => {
    const result = await authService.registerUser({
      name: 'Unit Tester',
      email: 'UNIT@EVENTRA.IO',
      password: 'Password123',
    });

    expect(result.user.email).toBe('unit@eventra.io');
    expect(result.user.role).toBe('user');
    expect(result.token).toBeDefined();

    const stored = await User.findById(result.user.id).select('+password');
    expect(stored.password).not.toBe('Password123');
  });

  it('throws 409 on duplicate registration and 401 on invalid login', async () => {
    await authService.registerUser({
      name: 'First',
      email: 'first@eventra.io',
      password: 'Password123',
    });

    await expect(
      authService.registerUser({
        name: 'Second',
        email: 'first@eventra.io',
        password: 'Password123',
      })
    ).rejects.toMatchObject({ statusCode: 409 });

    await expect(
      authService.loginUser({
        email: 'first@eventra.io',
        password: 'WrongPassword',
      })
    ).rejects.toMatchObject({ statusCode: 401 });
  });
});
