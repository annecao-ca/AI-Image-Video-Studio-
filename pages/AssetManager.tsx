import React, { useState, useEffect, useRef } from 'react';
import {
  FolderOpen, Image, Video, Music, FileText, Upload, Search,
  Grid, List, Filter, Trash2, Download, Eye, Copy, Star,
  Plus, X, Tag, Calendar, HardDrive, MoreVertical, Check,
  Film, Volume2, File, RefreshCw
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../components/Layout';
import { storageService } from '../services/storageService';
import { SavedCharacter } from '../types';

interface Asset {
  id: string;
  name: string;
  type: 'image' | 'video' | 'audio' | 'document';
  url: string;
  thumbnail?: string;
  size: number;
  createdAt: number;
  tags: string[];
  favorite: boolean;
}

type ViewMode = 'grid' | 'list';
type FilterType = 'all' | 'image' | 'video' | 'audio' | 'document';

const AssetManager: React.FC = () => {
  const { language } = useLanguage();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [assets, setAssets] = useState<Asset[]>([]);
  const [characters, setCharacters] = useState<SavedCharacter[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAssets, setSelectedAssets] = useState<Set<string>>(new Set());
  const [previewAsset, setPreviewAsset] = useState<Asset | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    loadAssets();
  }, []);

  const loadAssets = async () => {
    // Load characters as assets
    const chars = await storageService.getCharacters();
    setCharacters(chars);

    // Convert characters to asset format
    const charAssets: Asset[] = chars.map(c => ({
      id: c.id,
      name: c.name,
      type: 'image' as const,
      url: c.imageBase64,
      thumbnail: c.imageBase64,
      size: c.imageBase64.length,
      createdAt: c.createdAt,
      tags: c.tags || ['character'],
      favorite: false
    }));

    // Load from localStorage for demo
    const savedAssets = localStorage.getItem('dmp_assets');
    const localAssets = savedAssets ? JSON.parse(savedAssets) : [];

    setAssets([...charAssets, ...localAssets]);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    setIsUploading(true);

    try {
      const newAssets: Asset[] = [];

      for (const file of Array.from(files)) {
        const reader = new FileReader();
        const dataUrl = await new Promise<string>((resolve) => {
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });

        const type = file.type.startsWith('image/') ? 'image' :
                     file.type.startsWith('video/') ? 'video' :
                     file.type.startsWith('audio/') ? 'audio' : 'document';

        newAssets.push({
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          name: file.name,
          type,
          url: dataUrl,
          thumbnail: type === 'image' ? dataUrl : undefined,
          size: file.size,
          createdAt: Date.now(),
          tags: [],
          favorite: false
        });
      }

      setAssets(prev => {
        const updated = [...newAssets, ...prev];
        localStorage.setItem('dmp_assets', JSON.stringify(updated.filter(a => !a.id.includes('-'))));
        return updated;
      });

      showToast(
        language === 'vi' ? `Đã upload ${newAssets.length} file` : `Uploaded ${newAssets.length} files`,
        'success'
      );
    } catch (error) {
      showToast(language === 'vi' ? 'Lỗi upload file' : 'Upload failed', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const deleteAsset = (id: string) => {
    setAssets(prev => {
      const updated = prev.filter(a => a.id !== id);
      localStorage.setItem('dmp_assets', JSON.stringify(updated.filter(a => !a.id.includes('-'))));
      return updated;
    });
    setSelectedAssets(prev => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
    showToast(language === 'vi' ? 'Đã xóa' : 'Deleted', 'success');
  };

  const toggleFavorite = (id: string) => {
    setAssets(prev => prev.map(a =>
      a.id === id ? { ...a, favorite: !a.favorite } : a
    ));
  };

  const toggleSelect = (id: string) => {
    setSelectedAssets(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const deleteSelected = () => {
    selectedAssets.forEach(id => deleteAsset(id));
    setSelectedAssets(new Set());
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'image': return Image;
      case 'video': return Video;
      case 'audio': return Music;
      default: return FileText;
    }
  };

  const filteredAssets = assets.filter(asset => {
    const matchesType = filterType === 'all' || asset.type === filterType;
    const matchesSearch = asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          asset.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesType && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto pb-20 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center">
            <FolderOpen className="mr-3 text-brand-400" />
            {language === 'vi' ? 'Quản Lý Assets' : 'Asset Manager'}
          </h1>
          <p className="text-gray-400 mt-2">
            {language === 'vi'
              ? 'Quản lý tất cả hình ảnh, video, audio của bạn'
              : 'Manage all your images, videos, and audio files'}
          </p>
        </div>

        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-lg flex items-center font-medium transition-colors"
          >
            <Upload size={18} className="mr-2" />
            {language === 'vi' ? 'Upload' : 'Upload'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*,audio/*"
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'vi' ? 'Tìm kiếm assets...' : 'Search assets...'}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-white placeholder-gray-500 focus:ring-2 focus:ring-brand-500 outline-none"
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center bg-gray-800 rounded-lg p-1">
            {(['all', 'image', 'video', 'audio'] as FilterType[]).map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  filterType === type
                    ? 'bg-brand-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {type === 'all' ? (language === 'vi' ? 'Tất cả' : 'All') :
                 type === 'image' ? (language === 'vi' ? 'Ảnh' : 'Images') :
                 type === 'video' ? 'Video' : 'Audio'}
              </button>
            ))}
          </div>

          {/* View Mode */}
          <div className="flex items-center bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'grid' ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Grid size={18} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'list' ? 'bg-brand-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <List size={18} />
            </button>
          </div>

          {/* Bulk Actions */}
          {selectedAssets.size > 0 && (
            <button
              onClick={deleteSelected}
              className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg flex items-center text-sm font-medium"
            >
              <Trash2 size={16} className="mr-2" />
              {language === 'vi' ? `Xóa (${selectedAssets.size})` : `Delete (${selectedAssets.size})`}
            </button>
          )}
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { type: 'all', count: assets.length, icon: HardDrive, label: language === 'vi' ? 'Tổng cộng' : 'Total' },
          { type: 'image', count: assets.filter(a => a.type === 'image').length, icon: Image, label: language === 'vi' ? 'Hình ảnh' : 'Images' },
          { type: 'video', count: assets.filter(a => a.type === 'video').length, icon: Film, label: 'Videos' },
          { type: 'audio', count: assets.filter(a => a.type === 'audio').length, icon: Volume2, label: 'Audio' },
        ].map(stat => (
          <div
            key={stat.type}
            className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center"
          >
            <div className="p-2 bg-gray-800 rounded-lg mr-3">
              <stat.icon size={20} className="text-brand-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{stat.count}</p>
              <p className="text-xs text-gray-500">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Asset Grid/List */}
      {isUploading ? (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="animate-spin text-brand-400 mr-3" size={24} />
          <span className="text-gray-400">{language === 'vi' ? 'Đang upload...' : 'Uploading...'}</span>
        </div>
      ) : filteredAssets.length === 0 ? (
        <div className="text-center py-20">
          <FolderOpen size={64} className="mx-auto text-gray-600 mb-4" />
          <p className="text-gray-400 mb-4">
            {language === 'vi' ? 'Chưa có assets nào' : 'No assets yet'}
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-brand-600 hover:bg-brand-500 text-white px-6 py-3 rounded-lg inline-flex items-center font-medium"
          >
            <Upload size={18} className="mr-2" />
            {language === 'vi' ? 'Upload file đầu tiên' : 'Upload your first file'}
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filteredAssets.map(asset => {
            const Icon = getTypeIcon(asset.type);
            const isSelected = selectedAssets.has(asset.id);

            return (
              <div
                key={asset.id}
                className={`group relative bg-gray-900 border rounded-xl overflow-hidden transition-all hover:border-gray-600 ${
                  isSelected ? 'border-brand-500 ring-2 ring-brand-500/30' : 'border-gray-800'
                }`}
              >
                {/* Thumbnail */}
                <div
                  className="aspect-square bg-gray-800 flex items-center justify-center cursor-pointer"
                  onClick={() => setPreviewAsset(asset)}
                >
                  {asset.type === 'image' && asset.thumbnail ? (
                    <img src={asset.thumbnail} alt={asset.name} className="w-full h-full object-cover" />
                  ) : (
                    <Icon size={32} className="text-gray-500" />
                  )}
                </div>

                {/* Checkbox */}
                <button
                  onClick={() => toggleSelect(asset.id)}
                  className={`absolute top-2 left-2 w-6 h-6 rounded-md flex items-center justify-center transition-all ${
                    isSelected
                      ? 'bg-brand-600 text-white'
                      : 'bg-black/50 text-white opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {isSelected && <Check size={14} />}
                </button>

                {/* Favorite */}
                <button
                  onClick={() => toggleFavorite(asset.id)}
                  className={`absolute top-2 right-2 p-1.5 rounded-md transition-all ${
                    asset.favorite
                      ? 'bg-yellow-500/20 text-yellow-400'
                      : 'bg-black/50 text-white opacity-0 group-hover:opacity-100'
                  }`}
                >
                  <Star size={14} fill={asset.favorite ? 'currentColor' : 'none'} />
                </button>

                {/* Info */}
                <div className="p-3">
                  <p className="text-white text-sm font-medium truncate">{asset.name}</p>
                  <p className="text-xs text-gray-500">{formatSize(asset.size)}</p>
                </div>

                {/* Actions */}
                <div className="absolute bottom-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                  <button
                    onClick={() => deleteAsset(asset.id)}
                    className="p-1.5 bg-red-500/20 hover:bg-red-500/40 rounded text-red-400"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-800">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                  {language === 'vi' ? 'Tên file' : 'Name'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                  {language === 'vi' ? 'Loại' : 'Type'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                  {language === 'vi' ? 'Kích thước' : 'Size'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                  {language === 'vi' ? 'Ngày tạo' : 'Date'}
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-400 uppercase">
                  {language === 'vi' ? 'Hành động' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filteredAssets.map(asset => {
                const Icon = getTypeIcon(asset.type);
                return (
                  <tr key={asset.id} className="hover:bg-gray-800/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center mr-3">
                          {asset.type === 'image' && asset.thumbnail ? (
                            <img src={asset.thumbnail} alt="" className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <Icon size={18} className="text-gray-500" />
                          )}
                        </div>
                        <span className="text-white text-sm">{asset.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 bg-gray-800 rounded text-xs text-gray-400 uppercase">
                        {asset.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-sm">{formatSize(asset.size)}</td>
                    <td className="px-4 py-3 text-gray-400 text-sm">
                      {new Date(asset.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setPreviewAsset(asset)}
                        className="p-1.5 hover:bg-gray-700 rounded text-gray-400 hover:text-white mr-1"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => deleteAsset(asset.id)}
                        className="p-1.5 hover:bg-red-500/20 rounded text-gray-400 hover:text-red-400"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Preview Modal */}
      {previewAsset && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setPreviewAsset(null)}
        >
          <div
            className="bg-gray-900 rounded-xl max-w-4xl max-h-[90vh] overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-800">
              <h3 className="text-white font-bold">{previewAsset.name}</h3>
              <button
                onClick={() => setPreviewAsset(null)}
                className="p-2 hover:bg-gray-800 rounded-lg text-gray-400"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-4 max-h-[70vh] overflow-auto">
              {previewAsset.type === 'image' && (
                <img src={previewAsset.url} alt={previewAsset.name} className="max-w-full mx-auto" />
              )}
              {previewAsset.type === 'video' && (
                <video src={previewAsset.url} controls className="max-w-full mx-auto" />
              )}
              {previewAsset.type === 'audio' && (
                <audio src={previewAsset.url} controls className="w-full" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetManager;
