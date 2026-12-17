import { fireEvent, render, screen } from '@testing-library/react-native';
import '@/i18n';
import { Button, OtpInput, StatusPill } from '@/components/ui';

describe('Button', () => {
  it('calls onPress when tapped', async () => {
    const onPress = jest.fn();
    await render(<Button label="Apply" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Apply' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('ignores taps while loading, so nothing is submitted twice', async () => {
    const onPress = jest.fn();
    await render(<Button label="Apply" onPress={onPress} loading />);
    await fireEvent.press(screen.getByRole('button', { name: 'Apply' }));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('OtpInput', () => {
  it('keeps digits only and reports a finished code once', async () => {
    const onChange = jest.fn();
    const onComplete = jest.fn();
    await render(<OtpInput value="" onChange={onChange} onComplete={onComplete} />);
    await fireEvent.changeText(screen.getByLabelText('6-digit code'), '12 34-56789');
    expect(onChange).toHaveBeenCalledWith('123456');
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith('123456');
  });
});

it('StatusPill shows the translated status', async () => {
  await render(<StatusPill status="onTheWay" />);
  expect(screen.getByText('On the way')).toBeTruthy();
});
