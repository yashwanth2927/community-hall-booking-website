/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookingProvider, useBooking } from './context/BookingContext';
import { Header } from './components/Header';
import { HomePage } from './pages/HomePage';
import { YourDetailsPage } from './pages/YourDetailsPage';
import { FindYourHallPage } from './pages/FindYourHallPage';
import { HallTourPage } from './pages/HallTourPage';
import { ChooseYourDatePage } from './pages/ChooseYourDatePage';
import { MenuSelectionPage } from './pages/MenuSelectionPage';
import { PlanYourArrangementsPage } from './pages/PlanYourArrangementsPage';
import { PaymentPage } from './pages/PaymentPage';
import { BookingConfirmedPage } from './pages/BookingConfirmedPage';
import { RateYourExperiencePage } from './pages/RateYourExperiencePage';
import { ThankYouPage } from './pages/ThankYouPage';
import { VerifyPassPage } from './pages/VerifyPassPage';
import { AiPlannerModal } from './components/AiPlannerModal';
import { AuthProvider } from './context/AuthContext';

function AppRouter() {
  const { route, dataSyncError } = useBooking();

  const renderPage = () => {
    switch (route) {
      case '/book/details':
        return <YourDetailsPage />;
      case '/book/halls':
        return <FindYourHallPage />;
      case '/book/tour':
        return <HallTourPage />;
      case '/book/date':
        return <ChooseYourDatePage />;
      case '/book/menu':
        return <MenuSelectionPage />;
      case '/book/arrangements':
        return <PlanYourArrangementsPage />;
      case '/book/payment':
        return <PaymentPage />;
      case '/book/confirmed':
        return <BookingConfirmedPage />;
      case '/reviews/new':
        return <RateYourExperiencePage />;
      case '/book/thank-you':
        return <ThankYouPage />;
      case '/verify-pass':
        return <VerifyPassPage />;
      case '/':
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body antialiased flex flex-col">
      <Header />
      {dataSyncError && (
        <p
          role="alert"
          className="w-full bg-error-container px-4 py-2 text-center font-body text-body-sm text-on-error-container"
        >
          {dataSyncError}
        </p>
      )}
      {renderPage()}
      <AiPlannerModal />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BookingProvider>
        <AppRouter />
      </BookingProvider>
    </AuthProvider>
  );
}
