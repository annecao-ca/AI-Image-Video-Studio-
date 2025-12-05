import React, { useState } from 'react';
import {
  Layers, Plus, Trash2, Play, Pause, Check, X, RefreshCw,
  FileText, Video, Clock, AlertCircle, ChevronDown, ChevronUp,
  Download, Settings, Zap, Target, ArrowRight
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../components/Layout';
import { endpoints, postApi } from '../services/apiConfig';

interface BatchItem {
  id: string;
  topic: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  result?: any;
  error?: string;
}

interface BatchConfig {
  style: string;
  platform: string;
  duration: string;
  language: string;
}

const BatchProcessing: React.FC = () => {
  const { language } = useLanguage();
  const { showToast } = useToast();

  const [items, setItems] = useState<BatchItem[]>([
    { id: '1', topic: '', status: 'pending', progress: 0 }
  ]);
  const [config, setConfig] = useState<BatchConfig>({
    style: 'educational',
    platform: 'YouTube',
    duration: '60 seconds',
    language: 'vi'
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [showConfig, setShowConfig] = useState(false);

  const addItem = () => {
    setItems(prev => [...prev, {
      id: Date.now().toString(),
      topic: '',
      status: 'pending',
      progress: 0
    }]);
  };

  const removeItem = (id: string) => {
    if (items.length === 1) {
      showToast(language === 'vi' ? 'Cần ít nhất 1 item' : 'Need at least 1 item', 'error');
      return;
    }
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const updateItem = (id: string, topic: string) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, topic } : i));
  };

  const processItem = async (item: BatchItem): Promise<any> => {
    try {
      const result = await postApi<any>(endpoints.script.generate, {
        topic: item.topic,
        style: config.style,
        duration: config.duration,
        platform: config.platform,
        targetAudience: 'General Audience',
        language: config.language
      });
      return result;
    } catch (error: any) {
      throw new Error(error.message || 'Processing failed');
    }
  };

  const startBatch = async () => {
    const validItems = items.filter(i => i.topic.trim());
    if (validItems.length === 0) {
      showToast(
        language === 'vi' ? 'Vui lòng nhập ít nhất 1 topic' : 'Please enter at least 1 topic',
        'error'
      );
      return;
    }

    setIsProcessing(true);

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.topic.trim()) continue;

      setCurrentIndex(i);
      setItems(prev => prev.map((it, idx) =>
        idx === i ? { ...it, status: 'processing', progress: 0 } : it
      ));

      // Simulate progress
      const progressInterval = setInterval(() => {
        setItems(prev => prev.map((it, idx) =>
          idx === i && it.status === 'processing'
            ? { ...it, progress: Math.min(it.progress + 10, 90) }
            : it
        ));
      }, 500);

      try {
        const result = await processItem(item);
        clearInterval(progressInterval);
        setItems(prev => prev.map((it, idx) =>
          idx === i ? { ...it, status: 'completed', progress: 100, result } : it
        ));
      } catch (error: any) {
        clearInterval(progressInterval);
        setItems(prev => prev.map((it, idx) =>
          idx === i ? { ...it, status: 'error', progress: 0, error: error.message } : it
        ));
      }
    }

    setIsProcessing(false);
    setCurrentIndex(-1);
    showToast(
      language === 'vi' ? 'Batch processing hoàn tất!' : 'Batch processing complete!',
      'success'
    );
  };

  const resetAll = () => {
    setItems([{ id: '1', topic: '', status: 'pending', progress: 0 }]);
    setCurrentIndex(-1);
  };

  const completedCount = items.filter(i => i.status === 'completed').length;
  const errorCount = items.filter(i => i.status === 'error').length;
  const pendingCount = items.filter(i => i.status === 'pending' && i.topic.trim()).length;

  return (
    <div className="max-w-5xl mx-auto pb-20 animate-fadeIn">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center">
          <Layers className="mr-3 text-brand-400" />
          {language === 'vi' ? 'Batch Processing' : 'Batch Processing'}
        </h1>
        <p className="text-gray-400 mt-2">
          {language === 'vi'
            ? 'Tạo nhiều scripts/videos cùng lúc từ danh sách topics'
            : 'Generate multiple scripts/videos at once from a list of topics'}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{items.length}</p>
          <p className="text-xs text-gray-500">{language === 'vi' ? 'Tổng cộng' : 'Total'}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-blue-400">{pendingCount}</p>
          <p className="text-xs text-gray-500">{language === 'vi' ? 'Chờ xử lý' : 'Pending'}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-green-400">{completedCount}</p>
          <p className="text-xs text-gray-500">{language === 'vi' ? 'Hoàn thành' : 'Completed'}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-red-400">{errorCount}</p>
          <p className="text-xs text-gray-500">{language === 'vi' ? 'Lỗi' : 'Errors'}</p>
        </div>
      </div>

      {/* Config Panel */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl mb-6">
        <button
          onClick={() => setShowConfig(!showConfig)}
          className="w-full p-4 flex items-center justify-between text-white"
        >
          <div className="flex items-center">
            <Settings size={18} className="mr-2 text-brand-400" />
            <span className="font-medium">{language === 'vi' ? 'Cấu hình chung' : 'Batch Configuration'}</span>
          </div>
          {showConfig ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {showConfig && (
          <div className="p-4 border-t border-gray-800">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs text-gray-500 mb-2">Style</label>
                <select
                  value={config.style}
                  onChange={(e) => setConfig({ ...config, style: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white text-sm"
                >
                  <option value="educational">Educational</option>
                  <option value="entertaining">Entertaining</option>
                  <option value="promotional">Promotional</option>
                  <option value="storytelling">Storytelling</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-2">Platform</label>
                <select
                  value={config.platform}
                  onChange={(e) => setConfig({ ...config, platform: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white text-sm"
                >
                  <option value="YouTube">YouTube</option>
                  <option value="TikTok">TikTok</option>
                  <option value="Instagram">Instagram Reels</option>
                  <option value="Facebook">Facebook</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-2">Duration</label>
                <select
                  value={config.duration}
                  onChange={(e) => setConfig({ ...config, duration: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white text-sm"
                >
                  <option value="30 seconds">30 seconds</option>
                  <option value="60 seconds">60 seconds</option>
                  <option value="2 minutes">2 minutes</option>
                  <option value="5 minutes">5 minutes</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-gray-500 mb-2">Language</label>
                <select
                  value={config.language}
                  onChange={(e) => setConfig({ ...config, language: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg p-2 text-white text-sm"
                >
                  <option value="vi">Tiếng Việt</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Items List */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold flex items-center">
            <FileText size={18} className="mr-2 text-brand-400" />
            {language === 'vi' ? 'Danh sách Topics' : 'Topics List'}
          </h3>
          <button
            onClick={addItem}
            disabled={isProcessing}
            className="bg-gray-800 hover:bg-gray-700 text-white px-3 py-1.5 rounded-lg text-sm flex items-center disabled:opacity-50"
          >
            <Plus size={14} className="mr-1" />
            {language === 'vi' ? 'Thêm' : 'Add'}
          </button>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className={`p-4 rounded-lg border transition-all ${
                item.status === 'completed' ? 'bg-green-900/20 border-green-500/30' :
                item.status === 'error' ? 'bg-red-900/20 border-red-500/30' :
                item.status === 'processing' ? 'bg-brand-900/20 border-brand-500/30' :
                'bg-gray-800/50 border-gray-700'
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="text-gray-500 text-sm font-mono w-6">#{idx + 1}</span>

                <input
                  type="text"
                  value={item.topic}
                  onChange={(e) => updateItem(item.id, e.target.value)}
                  placeholder={language === 'vi' ? 'Nhập topic...' : 'Enter topic...'}
                  disabled={isProcessing}
                  className="flex-1 bg-transparent border-none text-white placeholder-gray-500 focus:outline-none disabled:opacity-50"
                />

                {/* Status Indicator */}
                <div className="flex items-center gap-2">
                  {item.status === 'pending' && (
                    <Clock size={16} className="text-gray-500" />
                  )}
                  {item.status === 'processing' && (
                    <div className="flex items-center">
                      <RefreshCw size={16} className="text-brand-400 animate-spin mr-2" />
                      <span className="text-xs text-brand-400">{item.progress}%</span>
                    </div>
                  )}
                  {item.status === 'completed' && (
                    <Check size={16} className="text-green-400" />
                  )}
                  {item.status === 'error' && (
                    <AlertCircle size={16} className="text-red-400" />
                  )}
                </div>

                <button
                  onClick={() => removeItem(item.id)}
                  disabled={isProcessing}
                  className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-red-400 disabled:opacity-50"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {/* Progress Bar */}
              {item.status === 'processing' && (
                <div className="mt-3 h-1 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-500 rounded-full transition-all duration-300"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
              )}

              {/* Error Message */}
              {item.status === 'error' && item.error && (
                <p className="mt-2 text-xs text-red-400">{item.error}</p>
              )}

              {/* Result Preview */}
              {item.status === 'completed' && item.result && (
                <div className="mt-3 p-3 bg-black/30 rounded-lg">
                  <p className="text-xs text-gray-400 mb-1">Result:</p>
                  <p className="text-sm text-white truncate">
                    {item.result.title || 'Script generated successfully'}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <button
          onClick={resetAll}
          disabled={isProcessing}
          className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl font-medium disabled:opacity-50 transition-colors"
        >
          <RefreshCw size={18} className="inline mr-2" />
          {language === 'vi' ? 'Reset' : 'Reset All'}
        </button>

        <button
          onClick={startBatch}
          disabled={isProcessing || items.every(i => !i.topic.trim())}
          className="flex-1 bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 disabled:opacity-50 text-white py-3 rounded-xl font-bold flex items-center justify-center transition-all"
        >
          {isProcessing ? (
            <>
              <RefreshCw size={20} className="mr-2 animate-spin" />
              {language === 'vi' ? `Đang xử lý (${currentIndex + 1}/${items.length})...` : `Processing (${currentIndex + 1}/${items.length})...`}
            </>
          ) : (
            <>
              <Zap size={20} className="mr-2" />
              {language === 'vi' ? 'Bắt đầu Batch' : 'Start Batch Processing'}
            </>
          )}
        </button>
      </div>

      {/* Tips */}
      <div className="mt-6 p-4 bg-brand-500/10 border border-brand-500/20 rounded-xl">
        <p className="text-sm text-brand-300">
          <strong>{language === 'vi' ? 'Mẹo:' : 'Tip:'}</strong>{' '}
          {language === 'vi'
            ? 'Batch processing giúp bạn tạo nhiều scripts cùng lúc. Mỗi topic sẽ được xử lý tuần tự và bạn có thể theo dõi tiến độ realtime.'
            : 'Batch processing helps you create multiple scripts at once. Each topic will be processed sequentially and you can track progress in real-time.'}
        </p>
      </div>
    </div>
  );
};

export default BatchProcessing;
