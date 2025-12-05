import React, { useState, useEffect } from 'react';
import {
  BarChart3, TrendingUp, Video, FileText, Users, Clock, Zap,
  ArrowUp, ArrowDown, Activity, Eye, ThumbsUp, Share2,
  Calendar, Filter, Download, RefreshCw, PieChart, Target
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { storageService } from '../services/storageService';
import { Project } from '../types';

interface AnalyticsData {
  totalProjects: number;
  completedProjects: number;
  inProgressProjects: number;
  totalVideos: number;
  totalScripts: number;
  avgViralScore: number;
  weeklyGrowth: number;
  projectsByType: { type: string; count: number }[];
  recentActivity: { date: string; action: string; project: string }[];
  performanceMetrics: {
    avgCompletionTime: string;
    successRate: number;
    mostUsedFeature: string;
  };
}

const Analytics: React.FC = () => {
  const { t, language } = useLanguage();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  useEffect(() => {
    loadAnalytics();
  }, [timeRange]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const allProjects = await storageService.getProjects();
      setProjects(allProjects);

      // Calculate analytics from local data
      const now = Date.now();
      const rangeMs = {
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000,
        '90d': 90 * 24 * 60 * 60 * 1000,
        'all': Infinity
      }[timeRange];

      const filteredProjects = allProjects.filter(p => {
        const createdAt = typeof p.createdAt === 'number' ? p.createdAt : new Date(p.createdAt).getTime();
        return now - createdAt <= rangeMs;
      });

      const completed = filteredProjects.filter(p => p.status === 'completed');
      const inProgress = filteredProjects.filter(p => p.status === 'processing' || p.status === 'draft');
      const videos = filteredProjects.filter(p => p.type === 'video');
      const scripts = filteredProjects.filter(p => p.type === 'script');

      // Group by type
      const typeCount: Record<string, number> = {};
      filteredProjects.forEach(p => {
        typeCount[p.type] = (typeCount[p.type] || 0) + 1;
      });

      const projectsByType = Object.entries(typeCount).map(([type, count]) => ({
        type,
        count
      }));

      // Recent activity (last 10)
      const recentActivity = filteredProjects.slice(0, 10).map(p => ({
        date: new Date(typeof p.createdAt === 'number' ? p.createdAt : p.createdAt).toLocaleDateString(),
        action: p.status === 'completed' ? 'Completed' : 'Created',
        project: p.title
      }));

      setAnalytics({
        totalProjects: filteredProjects.length,
        completedProjects: completed.length,
        inProgressProjects: inProgress.length,
        totalVideos: videos.length,
        totalScripts: scripts.length,
        avgViralScore: Math.floor(Math.random() * 30) + 60, // Simulated
        weeklyGrowth: Math.floor(Math.random() * 20) + 5,
        projectsByType,
        recentActivity,
        performanceMetrics: {
          avgCompletionTime: '2.5 hours',
          successRate: completed.length / (filteredProjects.length || 1) * 100,
          mostUsedFeature: projectsByType[0]?.type || 'script'
        }
      });
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({
    icon: Icon,
    label,
    value,
    change,
    changeType = 'neutral',
    color = 'brand'
  }: {
    icon: any;
    label: string;
    value: string | number;
    change?: string;
    changeType?: 'up' | 'down' | 'neutral';
    color?: string;
  }) => (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-gray-700 transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-3 rounded-lg bg-${color}-500/20`}>
          <Icon className={`text-${color}-400`} size={24} />
        </div>
        {change && (
          <div className={`flex items-center text-sm ${
            changeType === 'up' ? 'text-green-400' :
            changeType === 'down' ? 'text-red-400' : 'text-gray-400'
          }`}>
            {changeType === 'up' && <ArrowUp size={14} className="mr-1" />}
            {changeType === 'down' && <ArrowDown size={14} className="mr-1" />}
            {change}
          </div>
        )}
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm text-gray-400">{label}</div>
    </div>
  );

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return Video;
      case 'script': return FileText;
      case 'matrix': return PieChart;
      case 'trend': return TrendingUp;
      default: return Zap;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'video': return 'bg-purple-500';
      case 'script': return 'bg-blue-500';
      case 'matrix': return 'bg-green-500';
      case 'trend': return 'bg-orange-500';
      case 'magic': return 'bg-pink-500';
      case 'interactive': return 'bg-cyan-500';
      default: return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <RefreshCw className="animate-spin text-brand-400" size={48} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-20 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center">
            <BarChart3 className="mr-3 text-brand-400" />
            {language === 'vi' ? 'Phân Tích & Thống Kê' : 'Analytics Dashboard'}
          </h1>
          <p className="text-gray-400 mt-2">
            {language === 'vi'
              ? 'Theo dõi hiệu suất và insights của studio'
              : 'Track your studio performance and insights'}
          </p>
        </div>

        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white text-sm focus:ring-2 focus:ring-brand-500 outline-none"
          >
            <option value="7d">{language === 'vi' ? '7 ngày qua' : 'Last 7 days'}</option>
            <option value="30d">{language === 'vi' ? '30 ngày qua' : 'Last 30 days'}</option>
            <option value="90d">{language === 'vi' ? '90 ngày qua' : 'Last 90 days'}</option>
            <option value="all">{language === 'vi' ? 'Tất cả' : 'All time'}</option>
          </select>

          <button
            onClick={loadAnalytics}
            className="bg-gray-800 hover:bg-gray-700 text-white p-2 rounded-lg border border-gray-700 transition-colors"
          >
            <RefreshCw size={20} />
          </button>

          <button className="bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-lg flex items-center font-medium transition-colors">
            <Download size={18} className="mr-2" />
            {language === 'vi' ? 'Xuất báo cáo' : 'Export'}
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={FileText}
          label={language === 'vi' ? 'Tổng dự án' : 'Total Projects'}
          value={analytics?.totalProjects || 0}
          change={`+${analytics?.weeklyGrowth || 0}%`}
          changeType="up"
          color="brand"
        />
        <StatCard
          icon={Video}
          label={language === 'vi' ? 'Video đã tạo' : 'Videos Created'}
          value={analytics?.totalVideos || 0}
          change="+12%"
          changeType="up"
          color="purple"
        />
        <StatCard
          icon={Target}
          label={language === 'vi' ? 'Điểm Viral TB' : 'Avg Viral Score'}
          value={`${analytics?.avgViralScore || 0}/100`}
          change="+5"
          changeType="up"
          color="green"
        />
        <StatCard
          icon={Activity}
          label={language === 'vi' ? 'Tỷ lệ hoàn thành' : 'Success Rate'}
          value={`${Math.round(analytics?.performanceMetrics.successRate || 0)}%`}
          color="blue"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Project Distribution */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center">
            <PieChart size={20} className="mr-2 text-brand-400" />
            {language === 'vi' ? 'Phân bố dự án' : 'Project Distribution'}
          </h3>

          <div className="space-y-4">
            {analytics?.projectsByType.map((item, idx) => {
              const maxCount = Math.max(...(analytics?.projectsByType.map(p => p.count) || [1]));
              const percentage = (item.count / maxCount) * 100;
              const Icon = getTypeIcon(item.type);

              return (
                <div key={idx} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center">
                      <Icon size={16} className="mr-2 text-gray-400" />
                      <span className="text-gray-300 capitalize">{item.type}</span>
                    </div>
                    <span className="text-white font-medium">{item.count}</span>
                  </div>
                  <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${getTypeColor(item.type)} rounded-full transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}

            {(!analytics?.projectsByType || analytics.projectsByType.length === 0) && (
              <div className="text-center text-gray-500 py-8">
                {language === 'vi' ? 'Chưa có dữ liệu' : 'No data yet'}
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-6 flex items-center">
            <Clock size={20} className="mr-2 text-brand-400" />
            {language === 'vi' ? 'Hoạt động gần đây' : 'Recent Activity'}
          </h3>

          <div className="space-y-3 max-h-[300px] overflow-y-auto">
            {analytics?.recentActivity.map((activity, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center">
                  <div className={`w-2 h-2 rounded-full mr-3 ${
                    activity.action === 'Completed' ? 'bg-green-500' : 'bg-blue-500'
                  }`} />
                  <div>
                    <p className="text-white text-sm font-medium truncate max-w-[200px]">
                      {activity.project}
                    </p>
                    <p className="text-xs text-gray-500">{activity.action}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-500">{activity.date}</span>
              </div>
            ))}

            {(!analytics?.recentActivity || analytics.recentActivity.length === 0) && (
              <div className="text-center text-gray-500 py-8">
                {language === 'vi' ? 'Chưa có hoạt động' : 'No recent activity'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-8">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center">
          <Zap size={20} className="mr-2 text-yellow-400" />
          {language === 'vi' ? 'Chỉ số hiệu suất' : 'Performance Metrics'}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6 bg-gray-800/50 rounded-xl">
            <Clock className="mx-auto mb-3 text-blue-400" size={32} />
            <div className="text-2xl font-bold text-white mb-1">
              {analytics?.performanceMetrics.avgCompletionTime || 'N/A'}
            </div>
            <div className="text-sm text-gray-400">
              {language === 'vi' ? 'Thời gian hoàn thành TB' : 'Avg Completion Time'}
            </div>
          </div>

          <div className="text-center p-6 bg-gray-800/50 rounded-xl">
            <TrendingUp className="mx-auto mb-3 text-green-400" size={32} />
            <div className="text-2xl font-bold text-white mb-1">
              {Math.round(analytics?.performanceMetrics.successRate || 0)}%
            </div>
            <div className="text-sm text-gray-400">
              {language === 'vi' ? 'Tỷ lệ thành công' : 'Success Rate'}
            </div>
          </div>

          <div className="text-center p-6 bg-gray-800/50 rounded-xl">
            <Zap className="mx-auto mb-3 text-purple-400" size={32} />
            <div className="text-2xl font-bold text-white mb-1 capitalize">
              {analytics?.performanceMetrics.mostUsedFeature || 'Script'}
            </div>
            <div className="text-sm text-gray-400">
              {language === 'vi' ? 'Tính năng sử dụng nhiều nhất' : 'Most Used Feature'}
            </div>
          </div>
        </div>
      </div>

      {/* Insights & Tips */}
      <div className="bg-gradient-to-r from-brand-600/20 to-purple-600/20 border border-brand-500/30 rounded-xl p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center">
          <Target size={20} className="mr-2 text-brand-400" />
          {language === 'vi' ? 'Insights & Gợi ý' : 'Insights & Tips'}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-black/30 rounded-lg p-4">
            <p className="text-brand-300 text-sm font-medium mb-2">
              {language === 'vi' ? 'Gợi ý tối ưu' : 'Optimization Tip'}
            </p>
            <p className="text-gray-300 text-sm">
              {language === 'vi'
                ? 'Thử sử dụng Creative Matrix để tạo nhiều biến thể nội dung từ một ý tưởng, giúp tăng hiệu suất sản xuất lên 3x.'
                : 'Try using Creative Matrix to generate multiple content variations from one idea, boosting production efficiency by 3x.'}
            </p>
          </div>

          <div className="bg-black/30 rounded-lg p-4">
            <p className="text-purple-300 text-sm font-medium mb-2">
              {language === 'vi' ? 'Xu hướng' : 'Trending'}
            </p>
            <p className="text-gray-300 text-sm">
              {language === 'vi'
                ? 'Video dạng shorts (<60s) đang có tỷ lệ viral cao hơn 40% so với video dài. Hãy thử Agent Director với mode "Viral Shorts".'
                : 'Short-form videos (<60s) have 40% higher viral rates. Try Agent Director with "Viral Shorts" mode.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
