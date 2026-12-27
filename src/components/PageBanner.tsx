import React from 'react';
import { IMAGES } from '../data/halls';
import { ResilientImage } from './ResilientImage';
import { useBooking, RoutePath } from '../context/BookingContext';

interface PageBannerProps {
  kicker: string;
  title: string;
}

export const PageBanner: React.FC<PageBannerProps> = ({ kicker, title }) => {
  return (
    <section className="relative h-52 flex items-center overflow-hidden">
      <ResilientImage
        src={IMAGES.heroBanquet}
        alt="Community Hall banquet interior"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-dark-brown/75" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-page-margin w-full flex flex-col gap-2">
        <span className="font-label text-label-md uppercase tracking-widest text-accent-gold">
          {kicker}
        </span>
        <h1 className="font-display text-display-md-mobile md:text-display-md text-on-primary">
          {title}
        </h1>
      </div>
    </section>
  );
};

interface ProgressCardProps {
  label: string;
  percentLabel: string;
  percentValue: number;
  isSuccess?: boolean;
  backTo: { path: RoutePath; label: string };
}

export const ProgressCard: React.FC<ProgressCardProps> = ({
  label,
  percentLabel,
  percentValue,
  isSuccess = false,
  backTo,
}) => {
  const { navigate } = useBooking();

  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => navigate(backTo.path)}
            className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-low px-4 py-1.5 text-label-md font-label text-on-surface hover:border-primary hover:text-primary transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              arrow_back
            </span>
            {backTo.label}
          </button>
          <span
            className={`font-label text-label-lg ${
              isSuccess ? 'text-success' : 'text-primary'
            }`}
          >
            {label}
          </span>
        </div>
        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
          {percentLabel}
        </span>
      </div>
      <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-200 ${
            isSuccess ? 'bg-success' : 'bg-primary'
          }`}
          style={{ width: `${percentValue}%` }}
        />
      </div>
    </div>
  );
};
