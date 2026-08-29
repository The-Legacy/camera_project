import { HashRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './Layout';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { PhotosPage } from '@/features/photos/PhotosPage';
import { TripsPage } from '@/features/trips/TripsPage';
import { TripDetailPage } from '@/features/trips/TripDetailPage';
import { BirdsPage } from '@/features/birds/BirdsPage';
import { BirdSpeciesDetailPage } from '@/features/birds/BirdSpeciesDetailPage';
import { EditingPage } from '@/features/editing/EditingPage';
import { AnalyticsPage } from '@/features/analytics/AnalyticsPage';
import { SettingsPage } from '@/features/settings/SettingsPage';

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="photos" element={<PhotosPage />} />
          <Route path="trips" element={<TripsPage />} />
          <Route path="trips/:tripId" element={<TripDetailPage />} />
          <Route path="birds" element={<BirdsPage />} />
          <Route path="birds/:speciesId" element={<BirdSpeciesDetailPage />} />
          <Route path="editing" element={<EditingPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
