import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, Eye, EyeOff, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '../components/Button';
import { useToast } from '../components/Toast';
import { authApi } from '../api/services';

const forgotSchema = z.object({
  email: z.string().email('Invalid email'),
});

const resetSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Password must be at least 6 characters'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type Stage = 'email' | 'reset' | 'success';

export const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const [stage, setStage] = useState<Stage>('email');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [resetToken, setResetToken] = useState(searchParams.get('token') || '');

  const {
    register: reg,
    handleSubmit,
    formState: { errors },
  } = useForm<{ email: string }>({ resolver: zodResolver(forgotSchema) });

  const {
    register: regReset,
    handleSubmit: handleResetSubmit,
    formState: { errors: resetErrors },
  } = useForm<{ token: string; password: string; confirmPassword: string }>({
    resolver: zodResolver(resetSchema),
    defaultValues: { token: resetToken, password: '', confirmPassword: '' },
  });

  const onForgotSubmit = async (data: { email: string }) => {
    try {
      const res = await authApi.forgotPassword(data);
      setEmailSubmitted(true);
      // In dev/demo the backend returns the reset token; move straight to reset stage.
      if (res.data.data?.resetToken) {
        setResetToken(res.data.data.resetToken as string);
        setStage('reset');
      } else {
        setStage('success');
      }
      toast('success', res.data.message || 'Reset instructions sent');
    } catch (error: any) {
      toast('error', error.response?.data?.message || 'Failed to send reset link');
    }
  };

  const onResetSubmit = async (data: { token: string; password: string; confirmPassword: string }) => {
    try {
      await authApi.resetPassword({ token: data.token, password: data.password });
      setStage('success');
      toast('success', 'Password reset successful. You can now log in.');
    } catch (error: any) {
      toast('error', error.response?.data?.message || 'Reset failed');
    }
  };

  if (stage === 'success') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">
              <ArrowRight className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold text-primaryText">Password reset</h1>
            <p className="text-secondaryText mt-2">
              Your password has been reset successfully. You can now sign in with your new password.
            </p>
          </div>
          <Button type="button" variant="primary" className="w-full" onClick={() => navigate('/login')}>
            Sign in
          </Button>
          <p className="mt-6 text-center text-secondaryText text-sm">
            Remember your password?{' '}
            <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    );
  }

  if (stage === 'reset') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <button
              type="button"
              onClick={() => setStage('email')}
              className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 mb-4"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <h1 className="text-2xl font-bold text-primaryText">Reset password</h1>
            <p className="text-secondaryText mt-2">
              Enter your new password below. The reset link is valid for 10 minutes.
            </p>
          </div>

          <form onSubmit={handleResetSubmit(onResetSubmit)} className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <label className="block text-sm font-medium text-primaryText">New password</label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  {...regReset('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {resetErrors.password && <p className="mt-1 text-xs text-red-600">{resetErrors.password.message}</p>}
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label className="block text-sm font-medium text-primaryText">Confirm password</label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  {...regReset('confirmPassword')}
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-10 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {resetErrors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">{resetErrors.confirmPassword.message}</p>
              )}
            </div>

            <Button type="submit" variant="primary" className="w-full">
              Reset password
            </Button>
          </form>

          <p className="mt-8 text-center text-secondaryText">
            Remember your password?{' '}
            <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    );
  }

  // Email stage
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl mx-auto mb-4">
            M
          </div>
          <h1 className="text-2xl font-bold text-primaryText">Forgot password?</h1>
          <p className="text-secondaryText mt-2">
            Enter your email and we will send you instructions to reset your password.
          </p>
        </div>

        <form onSubmit={handleSubmit(onForgotSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-primaryText mb-1">Email address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                {...reg('email')}
                type="email"
                placeholder="you@clinic.com"
                className="w-full pl-9 pr-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          {emailSubmitted && (
            <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
              Reset instructions have been sent. Check your email (or the response in dev mode) for the reset token.
            </div>
          )}

          <Button type="submit" variant="primary" className="w-full">
            Send reset link
          </Button>
        </form>

        <p className="mt-8 text-center text-secondaryText">
          Remember your password?{' '}
          <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
