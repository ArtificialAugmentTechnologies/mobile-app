import { ApiError } from '@/services/errors';
import { MOCK_OTP, mockAuthApi } from '@/services/mock/auth';

const PHONE = '9876543210';
const customer = { name: 'Arun', localityId: 'gugai', vehicleNumber: '', vehicleModel: '' };

it('signs a new number in with no profiles', async () => {
  await mockAuthApi.requestOtp(PHONE);
  const { user } = await mockAuthApi.verifyOtp(PHONE, MOCK_OTP);
  expect(user).toMatchObject({ phone: PHONE, profiles: {} });
});

it('locks after five wrong codes until a new one is requested', async () => {
  await mockAuthApi.requestOtp(PHONE);
  for (let attempt = 1; attempt <= 4; attempt++) {
    await expect(mockAuthApi.verifyOtp(PHONE, '000000')).rejects.toEqual(
      new ApiError('otp_invalid'),
    );
  }
  await expect(mockAuthApi.verifyOtp(PHONE, '000000')).rejects.toEqual(new ApiError('otp_locked'));
  await expect(mockAuthApi.verifyOtp(PHONE, MOCK_OTP)).rejects.toEqual(new ApiError('otp_locked'));

  await mockAuthApi.requestOtp(PHONE);
  await expect(mockAuthApi.verifyOtp(PHONE, MOCK_OTP)).resolves.toBeTruthy();
});

it('keeps profiles for the next sign-in', async () => {
  await mockAuthApi.requestOtp(PHONE);
  const { user } = await mockAuthApi.verifyOtp(PHONE, MOCK_OTP);
  await mockAuthApi.saveProfile(user.id, 'customer', customer);

  await mockAuthApi.requestOtp(PHONE);
  const again = await mockAuthApi.verifyOtp(PHONE, MOCK_OTP);
  expect(again.user.profiles.customer).toEqual(customer);
});
