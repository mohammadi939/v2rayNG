import React from 'react';
import { useQuery } from 'react-query';
import { 
  Settings, 
  Wrench, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  TrendingUp,
  DollarSign,
  Users
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import axios from 'axios';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const Dashboard = () => {
  // Fetch dashboard statistics
  const { data: stats, isLoading: statsLoading } = useQuery(
    'dashboard-stats',
    async () => {
      const [maintenanceStats, equipmentStats] = await Promise.all([
        axios.get('/api/maintenance/statistics/overview'),
        axios.get('/api/equipment?limit=1000')
      ]);
      
      return {
        maintenance: maintenanceStats.data,
        equipment: equipmentStats.data.equipment
      };
    }
  );

  // Fetch recent maintenance records
  const { data: recentMaintenance, isLoading: maintenanceLoading } = useQuery(
    'recent-maintenance',
    async () => {
      const response = await axios.get('/api/maintenance?limit=5');
      return response.data.maintenanceRecords;
    }
  );

  // Fetch equipment performance data
  const { data: performanceData, isLoading: performanceLoading } = useQuery(
    'equipment-performance',
    async () => {
      const response = await axios.get('/api/reports/equipment-performance');
      return response.data;
    }
  );

  if (statsLoading || maintenanceLoading || performanceLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const equipmentStats = stats?.equipment || [];
  const maintenanceStats = stats?.maintenance || {};

  // Calculate equipment status counts
  const equipmentStatusCounts = equipmentStats.reduce((acc, equipment) => {
    acc[equipment.status] = (acc[equipment.status] || 0) + 1;
    return acc;
  }, {});

  // Prepare chart data
  const equipmentStatusData = [
    { name: 'عملیاتی', value: equipmentStatusCounts.operational || 0, color: '#10B981' },
    { name: 'در تعمیر', value: equipmentStatusCounts.maintenance || 0, color: '#F59E0B' },
    { name: 'خارج از سرویس', value: equipmentStatusCounts.out_of_service || 0, color: '#EF4444' },
    { name: 'بازنشسته', value: equipmentStatusCounts.retired || 0, color: '#6B7280' },
  ];

  const maintenanceByTypeData = maintenanceStats.maintenanceByType || [];

  const StatCard = ({ title, value, icon: Icon, color, change }) => (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <Icon className={`h-6 w-6 ${color}`} />
          </div>
          <div className="mr-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">
                {title}
              </dt>
              <dd className="text-lg font-medium text-gray-900">
                {value}
              </dd>
            </dl>
          </div>
        </div>
        {change && (
          <div className="mt-1">
            <div className="flex items-center text-sm">
              <TrendingUp className="h-4 w-4 text-green-500 ml-1" />
              <span className="text-green-600 font-medium">{change}</span>
              <span className="text-gray-500 mr-1">از ماه گذشته</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">داشبورد</h1>
        <p className="mt-1 text-sm text-gray-500">
          نمای کلی سیستم مدیریت تعمیرات معدن
        </p>
      </div>

      {/* Statistics cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="کل تجهیزات"
          value={equipmentStats.length}
          icon={Settings}
          color="text-blue-600"
        />
        <StatCard
          title="تعمیرات تکمیل شده"
          value={maintenanceStats.completedMaintenance || 0}
          icon={CheckCircle}
          color="text-green-600"
        />
        <StatCard
          title="تعمیرات در انتظار"
          value={maintenanceStats.overdueMaintenance || 0}
          icon={AlertTriangle}
          color="text-red-600"
        />
        <StatCard
          title="هزینه کل تعمیرات"
          value={`${(maintenanceStats.totalCost || 0).toLocaleString()} ریال`}
          icon={DollarSign}
          color="text-yellow-600"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Equipment Status Chart */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            وضعیت تجهیزات
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={equipmentStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {equipmentStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Maintenance by Type Chart */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            تعمیرات بر اساس نوع
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={maintenanceByTypeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="type.name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Maintenance Records */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            آخرین تعمیرات
          </h3>
          <div className="flow-root">
            <ul className="-mb-8">
              {recentMaintenance?.map((record, recordIdx) => (
                <li key={record.id}>
                  <div className="relative pb-8">
                    {recordIdx !== recentMaintenance.length - 1 ? (
                      <span
                        className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                        aria-hidden="true"
                      />
                    ) : null}
                    <div className="relative flex space-x-3 space-x-reverse">
                      <div>
                        <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${
                          record.statusId === 3 ? 'bg-green-500' : 
                          record.statusId === 2 ? 'bg-yellow-500' : 'bg-gray-400'
                        }`}>
                          <Wrench className="h-4 w-4 text-white" />
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4 space-x-reverse">
                        <div>
                          <p className="text-sm text-gray-500">
                            <span className="font-medium text-gray-900">
                              {record.equipment?.name}
                            </span>
                            {' '}
                            {record.title}
                          </p>
                          <p className="text-sm text-gray-500">
                            {record.assignedUser ? 
                              `تخصیص داده شده به: ${record.assignedUser.firstName} ${record.assignedUser.lastName}` :
                              'بدون تخصیص'
                            }
                          </p>
                        </div>
                        <div className="text-right text-sm whitespace-nowrap text-gray-500">
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 ml-1" />
                            {new Date(record.scheduledDate).toLocaleDateString('fa-IR')}
                          </div>
                          <div className={`badge ${
                            record.priority === 'urgent' ? 'badge-danger' :
                            record.priority === 'high' ? 'badge-warning' :
                            record.priority === 'medium' ? 'badge-primary' : 'badge-secondary'
                          }`}>
                            {record.priority === 'urgent' ? 'فوری' :
                             record.priority === 'high' ? 'بالا' :
                             record.priority === 'medium' ? 'متوسط' : 'پایین'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;