import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  MessageSquare,
  Sparkles,
  ShieldAlert,
  Headphones,
  Sliders,
  Database,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  BarChart2
} from 'lucide-react';
import { adminApi } from '../services/adminApi';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';

export const AdminDashboardPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const data = await adminApi.getAnalytics();
      setAnalytics(data);
    } catch (err) {
      console.error('Error fetching admin analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-12 text-xs text-slate-400 dark:text-slate-500">
        <RefreshCw className="w-6 h-6 animate-spin text-blue-600 mb-2" />
        <span>Loading operational analytics...</span>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Users',
      value: analytics?.total_users || 0,
      icon: Users,
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50 dark:bg-blue-950/60',
    },
    {
      title: 'Conversations',
      value: analytics?.total_conversations || 0,
      icon: MessageSquare,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-950/60',
    },
    {
      title: 'Total Messages',
      value: analytics?.total_messages || 0,
      icon: BarChart2,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950/60',
    },
    {
      title: 'Avg NLP Confidence',
      value: `${Math.round((analytics?.average_confidence || 0) * 100)}%`,
      icon: Sparkles,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-950/60',
    },
    {
      title: 'Fallback Rate',
      value: `${analytics?.fallback_rate_percent || 0}%`,
      icon: AlertTriangle,
      color: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-50 dark:bg-rose-950/60',
    },
    {
      title: 'Support Escalations',
      value: analytics?.total_escalations || 0,
      icon: Headphones,
      color: 'text-purple-600 dark:text-purple-400',
      bg: 'bg-purple-50 dark:bg-purple-950/60',
    },
  ];

  return (
    <div className="flex-1 bg-[#F8FAFC] dark:bg-[#0B0F19] p-4 sm:p-6 lg:p-8 space-y-8 transition-colors">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Customer Support Analytics & Operations
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time intent performance, NLP confidence diagnostics, and support queues
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchAnalytics}
            leftIcon={RefreshCw}
          >
            Refresh Data
          </Button>
          <Link to="/admin/escalations">
            <Button
              variant="primary"
              size="sm"
              leftIcon={Headphones}
            >
              Support Queue ({analytics?.total_escalations || 0})
            </Button>
          </Link>
        </div>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Card key={idx} noPadding className="p-4 border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {stat.title}
                </span>
                <div className={`w-7 h-7 rounded-lg ${stat.bg} ${stat.color} flex items-center justify-center shrink-0`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{stat.value}</div>
            </Card>
          );
        })}
      </div>

      {/* Charts & Distributions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Intent Distribution Card */}
        <Card
          title="Intent Classification Distribution"
          subtitle="Top customer inquiries categorized by NLP model"
          className="border-slate-200 dark:border-slate-800"
        >
          {(!analytics?.intent_distribution || analytics.intent_distribution.length === 0) ? (
            <div className="p-6 text-center text-xs text-slate-400 dark:text-slate-500">
              No intent traffic recorded yet.
            </div>
          ) : (
            <div className="space-y-3.5">
              {analytics.intent_distribution.slice(0, 7).map((item, index) => (
                <div key={index} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-blue-500" />
                      {item.intent.replace(/_/g, ' ')}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 font-mono">
                      {item.count} queries ({item.percentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.max(item.percentage, 4)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* 7-Day Activity Card */}
        <Card
          title="Weekly Traffic Overview"
          subtitle="Customer message volume across recent days"
          className="border-slate-200 dark:border-slate-800"
        >
          {(!analytics?.daily_activity || analytics.daily_activity.length === 0) ? (
            <div className="p-6 text-center text-xs text-slate-400 dark:text-slate-500">
              No activity logs available.
            </div>
          ) : (
            <div className="h-56 flex items-end gap-3 pt-6 pb-2 justify-between">
              {analytics.daily_activity.map((day, idx) => {
                const maxVal = Math.max(...analytics.daily_activity.map((d) => d.messages), 5);
                const heightPercent = Math.max((day.messages / maxVal) * 100, 10);

                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    <div className="text-[10px] font-mono text-slate-400 dark:text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                      {day.messages} msg
                    </div>
                    <div className="w-full max-w-[36px] bg-blue-100 dark:bg-slate-800 rounded-t-md relative flex items-end overflow-hidden transition-all group-hover:bg-blue-200 dark:group-hover:bg-slate-700">
                      <div
                        className="w-full bg-blue-600 dark:bg-blue-500 rounded-t-md transition-all duration-300"
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {day.date}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Quick Action Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link to="/admin/faqs" className="block">
          <Card className="hover:border-blue-300 dark:hover:border-blue-700 transition-colors cursor-pointer p-4 group">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Manage FAQs</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Edit, add, or delete frequently asked questions</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600" />
            </div>
          </Card>
        </Link>

        <Link to="/admin/intents" className="block">
          <Card className="hover:border-blue-300 dark:hover:border-blue-700 transition-colors cursor-pointer p-4 group">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">NLP Model & Intents</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Test query classifications & retrain model</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600" />
            </div>
          </Card>
        </Link>

        <Link to="/admin/escalations" className="block">
          <Card className="hover:border-blue-300 dark:hover:border-blue-700 transition-colors cursor-pointer p-4 group">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center group-hover:bg-purple-600 group-hover:text-white transition-colors">
                  <Headphones className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Human Escalations</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Review tickets escalated by customers</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600" />
            </div>
          </Card>
        </Link>
      </div>
    </div>
  );
};
