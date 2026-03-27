import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import Input  from '../../components/common/Input';
import Button from '../../components/common/Button';
import { ErrorAlert } from '../../components/common/Loader';

function RegisterPage() {
  const { register: registerUser, loading, error, clearError } = useAuthStore();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);

  const onSubmit = async (data) => {
    clearError();
    const ok = await registerUser(data);
    if (ok) { setSuccess(true); setTimeout(() => navigate('/login'), 1500); }
  };

  return (
    <div className="min-h-[100dvh] bg-white flex items-center justify-center
                    px-4 xs:px-5 py-8 overflow-x-hidden">
      <div className="w-full max-w-[min(440px,100%)]">

        <div className="text-center mb-6 sm:mb-8">
          <h1 className="font-heading text-fluid-5xl text-primary tracking-widest">CIVILITY</h1>
          <p className="text-fluid-sm text-gray-400 mt-1">AI Moderation Platform</p>
        </div>

        <div className="card space-y-4 sm:space-y-5">
          <h2 className="font-heading text-fluid-4xl text-graphite">CREATE ACCOUNT</h2>
          <ErrorAlert message={error} />
          {success && (
            <div className="bg-palePurple text-primary text-fluid-sm rounded-lg px-4 py-3">
              Account created! Redirecting to login...
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input
              label="Username"
              autoComplete="username"
              placeholder="yourname"
              error={errors.username?.message}
              {...register('username', { required: 'Username is required' })}
            />
            <Input
              label="Email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register('email', { required: 'Email is required' })}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="Min 8 characters"
              error={errors.password?.message}
              hint="At least 8 characters"
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'Minimum 8 characters' },
              })}
            />
            <Button type="submit" loading={loading} fullWidth>Create Account</Button>
          </form>

          <p className="text-fluid-sm text-center text-gray-400">
            Have an account?{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
