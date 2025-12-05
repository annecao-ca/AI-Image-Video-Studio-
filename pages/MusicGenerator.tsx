import React, { useState } from 'react';
import {
  Music, Play, Pause, Download, RefreshCw, Sparkles, Clock,
  Volume2, Sliders, Wand2, Music2, Headphones, Radio, Disc3,
  Heart, Plus, Trash2, Copy, Check
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useToast } from '../components/Layout';
import { endpoints, postApi } from '../services/apiConfig';

interface MusicPrompt {
  id: string;
  description: string;
  duration: number;
  mood: string;
  genre?: string;
  tempo?: string;
  instruments?: string[];
  generatedPrompt?: string;
  status: 'idle' | 'generating' | 'ready';
}

const moodPresets = [
  { id: 'upbeat', label: 'Upbeat', icon: '🎉', color: 'from-yellow-500 to-orange-500' },
  { id: 'calm', label: 'Calm', icon: '🌊', color: 'from-blue-500 to-cyan-500' },
  { id: 'dramatic', label: 'Dramatic', icon: '🎭', color: 'from-purple-500 to-pink-500' },
  { id: 'inspiring', label: 'Inspiring', icon: '✨', color: 'from-brand-500 to-purple-500' },
  { id: 'mysterious', label: 'Mysterious', icon: '🌙', color: 'from-indigo-500 to-purple-500' },
  { id: 'energetic', label: 'Energetic', icon: '⚡', color: 'from-red-500 to-orange-500' },
  { id: 'romantic', label: 'Romantic', icon: '💕', color: 'from-pink-500 to-rose-500' },
  { id: 'epic', label: 'Epic', icon: '🏔️', color: 'from-amber-500 to-red-500' },
];

const genrePresets = [
  { id: 'cinematic', label: 'Cinematic' },
  { id: 'electronic', label: 'Electronic' },
  { id: 'acoustic', label: 'Acoustic' },
  { id: 'hiphop', label: 'Hip Hop' },
  { id: 'lofi', label: 'Lo-Fi' },
  { id: 'orchestral', label: 'Orchestral' },
  { id: 'pop', label: 'Pop' },
  { id: 'ambient', label: 'Ambient' },
];

const MusicGenerator: React.FC = () => {
  const { language } = useLanguage();
  const { showToast } = useToast();

  const [prompts, setPrompts] = useState<MusicPrompt[]>([
    {
      id: '1',
      description: '',
      duration: 30,
      mood: 'upbeat',
      genre: 'cinematic',
      status: 'idle'
    }
  ]);
  const [activePromptId, setActivePromptId] = useState('1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const activePrompt = prompts.find(p => p.id === activePromptId) || prompts[0];

  const updatePrompt = (id: string, updates: Partial<MusicPrompt>) => {
    setPrompts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const addNewPrompt = () => {
    const newPrompt: MusicPrompt = {
      id: Date.now().toString(),
      description: '',
      duration: 30,
      mood: 'upbeat',
      genre: 'cinematic',
      status: 'idle'
    };
    setPrompts(prev => [...prev, newPrompt]);
    setActivePromptId(newPrompt.id);
  };

  const deletePrompt = (id: string) => {
    if (prompts.length === 1) {
      showToast(language === 'vi' ? 'Cần ít nhất 1 prompt' : 'Need at least 1 prompt', 'error');
      return;
    }
    setPrompts(prev => prev.filter(p => p.id !== id));
    if (activePromptId === id) {
      setActivePromptId(prompts[0].id);
    }
  };

  const generateMusicPrompt = async () => {
    if (!activePrompt.description.trim()) {
      showToast(
        language === 'vi' ? 'Vui lòng nhập mô tả' : 'Please enter a description',
        'error'
      );
      return;
    }

    setIsGenerating(true);
    updatePrompt(activePrompt.id, { status: 'generating' });

    try {
      const result = await postApi<any>(endpoints.music.generate, {
        description: activePrompt.description,
        duration: activePrompt.duration,
        mood: activePrompt.mood
      });

      updatePrompt(activePrompt.id, {
        status: 'ready',
        generatedPrompt: result.music_prompt,
        genre: result.genre,
        tempo: result.tempo,
        instruments: result.instruments
      });

      showToast(
        language === 'vi' ? 'Đã tạo prompt nhạc!' : 'Music prompt generated!',
        'success'
      );
    } catch (error) {
      console.error('Music generation error:', error);
      updatePrompt(activePrompt.id, { status: 'idle' });
      showToast(
        language === 'vi' ? 'Lỗi khi tạo prompt' : 'Error generating prompt',
        'error'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const copyPrompt = () => {
    if (activePrompt.generatedPrompt) {
      navigator.clipboard.writeText(activePrompt.generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      showToast(language === 'vi' ? 'Đã copy!' : 'Copied!', 'success');
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-20 animate-fadeIn">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white flex items-center">
          <Music className="mr-3 text-brand-400" />
          {language === 'vi' ? 'Tạo Nhạc Nền AI' : 'AI Music Generator'}
        </h1>
        <p className="text-gray-400 mt-2">
          {language === 'vi'
            ? 'Tạo prompt chi tiết cho các công cụ tạo nhạc AI (Suno, Udio, etc.)'
            : 'Generate detailed prompts for AI music tools (Suno, Udio, etc.)'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Prompt List */}
        <div className="lg:col-span-1">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-bold flex items-center">
                <Disc3 size={18} className="mr-2 text-brand-400" />
                {language === 'vi' ? 'Danh sách' : 'Tracks'}
              </h3>
              <button
                onClick={addNewPrompt}
                className="p-2 bg-brand-600 hover:bg-brand-500 rounded-lg transition-colors"
              >
                <Plus size={16} className="text-white" />
              </button>
            </div>

            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {prompts.map((prompt, idx) => (
                <div
                  key={prompt.id}
                  onClick={() => setActivePromptId(prompt.id)}
                  className={`p-3 rounded-lg cursor-pointer transition-all group ${
                    activePromptId === prompt.id
                      ? 'bg-brand-600/20 border border-brand-500/50'
                      : 'bg-gray-800/50 border border-gray-800 hover:border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                        prompt.status === 'ready' ? 'bg-green-500/20' :
                        prompt.status === 'generating' ? 'bg-yellow-500/20' : 'bg-gray-700'
                      }`}>
                        {prompt.status === 'generating' ? (
                          <RefreshCw size={14} className="text-yellow-400 animate-spin" />
                        ) : prompt.status === 'ready' ? (
                          <Check size={14} className="text-green-400" />
                        ) : (
                          <Music2 size={14} className="text-gray-400" />
                        )}
                      </div>
                      <div>
                        <p className="text-white text-sm font-medium">
                          Track {idx + 1}
                        </p>
                        <p className="text-xs text-gray-500">
                          {prompt.duration}s • {prompt.mood}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deletePrompt(prompt.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/20 rounded transition-all"
                    >
                      <Trash2 size={14} className="text-red-400" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel - Editor */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description Input */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <label className="block text-sm font-medium text-gray-300 mb-3">
              {language === 'vi' ? 'Mô tả nhạc muốn tạo' : 'Describe the music you want'}
            </label>
            <textarea
              value={activePrompt.description}
              onChange={(e) => updatePrompt(activePrompt.id, { description: e.target.value })}
              placeholder={language === 'vi'
                ? 'VD: Nhạc nền cho video quảng cáo sản phẩm công nghệ, hiện đại và năng động...'
                : 'E.g.: Background music for a tech product ad, modern and energetic...'}
              className="w-full h-32 bg-gray-950 border border-gray-800 rounded-xl p-4 text-white placeholder-gray-500 focus:ring-2 focus:ring-brand-500 outline-none resize-none"
            />
          </div>

          {/* Mood Selection */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <label className="block text-sm font-medium text-gray-300 mb-4">
              {language === 'vi' ? 'Tâm trạng / Mood' : 'Mood'}
            </label>
            <div className="grid grid-cols-4 gap-3">
              {moodPresets.map(mood => (
                <button
                  key={mood.id}
                  onClick={() => updatePrompt(activePrompt.id, { mood: mood.id })}
                  className={`p-3 rounded-xl border transition-all text-center ${
                    activePrompt.mood === mood.id
                      ? `bg-gradient-to-r ${mood.color} border-transparent text-white`
                      : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-600'
                  }`}
                >
                  <span className="text-2xl block mb-1">{mood.icon}</span>
                  <span className="text-xs font-medium">{mood.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Settings Row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Duration */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <label className="block text-sm font-medium text-gray-300 mb-3 flex items-center">
                <Clock size={16} className="mr-2 text-brand-400" />
                {language === 'vi' ? 'Thời lượng' : 'Duration'}
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="10"
                  max="180"
                  step="5"
                  value={activePrompt.duration}
                  onChange={(e) => updatePrompt(activePrompt.id, { duration: Number(e.target.value) })}
                  className="flex-1 accent-brand-500"
                />
                <span className="text-white font-bold min-w-[60px] text-right">
                  {activePrompt.duration}s
                </span>
              </div>
            </div>

            {/* Genre */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
              <label className="block text-sm font-medium text-gray-300 mb-3 flex items-center">
                <Radio size={16} className="mr-2 text-purple-400" />
                {language === 'vi' ? 'Thể loại' : 'Genre'}
              </label>
              <select
                value={activePrompt.genre}
                onChange={(e) => updatePrompt(activePrompt.id, { genre: e.target.value })}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg p-3 text-white focus:ring-2 focus:ring-brand-500 outline-none"
              >
                {genrePresets.map(genre => (
                  <option key={genre.id} value={genre.id}>{genre.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={generateMusicPrompt}
            disabled={isGenerating}
            className="w-full bg-gradient-to-r from-brand-600 to-purple-600 hover:from-brand-500 hover:to-purple-500 disabled:opacity-50 text-white py-4 rounded-xl font-bold flex items-center justify-center shadow-lg transition-all"
          >
            {isGenerating ? (
              <>
                <RefreshCw size={20} className="mr-2 animate-spin" />
                {language === 'vi' ? 'Đang tạo...' : 'Generating...'}
              </>
            ) : (
              <>
                <Wand2 size={20} className="mr-2" />
                {language === 'vi' ? 'Tạo Prompt Nhạc' : 'Generate Music Prompt'}
              </>
            )}
          </button>

          {/* Generated Result */}
          {activePrompt.generatedPrompt && (
            <div className="bg-gray-900 border border-green-500/30 rounded-xl p-6 animate-fadeIn">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-bold flex items-center">
                  <Sparkles size={18} className="mr-2 text-green-400" />
                  {language === 'vi' ? 'Prompt đã tạo' : 'Generated Prompt'}
                </h3>
                <button
                  onClick={copyPrompt}
                  className="flex items-center px-3 py-1.5 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300 transition-colors"
                >
                  {copied ? (
                    <><Check size={14} className="mr-1 text-green-400" /> Copied</>
                  ) : (
                    <><Copy size={14} className="mr-1" /> Copy</>
                  )}
                </button>
              </div>

              <div className="bg-black/40 rounded-lg p-4 mb-4">
                <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-wrap">
                  {activePrompt.generatedPrompt}
                </p>
              </div>

              {/* Additional Info */}
              <div className="grid grid-cols-3 gap-4">
                {activePrompt.genre && (
                  <div className="bg-gray-800/50 rounded-lg p-3 text-center">
                    <p className="text-xs text-gray-500 mb-1">Genre</p>
                    <p className="text-white font-medium capitalize">{activePrompt.genre}</p>
                  </div>
                )}
                {activePrompt.tempo && (
                  <div className="bg-gray-800/50 rounded-lg p-3 text-center">
                    <p className="text-xs text-gray-500 mb-1">Tempo</p>
                    <p className="text-white font-medium">{activePrompt.tempo}</p>
                  </div>
                )}
                {activePrompt.instruments && activePrompt.instruments.length > 0 && (
                  <div className="bg-gray-800/50 rounded-lg p-3 text-center">
                    <p className="text-xs text-gray-500 mb-1">Instruments</p>
                    <p className="text-white font-medium text-xs truncate">
                      {activePrompt.instruments.slice(0, 3).join(', ')}
                    </p>
                  </div>
                )}
              </div>

              {/* Usage Tips */}
              <div className="mt-4 p-4 bg-brand-500/10 border border-brand-500/20 rounded-lg">
                <p className="text-xs text-brand-300">
                  <strong>{language === 'vi' ? 'Mẹo:' : 'Tip:'}</strong>{' '}
                  {language === 'vi'
                    ? 'Copy prompt này và paste vào Suno AI, Udio, hoặc công cụ tạo nhạc AI khác để tạo nhạc nền.'
                    : 'Copy this prompt and paste into Suno AI, Udio, or other AI music tools to generate background music.'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MusicGenerator;
