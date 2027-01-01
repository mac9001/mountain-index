import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ComparePage } from './pages/ComparePage';
import { GroupPage } from './pages/GroupPage';
import { HomePage } from './pages/HomePage';
import { RangeDetailPage } from './pages/RangeDetailPage';
import { RangesPage } from './pages/RangesPage';
import { SubrangeDetailPage } from './pages/SubrangeDetailPage';
import { SubrangesPage } from './pages/SubrangesPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage } from './pages/StaticPages';

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/ranges/" element={<RangesPage />} />
        <Route path="/ranges" element={<RangesPage />} />
        <Route path="/ranges/:id/" element={<RangeDetailPage />} />
        <Route path="/ranges/:id" element={<RangeDetailPage />} />
        <Route path="/subranges/" element={<SubrangesPage />} />
        <Route path="/subranges" element={<SubrangesPage />} />
        <Route path="/subranges/:id/" element={<SubrangeDetailPage />} />
        <Route path="/subranges/:id" element={<SubrangeDetailPage />} />
        <Route path="/continents/:id/" element={<GroupPage kind="continent" />} />
        <Route path="/continents/:id" element={<GroupPage kind="continent" />} />
        <Route path="/origins/:id/" element={<GroupPage kind="origin" />} />
        <Route path="/origins/:id" element={<GroupPage kind="origin" />} />
        <Route path="/compare/" element={<ComparePage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/about/" element={<AboutPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact/" element={<ContactPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy/" element={<PrivacyPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms/" element={<TermsPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Layout>
  );
}
