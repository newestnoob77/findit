import { useEffect, useState } from 'react';
import { Link, router } from 'expo-router';
import { View } from 'react-native';
import { api } from './api';
import { useSession } from './session';
import { isEmail, signupErrors } from './signupErrors';
import { Btn, ErrorText, Field, H1, Muted, Screen, T, TopBar } from './ui';
import { C } from './theme';

export default function AuthForm({ mode }) {
  const signup = mode === 'signup';
  const { setUser } = useSession();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState({}); // fields the person has filled in and moved on from
  const [submitted, setSubmitted] = useState(false);
  const [taken, setTaken] = useState({}); // answers so far, by email, so no email is looked up twice
  const email = form.email.trim().toLowerCase();

  useEffect(() => {
    if (!signup || !isEmail(email) || email in taken) return;
    const timer = setTimeout(() => {
      // No answer is fine: sign-up itself refuses a used email.
      api('/auth/check-email', { email }).then((r) => setTaken((t) => ({ ...t, [email]: r.taken })), () => {});
    }, 600);
    return () => clearTimeout(timer);
  }, [email, signup]);

  const errors = signup ? signupErrors(form) : {};
  if (taken[email]) errors.email = 'An account with this email already exists';
  const invalid = Object.values(errors).some(Boolean);
  // These two speak up while typing; the rest wait until the person leaves the field or presses Sign up.
  const live = { email: taken[email], confirmPassword: !form.password.startsWith(form.confirmPassword) };
  const field = (k) => ({
    value: form[k],
    onChangeText: (v) => setForm((f) => ({ ...f, [k]: v })),
    onBlur: () => form[k] && setLeft((l) => ({ ...l, [k]: true })),
    error: (submitted || left[k] || live[k]) && errors[k],
  });

  async function submit() {
    setSubmitted(true);
    setError('');
    if (invalid) return;
    const { confirmPassword, ...data } = form;
    const body = signup ? data : { email: data.email, password: data.password };
    setBusy(true);
    try {
      setUser((await api(`/auth/${mode}`, body)).user); // the layout's guard moves on from here
    } catch (err) {
      if (signup && err.status === 409) setTaken((t) => ({ ...t, [email]: true }));
      else setError(err.message);
      setBusy(false);
    }
  }

  return (
    <Screen>
      <TopBar onBack={() => router.replace('/welcome')} />
      <H1>{signup ? 'Create your account' : 'Sign in to findit'}</H1>
      {signup && <Field label="Full name" {...field('fullName')} autoComplete="name" maxLength={100} textContentType="name" />}
      <Field label="Email" {...field('email')} autoComplete="email" keyboardType="email-address" autoCapitalize="none" textContentType="emailAddress" />
      {signup && <Field label="Phone" {...field('phone')} autoComplete="tel" keyboardType="phone-pad" />}
      <Field label="Password" {...field('password')} secureTextEntry
        autoComplete={signup ? 'new-password' : 'current-password'} onSubmitEditing={signup ? undefined : submit} />
      {signup && <Field label="Confirm password" {...field('confirmPassword')} secureTextEntry autoComplete="new-password" onSubmitEditing={submit}
        note={form.confirmPassword && !errors.confirmPassword ? 'Passwords match' : ''} />}
      <ErrorText>{submitted && invalid ? 'Check the fields above' : error}</ErrorText>
      <Btn title={busy ? 'Please wait…' : signup ? 'Sign up' : 'Sign in'} onPress={submit} disabled={busy} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Muted>{signup ? 'Already have an account? ' : 'New to findit? '}</Muted>
        <Link href={signup ? '/signin' : '/signup'} replace>
          <T w="semibold" style={{ color: C.brandInk, fontSize: 14 }}>{signup ? 'Sign in' : 'Create an account'}</T>
        </Link>
      </View>
    </Screen>
  );
}
