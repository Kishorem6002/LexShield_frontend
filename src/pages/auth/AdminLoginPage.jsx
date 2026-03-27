import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { HiShieldCheck } from 'react-icons/hi';
import useAuthStore from '../../store/authStore';
import Input  from '../../components/common/Input';
import Button from '../../components/common/Button';
import { ErrorAlert } from '../../components/common/Loader';

function AdminLoginPage() {
  const { adminLogin, loading, error, clearError, isAuthenticated, initialized, user } = useAuthStore();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const navigate = useNavigate();

  useEffect(() => {
    if (initialized && isAuthenticated && user?.is_admin) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [initialized, isAuthenticated, user, navigate]);

  const onSubmit = async (data) => {
    clearError();
    await adminLogin(data);
  };

  return (
    <div className="min-h-[100dvh] bg-white flex items-center justify-center px-4 xs:px-5 py-8">
      <div className="w-full max-w-[min(440px,100%)]">

        {/* Brand */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl
                          bg-brand-gradient mb-3 shadow-md">
            <HiShieldCheck className="w-7 h-7 text-white" />
          </div>
          <h1 className="font-heading text-fluid-5xl text-primary tracking-widest">CIVILITY</h1>
          <p className="text-fluid-sm text-gray-400 mt-1">Admin Portal</p>
        </div>

        {/* Card */}
        <div className="card space-y-4 sm:space-y-5">
          <div>
            <h2 className="font-heading text-fluid-4xl text-graphite">ADMIN SIGN IN</h2>
            <p className="text-fluid-xs text-gray-400 mt-1">Restricted access — admin credentials only</p>
          </div>

          <ErrorAlert message={error} />

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input
              label="Email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="admin@example.com"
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
            <Button type="submit" loading={loading} fullWidth>
              <HiShieldCheck className="w-4 h-4" />
              Sign In to Admin Portal
            </Button>
          </form>

          <p className="text-fluid-sm text-center text-gray-400">
            Not an admin?{' '}
            <a href="/login" className="text-primary font-semibold hover:underline">
              Go to user login
            </a>
          </p>
        </div>

      </div>
    </div>
  );
}

export default AdminLoginPage;
