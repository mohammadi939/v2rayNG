import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye,
  Settings,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import axios from 'axios';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import EquipmentModal from '../../components/Equipment/EquipmentModal';
import DeleteConfirmModal from '../../components/UI/DeleteConfirmModal';
import toast from 'react-hot-toast';

const Equipment = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(null);
  const [deleteEquipment, setDeleteEquipment] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  const queryClient = useQueryClient();

  // Fetch equipment data
  const { data, isLoading, error } = useQuery(
    ['equipment', currentPage, searchTerm, selectedCategory, selectedStatus],
    async () => {
      const params = new URLSearchParams({
        page: currentPage,
        limit: itemsPerPage,
        ...(searchTerm && { search: searchTerm }),
        ...(selectedCategory && { category: selectedCategory }),
        ...(selectedStatus && { status: selectedStatus }),
      });

      const response = await axios.get(`/api/equipment?${params}`);
      return response.data;
    }
  );

  // Delete equipment mutation
  const deleteMutation = useMutation(
    async (id) => {
      await axios.delete(`/api/equipment/${id}`);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('equipment');
        toast.success('تجهیزات با موفقیت حذف شد');
        setDeleteEquipment(null);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'خطا در حذف تجهیزات');
      },
    }
  );

  const handleEdit = (equipment) => {
    setEditingEquipment(equipment);
    setShowModal(true);
  };

  const handleDelete = (equipment) => {
    setDeleteEquipment(equipment);
  };

  const confirmDelete = () => {
    if (deleteEquipment) {
      deleteMutation.mutate(deleteEquipment.id);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      operational: { label: 'عملیاتی', className: 'badge-success' },
      maintenance: { label: 'در تعمیر', className: 'badge-warning' },
      out_of_service: { label: 'خارج از سرویس', className: 'badge-danger' },
      retired: { label: 'بازنشسته', className: 'badge-secondary' },
    };
    
    const config = statusConfig[status] || { label: 'نامشخص', className: 'badge-secondary' };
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
      </div>
    );
  }

  const equipment = data?.equipment || [];
  const pagination = data?.pagination || {};

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">تجهیزات</h1>
          <p className="mt-1 text-sm text-gray-500">
            مدیریت و نظارت بر تجهیزات معدن
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button
            onClick={() => {
              setEditingEquipment(null);
              setShowModal(true);
            }}
            className="btn btn-primary"
          >
            <Plus className="h-4 w-4 ml-2" />
            افزودن تجهیزات
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="form-label">جستجو</label>
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input pr-10"
                placeholder="جستجو در نام، کد، سازنده..."
              />
            </div>
          </div>
          
          <div>
            <label className="form-label">دسته‌بندی</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="form-select"
            >
              <option value="">همه دسته‌ها</option>
              <option value="excavator">حفار</option>
              <option value="truck">کامیون</option>
              <option value="drill">مته</option>
              <option value="crusher">خردکن</option>
              <option value="conveyor">نوار نقاله</option>
              <option value="generator">ژنراتور</option>
              <option value="pump">پمپ</option>
              <option value="other">سایر</option>
            </select>
          </div>
          
          <div>
            <label className="form-label">وضعیت</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="form-select"
            >
              <option value="">همه وضعیت‌ها</option>
              <option value="operational">عملیاتی</option>
              <option value="maintenance">در تعمیر</option>
              <option value="out_of_service">خارج از سرویس</option>
              <option value="retired">بازنشسته</option>
            </select>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('');
                setSelectedStatus('');
                setCurrentPage(1);
              }}
              className="btn btn-secondary w-full"
            >
              <Filter className="h-4 w-4 ml-2" />
              پاک کردن فیلترها
            </button>
          </div>
        </div>
      </div>

      {/* Equipment table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>تجهیزات</th>
                <th>کد</th>
                <th>دسته‌بندی</th>
                <th>وضعیت</th>
                <th>اولویت</th>
                <th>ساعات کارکرد</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {equipment.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="flex items-center">
                      <span className="text-2xl ml-3">
                        {getCategoryIcon(item.category)}
                      </span>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {item.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {item.manufacturer} {item.model}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="text-sm font-mono text-gray-900">
                      {item.code}
                    </span>
                  </td>
                  <td>
                    <span className="text-sm text-gray-900 capitalize">
                      {item.category === 'excavator' && 'حفار'}
                      {item.category === 'truck' && 'کامیون'}
                      {item.category === 'drill' && 'مته'}
                      {item.category === 'crusher' && 'خردکن'}
                      {item.category === 'conveyor' && 'نوار نقاله'}
                      {item.category === 'generator' && 'ژنراتور'}
                      {item.category === 'pump' && 'پمپ'}
                      {item.category === 'other' && 'سایر'}
                    </span>
                  </td>
                  <td>{getStatusBadge(item.status)}</td>
                  <td>{getCriticalityBadge(item.criticality)}</td>
                  <td>
                    <span className="text-sm text-gray-900">
                      {item.operatingHours?.toLocaleString() || 0} ساعت
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Link
                        to={`/equipment/${item.id}`}
                        className="text-primary-600 hover:text-primary-900"
                        title="مشاهده جزئیات"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => handleEdit(item)}
                        className="text-yellow-600 hover:text-yellow-900"
                        title="ویرایش"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item)}
                        className="text-red-600 hover:text-red-900"
                        title="حذف"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                قبلی
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, pagination.totalPages))}
                disabled={currentPage === pagination.totalPages}
                className="mr-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                بعدی
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  نمایش{' '}
                  <span className="font-medium">
                    {(currentPage - 1) * itemsPerPage + 1}
                  </span>{' '}
                  تا{' '}
                  <span className="font-medium">
                    {Math.min(currentPage * itemsPerPage, pagination.totalItems)}
                  </span>{' '}
                  از{' '}
                  <span className="font-medium">{pagination.totalItems}</span>{' '}
                  نتیجه
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    قبلی
                  </button>
                  {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                        page === currentPage
                          ? 'z-10 bg-primary-50 border-primary-500 text-primary-600'
                          : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, pagination.totalPages))}
                    disabled={currentPage === pagination.totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    بعدی
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showModal && (
        <EquipmentModal
          equipment={editingEquipment}
          onClose={() => {
            setShowModal(false);
            setEditingEquipment(null);
          }}
        />
      )}

      {deleteEquipment && (
        <DeleteConfirmModal
          title="حذف تجهیزات"
          message={`آیا مطمئن هستید که می‌خواهید تجهیزات "${deleteEquipment.name}" را حذف کنید؟`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteEquipment(null)}
          isLoading={deleteMutation.isLoading}
        />
      )}
    </div>
  );
};

export default Equipment;