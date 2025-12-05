
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import ScriptGenerator from './pages/ScriptGenerator';
import VideoGenerator from './pages/VideoGenerator';
import AgentDirector from './pages/AgentDirector';
import AudioGenerator from './pages/AudioGenerator';
import PostProduction from './pages/PostProduction';
import SettingsPage from './pages/Settings';
import CharacterStudio from './pages/CharacterStudio';
import LiveBrainstorm from './pages/LiveBrainstorm';
import AIClips from './pages/AIClips';
import CreativeMatrixPage from './pages/CreativeMatrix';
import TrendPulse from './pages/TrendPulse';
import PromptLibrary from './pages/PromptLibrary';
import Projects from './pages/Projects';
import MagicProducer from './pages/MagicProducer';
import SocialScheduler from './pages/SocialScheduler';
import RealEstateAgent from './pages/RealEstateAgent';
import Newsroom from './pages/Newsroom';
import PodcastVisualizer from './pages/PodcastVisualizer';
import InteractiveStory from './pages/InteractiveStory';
// NEW PAGES
import Analytics from './pages/Analytics';
import MusicGenerator from './pages/MusicGenerator';
import AssetManager from './pages/AssetManager';
import TemplateMarketplace from './pages/TemplateMarketplace';
import BatchProcessing from './pages/BatchProcessing';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import ErrorBoundary from './components/ErrorBoundary';
import WelcomeScreen from './components/WelcomeScreen';

const AppRoutes = () => {
  const { t } = useLanguage();
  return (
    <Layout>
      <Routes>
        {/* Dashboard & Overview */}
        <Route path="/" element={<Dashboard />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/projects" element={<Projects />} />

        {/* Quick Start Tools */}
        <Route path="/magic" element={<MagicProducer />} />

        {/* Specialized Producers */}
        <Route path="/real-estate" element={<RealEstateAgent />} />
        <Route path="/newsroom" element={<Newsroom />} />
        <Route path="/podcast" element={<PodcastVisualizer />} />
        <Route path="/interactive" element={<InteractiveStory />} />

        {/* Content Strategy */}
        <Route path="/library" element={<PromptLibrary />} />
        <Route path="/marketplace" element={<TemplateMarketplace />} />
        <Route path="/matrix" element={<CreativeMatrixPage />} />
        <Route path="/trend" element={<TrendPulse />} />

        {/* Script & Ideation */}
        <Route path="/script" element={<ScriptGenerator />} />
        <Route path="/shorts" element={<ScriptGenerator />} />
        <Route path="/live" element={<LiveBrainstorm />} />
        <Route path="/batch" element={<BatchProcessing />} />

        {/* Production */}
        <Route path="/video" element={<VideoGenerator />} />
        <Route path="/audio" element={<AudioGenerator />} />
        <Route path="/music" element={<MusicGenerator />} />
        <Route path="/clips" element={<AIClips />} />
        <Route path="/agents" element={<AgentDirector />} />

        {/* Post-Production */}
        <Route path="/post" element={<PostProduction />} />
        <Route path="/assets" element={<AssetManager />} />

        {/* Character & Studio */}
        <Route path="/studio" element={<CharacterStudio />} />

        {/* Distribution */}
        <Route path="/scheduler" element={<SocialScheduler />} />

        {/* Settings */}
        <Route path="/settings" element={<SettingsPage />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
};

const App: React.FC = () => {
  const [showWelcome, setShowWelcome] = useState(true);

  useEffect(() => {
    // Check if user has visited before
    const hasVisited = sessionStorage.getItem('has_visited');
    if (hasVisited) setShowWelcome(false);
  }, []);

  const handleEnterApp = () => {
    setShowWelcome(false);
    sessionStorage.setItem('has_visited', 'true');
  };

  return (
    <ErrorBoundary>
      <LanguageProvider>
        {showWelcome ? (
           <WelcomeScreen onEnter={handleEnterApp} />
        ) : (
           <Router>
             <AppRoutes />
           </Router>
        )}
      </LanguageProvider>
    </ErrorBoundary>
  );
};

export default App;
