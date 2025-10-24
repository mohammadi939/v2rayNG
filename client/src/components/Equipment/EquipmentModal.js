import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from 'react-query';
import { X } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import LoadingSpinner from '../UI/LoadingSpinner';

const EquipmentModal = ({ equipment, onClose }) => {
  const queryClient = useQueryClient();
  const isEditing = !!equipment;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: equipment || {
      name: '',
      code: '',
      category: '',
      manufacturer: '',
      model: '',
      serialNumber: '',
      yearOfManufacture: '',
      location: '',
      status: 'operational',
      criticality: 'medium',
      operatingHours: 0,
      maintenanceInterval: 0,
      notes: '',
    },
  });

  // Create/Update equipment mutation
  const mutation = useMutation(
    async (data) => {
      if (isEditing) {
        return axios.put(`/api/equipment/${equipment.id}`, data);
      } else {
        return axios.post('/api/equipment', data);
      }
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('equipment');
        toast.success(
          isEditing ? 'تجهیزات با موفقیت به‌روزرسانی شد' : 'تجهیزات با موفقیت اضافه شد'
        );
        onClose();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'خطا در ذخیره تجهیزات');
      },
    }
  );

  const onSubmit = (data) => {
    mutation.mutate(data);
  };

  useEffect(() => {
    if (equipment) {
      reset(equipment);
    }
  }, [equipment, reset]);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose} />
        
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {isEditing ? 'ویرایش تجهیزات' : 'افزودن تجهیزات جدید'}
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
                    <label className="form-label">نام تجهیزات *</label>
                    <input
                      {...register('name', { required: 'نام تجهیزات الزامی است' })}
                      type="text"
                      className={`form-input ${errors.name ? 'border-red-500' : ''}`}
                      placeholder="نام تجهیزات"
                    />
                    {errors.name && (
                      <p className="form-error">{errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="form-label">کد تجهیزات *</label>
                    <input
                      {...register('code', { required: 'کد تجهیزات الزامی است' })}
                      type="text"
                      className={`form-input ${errors.code ? 'border-red-500' : ''}`}
                      placeholder="کد تجهیزات"
                    />
                    {errors.code && (
                      <p className="form-error">{errors.code.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">دسته‌بندی *</label>
                    <select
                      {...register('category', { required: 'دسته‌بندی الزامی است' })}
                      className={`form-select ${errors.category ? 'border-red-500' : ''}`}
                    >
                      <option value="">انتخاب کنید</option>
                      <option value="excavator">حفار</option>
                      <option value="truck">کامیون</option>
                      <option value="drill">مته</option>
                      <option value="crusher">خردکن</option>
                      <option value="conveyor">نوار نقاله</option>
                      <option value="generator">ژنراتور</option>
                      <option value="pump">پمپ</option>
                      <option value="other">سایر</option>
                    </select>
                    {errors.category && (
                      <p className="form-error">{errors.category.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="form-label">اولویت *</label>
                    <select
                      {...register('criticality', { required: 'اولویت الزامی است' })}
                      className={`form-select ${errors.criticality ? 'border-red-500' : ''}`}
                    >
                      <option value="">انتخاب کنید</option>
                      <option value="low">پایین</option>
                      <option value="medium">متوسط</option>
                      <option value="high">بالا</option>
                      <option value="critical">بحرانی</option>
                    </select>
                    {errors.criticality && (
                      <p className="form-error">{errors.criticality.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">سازنده</label>
                    <input
                      {...register('manufacturer')}
                      type="text"
                      className="form-input"
                      placeholder="نام سازنده"
                    />
                  </div>

                  <div>
                    <label className="form-label">مدل</label>
                    <input
                      {...register('model')}
                      type="text"
                      className="form-input"
                      placeholder="مدل تجهیزات"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">شماره سریال</label>
                    <input
                      {...register('serialNumber')}
                      type="text"
                      className="form-input"
                      placeholder="شماره سریال"
                    />
                  </div>

                  <div>
                    <label className="form-label">سال تولید</label>
                    <input
                      {...register('yearOfManufacture', {
                        min: { value: 1900, message: 'سال تولید نامعتبر است' },
                        max: { value: new Date().getFullYear() + 1, message: 'سال تولید نامعتبر است' }
                      })}
                      type="number"
                      className={`form-input ${errors.yearOfManufacture ? 'border-red-500' : ''}`}
                      placeholder="سال تولید"
                    />
                    {errors.yearOfManufacture && (
                      <p className="form-error">{errors.yearOfManufacture.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="form-label">مکان</label>
                  <input
                    {...register('location')}
                    type="text"
                    className="form-input"
                    placeholder="مکان تجهیزات"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">وضعیت</label>
                    <select
                      {...register('status')}
                      className="form-select"
                    >
                      <option value="operational">عملیاتی</option>
                      <option value="maintenance">در تعمیر</option>
                      <option value="out_of_service">خارج از سرویس</option>
                      <option value="retired">بازنشسته</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label">ساعات کارکرد</label>
                    <input
                      {...register('operatingHours', {
                        min: { value: 0, message: 'ساعات کارکرد نمی‌تواند منفی باشد' }
                      })}
                      type="number"
                      className={`form-input ${errors.operatingHours ? 'border-red-500' : ''}`}
                      placeholder="0"
                    />
                    {errors.operatingHours && (
                      <p className="form-error">{errors.operatingHours.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="form-label">بازه تعمیرات (ساعت)</label>
                  <input
                    {...register('maintenanceInterval', {
                      min: { value: 0, message: 'بازه تعمیرات نمی‌تواند منفی باشد' }
                    })}
                    type="number"
                    className={`form-input ${errors.maintenanceInterval ? 'border-red-500' : ''}`}
                    placeholder="0"
                  />
                  {errors.maintenanceInterval && (
                    <p className="form-error">{errors.maintenanceInterval.message}</p>
                  )}
                </div>

                <div>
                  <label className="form-label">یادداشت‌ها</label>
                  <textarea
                    {...register('notes')}
                    rows={3}
                    className="form-textarea"
                    placeholder="یادداشت‌های اضافی..."
                  />
                </div>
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

export default EquipmentModal;