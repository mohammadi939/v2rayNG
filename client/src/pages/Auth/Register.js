import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../contexts/AuthContext';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const Register = () => {
  const { register: registerUser, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch('password');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    const result = await registerUser(data);
    setIsSubmitting(false);
    
    if (result.success) {
      navigate('/dashboard', { replace: true });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-primary-100">
            <UserPlus className="h-6 w-6 text-primary-600" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            ایجاد حساب کاربری
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            سیستم مدیریت تعمیرات معدن
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="firstName" className="form-label">
                  نام
                </label>
                <input
                  {...register('firstName', {
                    required: 'نام الزامی است',
                    minLength: {
                      value: 2,
                      message: 'نام باید حداقل 2 کاراکتر باشد'
                    }
                  })}
                  type="text"
                  className={`form-input ${errors.firstName ? 'border-red-500' : ''}`}
                  placeholder="نام"
                />
                {errors.firstName && (
                  <p className="form-error">{errors.firstName.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="lastName" className="form-label">
                  نام خانوادگی
                </label>
                <input
                  {...register('lastName', {
                    required: 'نام خانوادگی الزامی است',
                    minLength: {
                      value: 2,
                      message: 'نام خانوادگی باید حداقل 2 کاراکتر باشد'
                    }
                  })}
                  type="text"
                  className={`form-input ${errors.lastName ? 'border-red-500' : ''}`}
                  placeholder="نام خانوادگی"
                />
                {errors.lastName && (
                  <p className="form-error">{errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="username" className="form-label">
                نام کاربری
              </label>
              <input
                {...register('username', {
                  required: 'نام کاربری الزامی است',
                  minLength: {
                    value: 3,
                    message: 'نام کاربری باید حداقل 3 کاراکتر باشد'
                  }
                })}
                type="text"
                className={`form-input ${errors.username ? 'border-red-500' : ''}`}
                placeholder="نام کاربری"
              />
              {errors.username && (
                <p className="form-error">{errors.username.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="form-label">
                آدرس ایمیل
              </label>
              <input
                {...register('email', {
                  required: 'ایمیل الزامی است',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'فرمت ایمیل نامعتبر است'
                  }
                })}
                type="email"
                autoComplete="email"
                className={`form-input ${errors.email ? 'border-red-500' : ''}`}
                placeholder="ایمیل خود را وارد کنید"
              />
              {errors.email && (
                <p className="form-error">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="role" className="form-label">
                نقش کاربری
              </label>
              <select
                {...register('role', {
                  required: 'نقش کاربری الزامی است'
                })}
                className={`form-select ${errors.role ? 'border-red-500' : ''}`}
              >
                <option value="">انتخاب کنید</option>
                <option value="operator">اپراتور</option>
                <option value="technician">تکنسین</option>
                <option value="supervisor">سرپرست</option>
                <option value="admin">مدیر سیستم</option>
              </select>
              {errors.role && (
                <p className="form-error">{errors.role.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="department" className="form-label">
                بخش (اختیاری)
              </label>
              <input
                {...register('department')}
                type="text"
                className="form-input"
                placeholder="بخش کاری"
              />
            </div>

            <div>
              <label htmlFor="phoneNumber" className="form-label">
                شماره تلفن (اختیاری)
              </label>
              <input
                {...register('phoneNumber')}
                type="tel"
                className="form-input"
                placeholder="شماره تلفن"
              />
            </div>

            <div>
              <label htmlFor="password" className="form-label">
                رمز عبور
              </label>
              <div className="relative">
                <input
                  {...register('password', {
                    required: 'رمز عبور الزامی است',
                    minLength: {
                      value: 6,
                      message: 'رمز عبور باید حداقل 6 کاراکتر باشد'
                    }
                  })}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`form-input pr-10 ${errors.password ? 'border-red-500' : ''}`}
                  placeholder="رمز عبور خود را وارد کنید"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 left-0 pl-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="form-error">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="confirmPassword" className="form-label">
                تأیید رمز عبور
              </label>
              <input
                {...register('confirmPassword', {
                  required: 'تأیید رمز عبور الزامی است',
                  validate: value => value === password || 'رمز عبور و تأیید آن مطابقت ندارند'
                })}
                type="password"
                autoComplete="new-password"
                className={`form-input ${errors.confirmPassword ? 'border-red-500' : ''}`}
                placeholder="رمز عبور را مجدداً وارد کنید"
              />
              {errors.confirmPassword && (
                <p className="form-error">{errors.confirmPassword.message}</p>
              )}
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <LoadingSpinner size="sm" />
              ) : (
                'ثبت‌نام'
              )}
            </button>
          </div>

          <div className="text-center">
            <span className="text-sm text-gray-600">
              قبلاً حساب کاربری دارید؟{' '}
              <Link
                to="/login"
                className="font-medium text-primary-600 hover:text-primary-500"
              >
                وارد شوید
              </Link>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;