import React from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import Input  from '../../components/common/Input';
import Button from '../../components/common/Button';
import { ErrorAlert } from '../../components/common/Loader';

function LoginPage() {
  const { login, loading, error, clearError } = useAuthStore();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = (data) => { clearError(); login(data); };

  return (
    <div className="min-h-[100dvh] bg-white flex items-center justify-center
                    px-4 xs:px-5 py-8 overflow-x-hidden">
      <div className="w-full max-w-[min(440px,100%)]">

        {/* Brand */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="font-heading text-fluid-5xl text-primary tracking-widest">CIVILITY</h1>
          <p className="text-fluid-sm text-gray-400 mt-1">AI Moderation Platform</p>
        </div>

        {/* Card */}
        <div className="card space-y-4 sm:space-y-5">
          <h2 className="font-heading text-fluid-4xl text-graphite">SIGN IN</h2>
          <ErrorAlert message={error} />

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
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
              autoComplete="current-password"
              placeholder="••••••••"
              error={errors.password?.message}
              {...register('password', { required: 'Password is required' })}
            />
            <Button type="submit" loading={loading} fullWidth>Sign In</Button>
          </form>

          <p className="text-fluid-sm text-center text-gray-400">
            No account?{' '}
            <Link to="/register" className="text-primary font-semibold hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
