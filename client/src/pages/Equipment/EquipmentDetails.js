import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  ArrowRight, 
  Settings, 
  Wrench, 
  Calendar, 
  Clock, 
  DollarSign,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Edit,
  Plus
} from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import MaintenanceModal from '../../components/Maintenance/MaintenanceModal';
import toast from 'react-hot-toast';

const EquipmentDetails = () => {
  const { id } = useParams();
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);
  const queryClient = useQueryClient();

  // Fetch equipment details
  const { data: equipment, isLoading, error } = useQuery(
    ['equipment', id],
    async () => {
      const response = await axios.get(`/api/equipment/${id}`);
      return response.data;
    }
  );

  // Fetch equipment statistics
  const { data: statistics } = useQuery(
    ['equipment-statistics', id],
    async () => {
      const response = await axios.get(`/api/equipment/${id}/statistics`);
      return response.data;
    }
  );

  // Fetch maintenance history
  const { data: maintenanceHistory } = useQuery(
    ['equipment-maintenance', id],
    async () => {
      const response = await axios.get(`/api/equipment/${id}/maintenance`);
      return response.data;
    }
  );

  // Update equipment status mutation
  const updateStatusMutation = useMutation(
    async (status) => {
      await axios.put(`/api/equipment/${id}`, { status });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['equipment', id]);
        toast.success('وضعیت تجهیزات به‌روزرسانی شد');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'خطا در به‌روزرسانی وضعیت');
      },
    }
  );

  const getStatusBadge = (status) => {
    const statusConfig = {
      operational: { label: 'عملیاتی', className: 'badge-success', icon: CheckCircle },
      maintenance: { label: 'در تعمیر', className: 'badge-warning', icon: Wrench },
      out_of_service: { label: 'خارج از سرویس', className: 'badge-danger', icon: XCircle },
      retired: { label: 'بازنشسته', className: 'badge-secondary', icon: Settings },
    };
    
    const config = statusConfig[status] || { label: 'نامشخص', className: 'badge-secondary', icon: Settings };
    const Icon = config.icon;
    
    return (
      <span className={`badge ${config.className} flex items-center`}>
        <Icon className="h-3 w-3 ml-1" />
        {config.label}
      </span>
    );
  };

  const getCriticalityBadge = (criticality) => {
    const criticalityConfig = {
      low: { label: 'پایین', className: 'badge-primary' },
      medium: { label: 'متوسط', className: 'badge-warning' },
      high: { label: 'بالا', className: 'badge-danger' },
      critical: { label: 'بحرانی', className: 'badge-danger' },
    };
    
    const config = criticalityConfig[criticality] || { label: 'نامشخص', className: 'badge-secondary' };
    return <span className={`badge ${config.className}`}>{config.label}</span>;
  };

  const getCategoryIcon = (category) => {
    const iconMap = {
      excavator: '🚜',
      truck: '🚛',
      drill: '⛏️',
      crusher: '🔨',
      conveyor: '📦',
      generator: '⚡',
      pump: '💧',
      other: '🔧',
    };
    return iconMap[category] || '🔧';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <XCircle className="mx-auto h-12 w-12 text-red-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">خطا در بارگذاری</h3>
        <p className="mt-1 text-sm text-gray-500">
          {error.response?.data?.message || 'خطا در دریافت اطلاعات تجهیزات'}
        </p>
        <div className="mt-6">
          <Link to="/equipment" className="btn btn-primary">
            بازگشت به لیست تجهیزات
          </Link>
        </div>
      </div>
    );
  }

  if (!equipment) {
    return (
      <div className="text-center py-12">
        <Settings className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">تجهیزات یافت نشد</h3>
        <p className="mt-1 text-sm text-gray-500">
          تجهیزات مورد نظر یافت نشد
        </p>
        <div className="mt-6">
          <Link to="/equipment" className="btn btn-primary">
            بازگشت به لیست تجهیزات
          </Link>
        </div>
      </div>
    );
  }

  const maintenanceRecords = maintenanceHistory?.maintenanceRecords || [];
  const stats = statistics || {};

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex" aria-label="Breadcrumb">
        <ol className="flex items-center space-x-4 space-x-reverse">
          <li>
            <Link to="/equipment" className="text-gray-400 hover:text-gray-500">
              تجهیزات
            </Link>
          </li>
          <li>
            <ArrowRight className="flex-shrink-0 h-5 w-5 text-gray-400" />
          </li>
          <li>
            <span className="text-gray-500 font-medium">{equipment.name}</span>
          </li>
        </ol>
      </nav>

      {/* Equipment Header */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <span className="text-4xl ml-4">
                {getCategoryIcon(equipment.category)}
              </span>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{equipment.name}</h1>
                <p className="text-sm text-gray-500">
                  کد: {equipment.code} | {equipment.manufacturer} {equipment.model}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3 space-x-reverse">
              {getStatusBadge(equipment.status)}
              {getCriticalityBadge(equipment.criticality)}
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
              <div className="mr-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    ساعات کارکرد
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {equipment.operatingHours?.toLocaleString() || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Wrench className="h-6 w-6 text-green-600" />
              </div>
              <div className="mr-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    تعمیرات تکمیل شده
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {stats.completedMaintenance || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div className="mr-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">
                  تعمیرات معوق
                </dt>
                <dd className="text-lg font-medium text-gray-900">
                  {stats.overdueMaintenance || 0}
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <DollarSign className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="mr-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    هزینه کل تعمیرات
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {stats.totalCost?.toLocaleString() || 0} ریال
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Equipment Details and Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Equipment Information */}
        <div className="lg:col-span-2">
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                اطلاعات تجهیزات
              </h3>
              <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-gray-500">دسته‌بندی</dt>
                  <dd className="mt-1 text-sm text-gray-900 capitalize">
                    {equipment.category === 'excavator' && 'حفار'}
                    {equipment.category === 'truck' && 'کامیون'}
                    {equipment.category === 'drill' && 'مته'}
                    {equipment.category === 'crusher' && 'خردکن'}
                    {equipment.category === 'conveyor' && 'نوار نقاله'}
                    {equipment.category === 'generator' && 'ژنراتور'}
                    {equipment.category === 'pump' && 'پمپ'}
                    {equipment.category === 'other' && 'سایر'}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">شماره سریال</dt>
                  <dd className="mt-1 text-sm text-gray-900">{equipment.serialNumber || 'نامشخص'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">سال تولید</dt>
                  <dd className="mt-1 text-sm text-gray-900">{equipment.yearOfManufacture || 'نامشخص'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">مکان</dt>
                  <dd className="mt-1 text-sm text-gray-900">{equipment.location || 'نامشخص'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">آخرین تعمیرات</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {equipment.lastMaintenanceDate 
                      ? new Date(equipment.lastMaintenanceDate).toLocaleDateString('fa-IR')
                      : 'هیچ'
                    }
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">تعمیرات بعدی</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {equipment.nextMaintenanceDate 
                      ? new Date(equipment.nextMaintenanceDate).toLocaleDateString('fa-IR')
                      : 'نامشخص'
                    }
                  </dd>
                </div>
              </dl>
              {equipment.notes && (
                <div className="mt-6">
                  <dt className="text-sm font-medium text-gray-500">یادداشت‌ها</dt>
                  <dd className="mt-1 text-sm text-gray-900">{equipment.notes}</dd>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                عملیات سریع
              </h3>
              <div className="space-y-3">
                <button
                  onClick={() => setShowMaintenanceModal(true)}
                  className="w-full btn btn-primary"
                >
                  <Plus className="h-4 w-4 ml-2" />
                  تعمیرات جدید
                </button>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">تغییر وضعیت</label>
                  <select
                    value={equipment.status}
                    onChange={(e) => updateStatusMutation.mutate(e.target.value)}
                    className="form-select"
                    disabled={updateStatusMutation.isLoading}
                  >
                    <option value="operational">عملیاتی</option>
                    <option value="maintenance">در تعمیر</option>
                    <option value="out_of_service">خارج از سرویس</option>
                    <option value="retired">بازنشسته</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Maintenance Status */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                وضعیت تعمیرات
              </h3>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {stats.maintenanceStatus || 'نامشخص'}
                </div>
                <div className="text-sm text-gray-500">
                  میانگین مدت تعمیرات: {stats.avgDuration || 0} دقیقه
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Maintenance History */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              سابقه تعمیرات
            </h3>
            <Link
              to="/maintenance"
              className="text-sm text-primary-600 hover:text-primary-500"
            >
              مشاهده همه
            </Link>
          </div>
          
          {maintenanceRecords.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>تاریخ</th>
                    <th>عنوان</th>
                    <th>نوع</th>
                    <th>وضعیت</th>
                    <th>تخصیص داده شده</th>
                    <th>مدت زمان</th>
                    <th>هزینه</th>
                  </tr>
                </thead>
                <tbody>
                  {maintenanceRecords.map((record) => (
                    <tr key={record.id}>
                      <td>
                        {new Date(record.scheduledDate).toLocaleDateString('fa-IR')}
                      </td>
                      <td>
                        <Link
                          to={`/maintenance/${record.id}`}
                          className="text-primary-600 hover:text-primary-500"
                        >
                          {record.title}
                        </Link>
                      </td>
                      <td>{record.type?.name || 'نامشخص'}</td>
                      <td>
                        <span className={`badge ${
                          record.status?.name === 'تکمیل شده' ? 'badge-success' :
                          record.status?.name === 'در حال انجام' ? 'badge-warning' :
                          'badge-secondary'
                        }`}>
                          {record.status?.name || 'نامشخص'}
                        </span>
                      </td>
                      <td>
                        {record.assignedUser 
                          ? `${record.assignedUser.firstName} ${record.assignedUser.lastName}`
                          : 'بدون تخصیص'
                        }
                      </td>
                      <td>
                        {record.actualDuration 
                          ? `${record.actualDuration} دقیقه`
                          : 'نامشخص'
                        }
                      </td>
                      <td>
                        {record.cost 
                          ? `${record.cost.toLocaleString()} ریال`
                          : 'نامشخص'
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8">
              <Wrench className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">هیچ تعمیراتی یافت نشد</h3>
              <p className="mt-1 text-sm text-gray-500">
                هنوز هیچ تعمیراتی برای این تجهیزات ثبت نشده است
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Maintenance Modal */}
      {showMaintenanceModal && (
        <MaintenanceModal
          equipmentId={equipment.id}
          onClose={() => setShowMaintenanceModal(false)}
        />
      )}
    </div>
  );
};

export default EquipmentDetails;