import { useState } from 'react';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './components/dashboard/Dashboard';
import { UploadView } from './components/upload/UploadView';
import { ReviewScreen } from './components/review/ReviewScreen';
import { ReportList } from './components/reports/ReportList';
import { ReportDetails } from './components/reports/ReportDetails';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [processingData, setProcessingData] = useState<{ file: File, text: string } | null>(null);
  const [selectedReportId, setSelectedReportId] = useState<number | null>(null);

  const handleProcessingComplete = (file: File, text: string) => {
    setProcessingData({ file, text });
    setCurrentView('review');
  };

  const handleSaveComplete = () => {
    setProcessingData(null);
    setCurrentView('reports');
  };

  const handleReportSelect = (id: number) => {
    setSelectedReportId(id);
    setCurrentView('report_details');
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'upload':
        return <UploadView onProcessingComplete={handleProcessingComplete} />;
      case 'review':
        if (!processingData) return <Dashboard />;
        return (
          <ReviewScreen
            file={processingData.file}
            text={processingData.text}
            onBack={() => setCurrentView('upload')}
            onSave={handleSaveComplete}
          />
        );
      case 'reports':
        return <ReportList onSelect={handleReportSelect} />;
      case 'report_details':
        if (!selectedReportId) return <ReportList onSelect={handleReportSelect} />;
        return <ReportDetails reportId={selectedReportId} onBack={() => setCurrentView('reports')} />;
      default:
        return <Dashboard />;
    }
  }

  return (
    <Layout currentView={currentView} onNavigate={setCurrentView}>
      {renderView()}
    </Layout>
  )
}

export default App
