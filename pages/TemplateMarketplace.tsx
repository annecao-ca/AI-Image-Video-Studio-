import React, { useState, useEffect } from 'react';
import {
  Store, Search, Filter, Star, Download, Heart, Eye, TrendingUp,
  Zap, Video, FileText, Sparkles, Crown, Check, ArrowRight,
  Tag, Users, Clock, ThumbsUp, Share2, Bookmark, Grid, List
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../components/Layout';
import { storageService } from '../services/storageService';
import { PromptTemplate } from '../types';

interface MarketplaceTemplate extends PromptTemplate {
  downloads: number;
  rating: number;
  reviews: number;
  author: string;
  authorAvatar?: string;
  isPremium: boolean;
  previewUrl?: string;
  tags: string[];
}

const defaultTemplates: MarketplaceTemplate[] = [
  {
    id: 'viral-hook-1',
    label: 'Viral Hook Master',
    category: 'Viral',
    content: 'Create a video that starts with: "Wait for it..." then reveals [TOPIC] in an unexpected way that creates curiosity and FOMO.',
    downloads: 15420,
    rating: 4.9,
    reviews: 342,
    author: 'ProCreator',
    isPremium: false,
    tags: ['hooks', 'tiktok', 'shorts']
  },
  {
    id: 'storytelling-1',
    label: 'Emotional Storytelling',
    category: 'Emotional',
    content: 'Tell a personal story about [TOPIC] using the framework: 1) The struggle, 2) The turning point, 3) The transformation, 4) The lesson learned.',
    downloads: 8930,
    rating: 4.8,
    reviews: 156,
    author: 'StoryMaster',
    isPremium: false,
    tags: ['storytelling', 'emotional', 'youtube']
  },
  {
    id: 'product-reveal-1',
    label: 'Product Reveal Pro',
    category: 'Business',
    content: 'Create a cinematic product reveal for [PRODUCT] with: dramatic lighting, slow-motion shots, and a powerful tagline that emphasizes the unique value proposition.',
    downloads: 12340,
    rating: 4.7,
    reviews: 289,
    author: 'BrandBuilder',
    isPremium: true,
    tags: ['product', 'commercial', 'luxury']
  },
  {
    id: 'educational-1',
    label: 'Quick Tutorial Format',
    category: 'Lifestyle',
    content: 'Teach [SKILL] in 60 seconds: Start with "Here\'s how to [RESULT] in under a minute", then show 3 simple steps with clear visuals.',
    downloads: 21500,
    rating: 4.9,
    reviews: 567,
    author: 'EduCreator',
    isPremium: false,
    tags: ['tutorial', 'educational', 'howto']
  },
  {
    id: 'trend-reaction-1',
    label: 'Trend Reaction',
    category: 'Trend',
    content: 'React to trending topic [TOPIC] with: 1) Hot take opener, 2) Why everyone is talking about this, 3) Your unique perspective, 4) Controversial prediction.',
    downloads: 9870,
    rating: 4.6,
    reviews: 178,
    author: 'TrendHunter',
    isPremium: false,
    tags: ['trending', 'reaction', 'commentary']
  },
  {
    id: 'luxury-showcase-1',
    label: 'Luxury Lifestyle',
    category: 'Creative',
    content: 'Showcase [LUXURY ITEM] with cinematic B-roll: sunrise golden hour, slow pan reveals, macro detail shots, and aspirational lifestyle context.',
    downloads: 7650,
    rating: 4.8,
    reviews: 134,
    author: 'LuxuryVision',
    isPremium: true,
    tags: ['luxury', 'cinematic', 'lifestyle']
  },
  {
    id: 'real-estate-tour-1',
    label: 'Virtual Property Tour',
    category: 'Real Estate',
    content: 'Create a walkthrough for [PROPERTY] starting from curb appeal, through the front door, highlighting: natural light, space flow, and lifestyle potential in each room.',
    downloads: 5430,
    rating: 4.7,
    reviews: 98,
    author: 'RealEstateVid',
    isPremium: true,
    tags: ['realestate', 'tour', 'property']
  },
  {
    id: 'challenge-viral-1',
    label: 'Challenge Format',
    category: 'Viral',
    content: 'Create a challenge: "I tried [CHALLENGE] for [TIME PERIOD]" - Document the journey with: Day 1 expectations, mid-point struggles, and final transformation reveal.',
    downloads: 18900,
    rating: 4.9,
    reviews: 412,
    author: 'ChallengeKing',
    isPremium: false,
    tags: ['challenge', 'transformation', 'viral']
  },
];

type FilterCategory = 'all' | 'Viral' | 'Business' | 'Lifestyle' | 'Creative' | 'Real Estate' | 'Trend' | 'Emotional';

const TemplateMarketplace: React.FC = () => {
  const { language } = useLanguage();
  const { showToast } = useToast();

  const [templates, setTemplates] = useState<MarketplaceTemplate[]>(defaultTemplates);
  const [savedTemplates, setSavedTemplates] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<FilterCategory>('all');
  const [sortBy, setSortBy] = useState<'downloads' | 'rating' | 'newest'>('downloads');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [previewTemplate, setPreviewTemplate] = useState<MarketplaceTemplate | null>(null);

  useEffect(() => {
    loadSavedTemplates();
  }, []);

  const loadSavedTemplates = async () => {
    const saved = await storageService.getTemplates();
    setSavedTemplates(new Set(saved.map(t => t.id)));
  };

  const handleSaveTemplate = async (template: MarketplaceTemplate) => {
    if (savedTemplates.has(template.id)) {
      await storageService.deleteTemplate(template.id);
      setSavedTemplates(prev => {
        const newSet = new Set(prev);
        newSet.delete(template.id);
        return newSet;
      });
      showToast(language === 'vi' ? 'Đã xóa khỏi thư viện' : 'Removed from library', 'success');
    } else {
      await storageService.saveTemplate({
        id: template.id,
        label: template.label,
        category: template.category,
        content: template.content,
        author: template.author,
        likes: template.downloads
      });
      setSavedTemplates(prev => new Set([...prev, template.id]));
      showToast(language === 'vi' ? 'Đã lưu vào thư viện!' : 'Saved to library!', 'success');
    }
  };

  const filteredTemplates = templates
    .filter(t => {
      const matchesSearch = t.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            t.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            t.tags.some(tag => tag.includes(searchQuery.toLowerCase()));
      const matchesCategory = filterCategory === 'all' || t.category === filterCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'downloads') return b.downloads - a.downloads;
      if (sortBy === 'rating') return b.rating - a.rating;
      return 0;
    });

  const categories: FilterCategory[] = ['all', 'Viral', 'Business', 'Lifestyle', 'Creative', 'Real Estate', 'Trend', 'Emotional'];

  return (
    <div className="max-w-7xl mx-auto pb-20 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center">
            <Store className="mr-3 text-brand-400" />
            {language === 'vi' ? 'Template Marketplace' : 'Template Marketplace'}
          </h1>
          <p className="text-gray-400 mt-2">
            {language === 'vi'
              ? 'Khám phá và sử dụng các template video viral từ cộng đồng'
              : 'Discover and use viral video templates from the community'}
          </p>
        </div>

        <div className="flex items-center gap-2 mt-4 md:mt-0">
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
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'vi' ? 'Tìm kiếm templates...' : 'Search templates...'}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:ring-2 focus:ring-brand-500 outline-none"
            />
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-brand-500 outline-none"
          >
            <option value="downloads">{language === 'vi' ? 'Phổ biến nhất' : 'Most Popular'}</option>
            <option value="rating">{language === 'vi' ? 'Đánh giá cao' : 'Top Rated'}</option>
            <option value="newest">{language === 'vi' ? 'Mới nhất' : 'Newest'}</option>
          </select>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mt-4">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                filterCategory === cat
                  ? 'bg-brand-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              {cat === 'all' ? (language === 'vi' ? 'Tất cả' : 'All') : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{templates.length}</p>
          <p className="text-xs text-gray-500">{language === 'vi' ? 'Templates' : 'Templates'}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">
            {templates.reduce((acc, t) => acc + t.downloads, 0).toLocaleString()}
          </p>
          <p className="text-xs text-gray-500">{language === 'vi' ? 'Lượt tải' : 'Downloads'}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-white">{savedTemplates.size}</p>
          <p className="text-xs text-gray-500">{language === 'vi' ? 'Đã lưu' : 'Saved'}</p>
        </div>
      </div>

      {/* Template Grid */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map(template => (
            <div
              key={template.id}
              className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-gray-700 transition-all group"
            >
              {/* Header */}
              <div className="p-5 border-b border-gray-800">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-purple-500 rounded-lg flex items-center justify-center mr-3">
                      <Sparkles size={20} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-bold">{template.label}</h3>
                      <p className="text-xs text-gray-500">by {template.author}</p>
                    </div>
                  </div>
                  {template.isPremium && (
                    <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 rounded text-xs font-medium flex items-center">
                      <Crown size={10} className="mr-1" /> PRO
                    </span>
                  )}
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 bg-brand-500/20 text-brand-300 rounded text-xs">
                    {template.category}
                  </span>
                  {template.tags.slice(0, 2).map(tag => (
                    <span key={tag} className="px-2 py-0.5 bg-gray-800 text-gray-400 rounded text-xs">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Content Preview */}
              <div className="p-5">
                <p className="text-gray-400 text-sm line-clamp-3 mb-4">
                  {template.content}
                </p>

                {/* Stats */}
                <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center">
                      <Download size={12} className="mr-1" />
                      {template.downloads.toLocaleString()}
                    </span>
                    <span className="flex items-center">
                      <Star size={12} className="mr-1 text-yellow-400" />
                      {template.rating}
                    </span>
                    <span className="flex items-center">
                      <ThumbsUp size={12} className="mr-1" />
                      {template.reviews}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setPreviewTemplate(template)}
                    className="flex-1 bg-gray-800 hover:bg-gray-700 text-white py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center"
                  >
                    <Eye size={14} className="mr-1.5" />
                    {language === 'vi' ? 'Xem' : 'Preview'}
                  </button>
                  <button
                    onClick={() => handleSaveTemplate(template)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center ${
                      savedTemplates.has(template.id)
                        ? 'bg-green-600 hover:bg-green-500 text-white'
                        : 'bg-brand-600 hover:bg-brand-500 text-white'
                    }`}
                  >
                    {savedTemplates.has(template.id) ? (
                      <><Check size={14} className="mr-1.5" /> {language === 'vi' ? 'Đã lưu' : 'Saved'}</>
                    ) : (
                      <><Bookmark size={14} className="mr-1.5" /> {language === 'vi' ? 'Lưu' : 'Save'}</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTemplates.map(template => (
            <div
              key={template.id}
              className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-gray-700 transition-all"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start flex-1">
                  <div className="w-12 h-12 bg-gradient-to-br from-brand-500 to-purple-500 rounded-lg flex items-center justify-center mr-4 flex-shrink-0">
                    <Sparkles size={24} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-white font-bold">{template.label}</h3>
                      {template.isPremium && (
                        <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-400 rounded text-xs font-medium flex items-center">
                          <Crown size={10} className="mr-1" /> PRO
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 mb-2">by {template.author} • {template.category}</p>
                    <p className="text-gray-400 text-sm line-clamp-2">{template.content}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 ml-4">
                  <div className="text-right text-xs text-gray-500">
                    <div className="flex items-center mb-1">
                      <Download size={12} className="mr-1" />
                      {template.downloads.toLocaleString()}
                    </div>
                    <div className="flex items-center">
                      <Star size={12} className="mr-1 text-yellow-400" />
                      {template.rating}
                    </div>
                  </div>
                  <button
                    onClick={() => handleSaveTemplate(template)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      savedTemplates.has(template.id)
                        ? 'bg-green-600 hover:bg-green-500 text-white'
                        : 'bg-brand-600 hover:bg-brand-500 text-white'
                    }`}
                  >
                    {savedTemplates.has(template.id) ? (
                      <Check size={14} />
                    ) : (
                      <Bookmark size={14} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {previewTemplate && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setPreviewTemplate(null)}
        >
          <div
            className="bg-gray-900 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-6 border-b border-gray-800">
              <div className="flex items-start justify-between">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-brand-500 to-purple-500 rounded-lg flex items-center justify-center mr-4">
                    <Sparkles size={24} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">{previewTemplate.label}</h2>
                    <p className="text-sm text-gray-500">by {previewTemplate.author}</p>
                  </div>
                </div>
                {previewTemplate.isPremium && (
                  <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-lg text-sm font-medium flex items-center">
                    <Crown size={14} className="mr-1" /> Premium
                  </span>
                )}
              </div>
            </div>

            <div className="p-6">
              <div className="bg-gray-800 rounded-lg p-4 mb-6">
                <h3 className="text-sm font-medium text-gray-400 mb-2">Template Content</h3>
                <p className="text-white leading-relaxed">{previewTemplate.content}</p>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{previewTemplate.downloads.toLocaleString()}</p>
                  <p className="text-xs text-gray-500">Downloads</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-white flex items-center justify-center">
                    <Star size={18} className="mr-1 text-yellow-400" />
                    {previewTemplate.rating}
                  </p>
                  <p className="text-xs text-gray-500">Rating</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-white">{previewTemplate.reviews}</p>
                  <p className="text-xs text-gray-500">Reviews</p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setPreviewTemplate(null)}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 text-white py-3 rounded-lg font-medium transition-colors"
                >
                  {language === 'vi' ? 'Đóng' : 'Close'}
                </button>
                <button
                  onClick={() => {
                    handleSaveTemplate(previewTemplate);
                    setPreviewTemplate(null);
                  }}
                  className="flex-1 bg-brand-600 hover:bg-brand-500 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center"
                >
                  {savedTemplates.has(previewTemplate.id) ? (
                    <><Check size={18} className="mr-2" /> {language === 'vi' ? 'Đã lưu' : 'Saved'}</>
                  ) : (
                    <><Bookmark size={18} className="mr-2" /> {language === 'vi' ? 'Lưu vào thư viện' : 'Save to Library'}</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TemplateMarketplace;
