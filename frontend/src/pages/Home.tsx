import React from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { ProblemSolutionSection } from '../components/home/ProblemSolutionSection';
import { HowItWorksPreview } from '../components/home/HowItWorksPreview';
import { UserRolesSection } from '../components/home/UserRolesSection';
import { FeaturesPreview } from '../components/home/FeaturesPreview';
import { ImpactSection } from '../components/home/ImpactSection';
import { HomeFeaturesOverview } from '../components/home/HomeFeaturesOverview';
import { HomeAboutSection } from '../components/home/HomeAboutSection';
import { CtaSection } from '../components/home/CtaSection';

export const Home: React.FC = () => {
  return (
    <div className="flex flex-col w-full">
      {/* 1. Hero Section: Immediate visual impact & core proposition */}
      <HeroSection />
      <ProblemSolutionSection />
      <HowItWorksPreview />
      <UserRolesSection />
      <FeaturesPreview />

      {/* 2. Short Value Proposition: 4 core pillars of connected surveillance */}
      <ImpactSection />

      {/* 3. Brief Features Overview: Concise highlight cards with link to /features */}
      <HomeFeaturesOverview />

      {/* 4. About Section: Grassroots mission & One-Health framework with link to /about */}
      <HomeAboutSection />

      {/* 5. Call to Action: Entry point to Login & Signup */}
      <CtaSection />
    </div>
  );
};

