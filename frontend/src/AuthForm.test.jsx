import { act, fireEvent, render, screen } from '@testing-library/react-native';
import AuthForm from './AuthForm';
import { api } from './api';

const mockSetUser = jest.fn();
jest.mock('./api', () => ({ api: jest.fn() }));
jest.mock('./session', () => ({ useSession: () => ({ setUser: mockSetUser }) }));
jest.mock('expo-router', () => ({ Link: ({ children }) => children, router: { replace: jest.fn() } }));

const TAKEN = 'An account with this email already exists';
const type = (label, text) => fireEvent.changeText(screen.getByLabelText(label), text);
const wait = (ms) => act(async () => { await jest.advanceTimersByTimeAsync(ms); });
const checks = () => api.mock.calls.filter(([path]) => path === '/auth/check-email').map(([, body]) => body.email);

beforeEach(() => { jest.useFakeTimers(); jest.clearAllMocks(); api.mockResolvedValue({ taken: false }); });
afterEach(() => jest.useRealTimers());

async function fill(over = {}) {
  const v = { 'Full name': 'Anu', Email: 'anu@example.com', Phone: '98765 43210', Password: 'walking-kochi', 'Confirm password': 'walking-kochi', ...over };
  for (const [label, text] of Object.entries(v)) await type(label, text);
}

test('looks an email up once, after typing stops, and shows that it is used', async () => {
  api.mockResolvedValue({ taken: true });
  await render(<AuthForm mode="signup" />);
  for (const text of ['anu', 'anu@example.c', 'anu@example.co', 'Anu@example.com']) { await type('Email', text); await wait(200); }
  expect(checks()).toEqual([]);
  await wait(600);
  expect(checks()).toEqual(['anu@example.com']);
  expect(screen.getByText(TAKEN)).toBeTruthy();

  await type('Email', 'anu@example.co');
  expect(screen.queryByText(TAKEN)).toBeNull();
  await type('Email', 'anu@example.com'); // already answered: shown at once, no second call
  expect(screen.getByText(TAKEN)).toBeTruthy();
  await wait(1000);
  expect(checks()).toEqual(['anu@example.com']);
});

test('compares the passwords while typing', async () => {
  await render(<AuthForm mode="signup" />);
  await type('Password', 'walking-kochi');
  await type('Confirm password', 'walking');
  expect(screen.queryByText('Passwords do not match')).toBeNull(); // right so far
  await type('Confirm password', 'walkinh');
  expect(screen.getByText('Passwords do not match')).toBeTruthy();
  await type('Confirm password', 'walking-kochi');
  expect(screen.queryByText('Passwords do not match')).toBeNull();
  expect(screen.getByText('Passwords match')).toBeTruthy();
  await type('Password', 'walking-kochi-2'); // changing the first one counts too
  await fireEvent(screen.getByLabelText('Confirm password'), 'blur');
  expect(screen.getByText('Passwords do not match')).toBeTruthy();
});

test('sign-up needs a phone number and does not call the server without one', async () => {
  await render(<AuthForm mode="signup" />);
  await fill({ Phone: '' });
  await fireEvent.press(screen.getByRole('button', { name: 'Sign up' }));
  expect(screen.getByText('Enter your phone number')).toBeTruthy();
  expect(api).not.toHaveBeenCalledWith('/auth/signup', expect.anything());

  await type('Phone', '98765 43210');
  await fireEvent.press(screen.getByRole('button', { name: 'Sign up' }));
  expect(api).toHaveBeenCalledWith('/auth/signup', { fullName: 'Anu', email: 'anu@example.com', phone: '98765 43210', password: 'walking-kochi' });
});

test('if the lookup fails, sign-up still works and puts its own answer on the email field', async () => {
  api.mockImplementation(async (path) => { throw Object.assign(new Error(path === '/auth/signup' ? TAKEN : 'Too many attempts'), { status: path === '/auth/signup' ? 409 : 429 }); });
  await render(<AuthForm mode="signup" />);
  await fill();
  await wait(1000);
  expect(screen.queryByText('Too many attempts')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Sign up' }));
  expect(screen.getByText(TAKEN)).toBeTruthy();
  expect(mockSetUser).not.toHaveBeenCalled();
});

test('sign-in never looks emails up', async () => {
  await render(<AuthForm mode="signin" />);
  await type('Email', 'anu@example.com');
  await wait(1000);
  expect(api).not.toHaveBeenCalled();
});
