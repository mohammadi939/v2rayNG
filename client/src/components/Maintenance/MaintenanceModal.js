import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import { X } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import LoadingSpinner from '../UI/LoadingSpinner';

const MaintenanceModal = ({ equipmentId, maintenance, onClose }) => {
  const queryClient = useQueryClient();
  const isEditing = !!maintenance;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    defaultValues: maintenance || {
      equipmentId: equipmentId || '',
      typeId: '',
      title: '',
      description: '',
      priority: 'medium',
      scheduledDate: '',
      estimatedDuration: '',
      assignedTo: '',
      isEmergency: false,
    },
  });

  // Fetch maintenance types
  const { data: maintenanceTypes } = useQuery(
    'maintenance-types',
    async () => {
      const response = await axios.get('/api/maintenance/types');
      return response.data;
    }
  );

  // Fetch users for assignment
  const { data: users } = useQuery(
    'users',
    async () => {
      const response = await axios.get('/api/users?limit=1000');
      return response.data.users;
    }
  );

  // Create/Update maintenance mutation
  const mutation = useMutation(
    async (data) => {
      if (isEditing) {
        return axios.put(`/api/maintenance/${maintenance.id}`, data);
      } else {
        return axios.post('/api/maintenance', data);
      }
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('maintenance');
        queryClient.invalidateQueries('equipment');
        toast.success(
          isEditing ? 'تعمیرات با موفقیت به‌روزرسانی شد' : 'تعمیرات با موفقیت ایجاد شد'
        );
        onClose();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'خطا در ذخیره تعمیرات');
      },
    }
  );

  const onSubmit = (data) => {
    mutation.mutate(data);
  };

  useEffect(() => {
    if (maintenance) {
      reset(maintenance);
    }
  }, [maintenance, reset]);

  const priority = watch('priority');

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose} />
        
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {isEditing ? 'ویرایش تعمیرات' : 'تعمیرات جدید'}
                </h3>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">تجهیزات *</label>
                    <input
                      {...register('equipmentId', { required: 'تجهیزات الزامی است' })}
                      type="hidden"
                    />
                    <input
                      value={equipmentId ? 'تجهیزات انتخاب شده' : 'انتخاب تجهیزات'}
                      disabled
                      className="form-input bg-gray-100"
                    />
                    {errors.equipmentId && (
                      <p className="form-error">{errors.equipmentId.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="form-label">نوع تعمیرات *</label>
                    <select
                      {...register('typeId', { required: 'نوع تعمیرات الزامی است' })}
                      className={`form-select ${errors.typeId ? 'border-red-500' : ''}`}
                    >
                      <option value="">انتخاب کنید</option>
                      {maintenanceTypes?.map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.name}
                        </option>
                      ))}
                    </select>
                    {errors.typeId && (
                      <p className="form-error">{errors.typeId.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="form-label">عنوان *</label>
                  <input
                    {...register('title', { required: 'عنوان الزامی است' })}
                    type="text"
                    className={`form-input ${errors.title ? 'border-red-500' : ''}`}
                    placeholder="عنوان تعمیرات"
                  />
                  {errors.title && (
                    <p className="form-error">{errors.title.message}</p>
                  )}
                </div>

                <div>
                  <label className="form-label">توضیحات</label>
                  <textarea
                    {...register('description')}
                    rows={3}
                    className="form-textarea"
                    placeholder="توضیحات تعمیرات..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">اولویت *</label>
                    <select
                      {...register('priority', { required: 'اولویت الزامی است' })}
                      className={`form-select ${errors.priority ? 'border-red-500' : ''}`}
                    >
                      <option value="low">پایین</option>
                      <option value="medium">متوسط</option>
                      <option value="high">بالا</option>
                      <option value="urgent">فوری</option>
                    </select>
                    {errors.priority && (
                      <p className="form-error">{errors.priority.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="form-label">تاریخ برنامه‌ریزی</label>
                    <input
                      {...register('scheduledDate')}
                      type="datetime-local"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">مدت زمان تخمینی (دقیقه)</label>
                    <input
                      {...register('estimatedDuration', {
                        min: { value: 0, message: 'مدت زمان نمی‌تواند منفی باشد' }
                      })}
                      type="number"
                      className={`form-input ${errors.estimatedDuration ? 'border-red-500' : ''}`}
                      placeholder="0"
                    />
                    {errors.estimatedDuration && (
                      <p className="form-error">{errors.estimatedDuration.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="form-label">تخصیص به</label>
                    <select
                      {...register('assignedTo')}
                      className="form-select"
                    >
                      <option value="">بدون تخصیص</option>
                      {users?.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.firstName} {user.lastName} ({user.role})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    {...register('isEmergency')}
                    type="checkbox"
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label className="mr-2 block text-sm text-gray-900">
                    تعمیرات اضطراری
                  </label>
                </div>

                {priority === 'urgent' && (
                  <div className="bg-red-50 border border-red-200 rounded-md p-3">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="mr-3">
                        <h3 className="text-sm font-medium text-red-800">
                          تعمیرات فوری
                        </h3>
                        <div className="mt-2 text-sm text-red-700">
                          <p>این تعمیرات به عنوان فوری علامت‌گذاری شده و اولویت بالایی خواهد داشت.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={mutation.isLoading}
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {mutation.isLoading ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  isEditing ? 'به‌روزرسانی' : 'ایجاد'
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MaintenanceModal;