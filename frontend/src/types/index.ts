export type Language = 'en' | 'mr' | 'hi';

export type UserRole = 'farmer' | 'vet' | 'officer';

export interface NavItem {
  key: string;
  label: string;
  path: string;
}

export interface FeatureItem {
  id: string;
  iconName: string;
  title: string;
  description: string;
  category?: 'farmer' | 'vet' | 'officer' | 'connected';
}

export interface StepItem {
  step: string;
  title: string;
  subtitle?: string;
  description: string;
  role?: string;
  iconName: string;
}

export interface RoleCardItem {
  id: UserRole;
  title: string;
  iconName: string;
  emoji: string;
  badge: string;
  description: string;
  bulletPoints: string[];
  ctaText: string;
  path: string;
}

export interface ImpactItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
}

export interface TranslationSchema {
  // Common / Global
  appName: string;
  appShortName: string;
  tagline: string;
  getStarted: string;
  learnMore: string;
  seeHowItWorks: string;
  viewAllFeatures: string;
  login: string;
  signup: string;
  logout: string;
  submit: string;
  cancel: string;
  backToHome: string;
  loading: string;
  success: string;
  error: string;

  // Language selector
  selectLanguage: string;
  languages: {
    en: string;
    mr: string;
    hi: string;
  };

  // Navigation
  nav: {
    home: string;
    howItWorks: string;
    features: string;
    about: string;
    login: string;
    signup: string;
    farmerApp: string;
    vetApp: string;
    officerDashboard: string;
  };

  // User Menu (Authenticated state)
  userMenu: {
    myPortal: string;
    profile: string;
    roleTag: {
      farmer: string;
      vet: string;
      officer: string;
    };
    signedInAs: string;
    logout: string;
    viewModule: string;
  };

  // Home Page
  home: {
    hero: {
      badge: string;
      heading: string;
      subheading: string;
      primaryBtn: string;
      secondaryBtn: string;
      keyPoints: {
        livestock: string;
        earlyDetection: string;
        connectedVets: string;
      };
    };
    problem: {
      badge: string;
      heading: string;
      description: string;
      issues: {
        lateReporting: { title: string; desc: string };
        incompleteRecords: { title: string; desc: string };
        diagnosticGaps: { title: string; desc: string };
        unconnectedCare: { title: string; desc: string };
        limitedVisibility: { title: string; desc: string };
      };
      solutionHeading: string;
      solutionSubheading: string;
      pipeline: {
        farmer: { title: string; desc: string };
        vet: { title: string; desc: string };
        lab: { title: string; desc: string };
        government: { title: string; desc: string };
      };
    };
    howItWorksPreview: {
      badge: string;
      heading: string;
      subheading: string;
      steps: StepItem[];
      ctaBtn: string;
    };
    userRoles: {
      badge: string;
      heading: string;
      subheading: string;
      roles: RoleCardItem[];
    };
    featuresPreview: {
      badge: string;
      heading: string;
      subheading: string;
      items: FeatureItem[];
      ctaBtn: string;
    };
    featuresOverview: {
      badge: string;
      heading: string;
      subheading: string;
      items: {
        id: string;
        title: string;
        description: string;
        iconName: string;
        tag: string;
      }[];
      ctaBtn: string;
    };
    aboutOverview: {
      badge: string;
      heading: string;
      subheading: string;
      oneHealthTitle: string;
      oneHealthDesc: string;
      grassrootsTitle: string;
      grassrootsDesc: string;
      ctaBtn: string;
    };
    impact: {
      badge: string;
      heading: string;
      subheading: string;
      items: ImpactItem[];
    };
    cta: {
      heading: string;
      subheading: string;
      primaryBtn: string;
      secondaryBtn: string;
    };
  };

  // How It Works Page
  howItWorksPage: {
    badge: string;
    heading: string;
    subheading: string;
    intro: string;
    lifecycleHeading: string;
    lifecycleSubheading: string;
    lifecycleSteps: {
      number: string;
      title: string;
      actor: string;
      desc: string;
      iconName: string;
    }[];
  };

  // Features Page
  featuresPage: {
    badge: string;
    heading: string;
    subheading: string;
    categories: {
      id: string;
      title: string;
      badge: string;
      description: string;
      features: {
        title: string;
        desc: string;
        iconName: string;
      }[];
    }[];
  };

  // About Page
  aboutPage: {
    badge: string;
    heading: string;
    subheading: string;
    whyNeeded: {
      heading: string;
      content: string[];
    };
    challenges: {
      heading: string;
      items: { title: string; desc: string }[];
    };
    whoWeServe: {
      heading: string;
      items: { title: string; desc: string; iconName: string }[];
    };
    whyEarlyDetection: {
      heading: string;
      content: string;
      points: string[];
    };
    vision: {
      heading: string;
      quote: string;
      coreValues: { title: string; desc: string }[];
    };
  };

  // Login Page
  loginPage: {
    title: string;
    subtitle: string;
    roleLabel: string;
    roles: {
      farmer: string;
      vet: string;
      officer: string;
    };
    identifierLabel: string;
    identifierPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    otpOption: string;
    usePasswordOption: string;
    otpSentMsg: string;
    getOtpBtn: string;
    verifyOtpBtn: string;
    otpInputPlaceholder: string;
    rememberMe: string;
    forgotPassword: string;
    submitBtn: string;
    noAccount: string;
    signupLink: string;
    demoNote: string;
    errors: {
      invalidCredentials: string;
      userNotFound: string;
      fillAllFields: string;
      roleMismatch: string;
    };
  };

  // Signup Page
  signupPage: {
    title: string;
    subtitle: string;
    step1Title: string;
    step1Subtitle: string;
    step2Title: string;
    roles: {
      farmer: { title: string; desc: string; tag: string };
      vet: { title: string; desc: string; tag: string };
      officer: { title: string; desc: string; tag: string };
    };
    fields: {
      fullName: string;
      fullNamePlaceholder: string;
      mobile: string;
      mobilePlaceholder: string;
      email: string;
      emailPlaceholder: string;
      password: string;
      passwordPlaceholder: string;
      confirmPassword: string;
      confirmPasswordPlaceholder: string;
      villagePincode: string;
      villagePlaceholder: string;
      livestockCount: string;
      livestockPlaceholder: string;
      vetRegNo: string;
      vetRegPlaceholder: string;
      districtAssigned: string;
      districtPlaceholder: string;
      department: string;
      departmentPlaceholder: string;
      jurisdiction: string;
      jurisdictionPlaceholder: string;
    };
    termsText: string;
    termsLink: string;
    submitBtn: string;
    hasAccount: string;
    loginLink: string;
    successMessage: string;
    demoNote: string;
    errors: {
      passwordMismatch: string;
      mobileExists: string;
      fillRequired: string;
    };
  };

  // Unauthorized Access Page
  unauthorizedPage: {
    badge: string;
    title: string;
    message: string;
    description: string;
    currentRoleLabel: string;
    requiredRoleLabel: string;
    goToMyPortal: string;
    returnHome: string;
    switchAccount: string;
  };

  // Placeholders
  placeholders: {
    farmer: {
      title: string;
      badge: string;
      subtitle: string;
      statusNotice: string;
      phaseNotice: string;
      upcomingHighlights: string[];
      returnHome: string;
      exploreFeatures: string;
    };
    vet: {
      title: string;
      badge: string;
      subtitle: string;
      statusNotice: string;
      phaseNotice: string;
      upcomingHighlights: string[];
      returnHome: string;
      exploreFeatures: string;
    };
    officer: {
      title: string;
      badge: string;
      subtitle: string;
      statusNotice: string;
      phaseNotice: string;
      upcomingHighlights: string[];
      returnHome: string;
      exploreFeatures: string;
    };
  };

  // Farmer Module (Phase 3 Complete)
  farmerModule: {
    nav: {
      dashboard: string;
      animals: string;
      registerAnimal: string;
      reportProblem: string;
      cases: string;
      passport: string;
      vaccinations: string;
      advisories: string;
      biosecurityAssessment: string;
      profile: string;
      portalTitle: string;
      backToWebsite: string;
    };
    dashboard: {
      welcomeBadge: string;
      welcomeTitle: string;
      welcomeSub: string;
      stats: {
        totalAnimals: string;
        activeCases: string;
        upcomingVaccines: string;
        activeAdvisories: string;
      };
      quickActionsTitle: string;
      quickActions: {
        registerAnimal: { title: string; desc: string };
        reportProblem: { title: string; desc: string };
        viewCases: { title: string; desc: string };
        vaccinationSchedule: { title: string; desc: string };
      };
      recentCasesTitle: string;
      viewAllCases: string;
      upcomingVaccinesTitle: string;
      viewAllVaccines: string;
      latestAdvisoryTitle: string;
      viewAllAdvisories: string;
      noRecentActivity: string;
    };
    animals: {
      title: string;
      subtitle: string;
      addNewBtn: string;
      searchPlaceholder: string;
      filterAll: string;
      species: {
        cow: string;
        buffalo: string;
        goat: string;
        sheep: string;
        poultry: string;
        other: string;
      };
      healthStatus: {
        healthy: string;
        sick: string;
        under_observation: string;
        recovered: string;
      };
      ageLabel: string;
      breedLabel: string;
      tagLabel: string;
      genderLabel: string;
      ownerLabel: string;
      viewPassport: string;
      editAnimal: string;
      deleteAnimal: string;
      deleteConfirm: string;
      emptyTitle: string;
      emptyDesc: string;
    };
    addAnimal: {
      title: string;
      subtitle: string;
      fields: {
        name: string;
        namePlaceholder: string;
        type: string;
        breed: string;
        breedPlaceholder: string;
        gender: string;
        male: string;
        female: string;
        age: string;
        agePlaceholder: string;
        tagId: string;
        tagIdPlaceholder: string;
        photo: string;
        photoHint: string;
        village: string;
        villagePlaceholder: string;
        ownerName: string;
        ownerNamePlaceholder: string;
        animalCategory: string;
        animalCategoryPlaceholder: string;
        customAnimalName: string;
        customAnimalNamePlaceholder: string;
        validationCategory: string;
        validationCustomType: string;
      };
      smartPhoto: {
        takePhoto: string;
        takePhotoSub: string;
        gallery: string;
        gallerySub: string;
        dragDrop: string;
        dragDropSub: string;
        samplePhotos: string;
        samplePhotosSub: string;
        changePhoto: string;
        removePhoto: string;
        cropPhoto: string;
        cropTitle: string;
        zoom: string;
        rotate: string;
        applyCrop: string;
        cancelCrop: string;
        aiRecognitionTitle: string;
        aiConfidence: string;
        aiDetectedAnimal: string;
        aiDetectedBreed: string;
        aiAutoFillBreed: string;
        aiFutureBadge: string;
        aiBcsScore: string;
        aiWeightEst: string;
        aiDiseaseCheck: string;
        aiQuality: string;
        statusReady: string;
        statusUploaded: string;
        statusSample: string;
        errorInvalid: string;
        errorSize: string;
        errorFormat: string;
      };
      submitBtn: string;
      cancelBtn: string;
      successMsg: string;
    };
    report: {
      title: string;
      subtitle: string;
      questionTitle: string;
      selectAnimal: string;
      selectAnimalPlaceholder: string;
      symptomsTitle: string;
      symptomsHint: string;
      symptoms: {
        notEating: string;
        fever: string;
        cough: string;
        diarrhea: string;
        weakness: string;
        eyeProblem: string;
        skinProblem: string;
        difficultyWalking: string;
        other: string;
      };
      photoSectionTitle: string;
      photoHint: string;
      voiceSectionTitle: string;
      voiceHint: string;
      voiceRecordBtn: string;
      voiceRecording: string;
      voiceRecordedSuccess: string;
      descSectionTitle: string;
      descPlaceholder: string;
      submitBtn: string;
      successMsg: string;
      emergencyNotice: string;
    };
    cases: {
      title: string;
      subtitle: string;
      filterAll: string;
      status: {
        pending: string;
        under_review: string;
        resolved: string;
      };
      reportedOn: string;
      symptomsReported: string;
      assignedDoctor: string;
      doctorAdvice: string;
      noDoctorAssigned: string;
      emptyTitle: string;
      emptyDesc: string;
      reportNewProblemBtn: string;
    };
    passport: {
      title: string;
      subtitle: string;
      selectAnimalPrompt: string;
      healthCardTitle: string;
      timelineTitle: string;
      types: {
        registration: string;
        symptom: string;
        vaccination: string;
        treatment: string;
      };
      noRecords: string;
    };
    vaccination: {
      title: string;
      subtitle: string;
      tabs: {
        upcoming: string;
        completed: string;
        missed: string;
      };
      dueDate: string;
      completedOn: string;
      vaccineTarget: string;
      markCompletedBtn: string;
      campNoticeTitle: string;
      campNoticeDesc: string;
      emptyTitle: string;
      emptyDesc: string;
    };
    advisories: {
      title: string;
      subtitle: string;
      severity: {
        urgent: string;
        high: string;
        normal: string;
        info: string;
      };
      guidelinesTitle: string;
      actionTipsTitle: string;
      sourceLabel: string;
      publishedOn: string;
    };
    profile: {
      title: string;
      subtitle: string;
      farmerDetailsTitle: string;
      fullName: string;
      mobile: string;
      village: string;
      pincode: string;
      totalLivestock: string;
      languagePrefTitle: string;
      saveBtn: string;
      successMsg: string;
    };
    biosecurityPage: {
      badge: string;
      title: string;
      subtitle: string;
      startAssessmentBtn: string;
      retakeBtn: string;
      questionCounter: string;
      nextQuestionBtn: string;
      prevQuestionBtn: string;
      submitAssessmentBtn: string;
      scoreTitle: string;
      riskLevelTitle: string;
      recommendationsTitle: string;
      categoryBreakdownTitle: string;
      categories: {
        herdHealth: string;
        hygieneDisposal: string;
        isolationQuarantine: string;
        movementTrade: string;
        exposureVectors: string;
      };
      riskLevels: {
        low: string;
        medium: string;
        high: string;
      };
    };
  };

  // Veterinarian / Para-vet Module (Phase 4 Complete)
  vetModule: {
    nav: {
      dashboard: string;
      cases: string;
      examination: string;
      treatment: string;
      samples: string;
      vaccination: string;
      history: string;
      routePlanning: string;
      escalation: string;
      profile: string;
      portalTitle: string;
      backToWebsite: string;
    };
    dashboard: {
      welcomeBadge: string;
      welcomeTitle: string;
      welcomeSub: string;
      stats: {
        totalCases: string;
        pendingCases: string;
        underReview: string;
        resolvedCases: string;
        vaccinationTasks: string;
        todaysVisits: string;
      };
      quickActionsTitle: string;
      quickActions: {
        viewCases: { title: string; desc: string };
        newExam: { title: string; desc: string };
        vaccinationTasks: { title: string; desc: string };
        sampleCollection: { title: string; desc: string };
      };
      priorityTriageTitle: string;
      viewAllCases: string;
      routeOverviewTitle: string;
      viewRoutePlan: string;
    };
    cases: {
      title: string;
      subtitle: string;
      searchPlaceholder: string;
      filters: {
        all: string;
        pending: string;
        under_review: string;
        resolved: string;
        escalated: string;
      };
      priority: {
        critical: string;
        urgent: string;
        routine: string;
      };
      columns: {
        caseId: string;
        animal: string;
        farmer: string;
        date: string;
        status: string;
        actions: string;
      };
      viewDetails: string;
      emptyTitle: string;
      emptyDesc: string;
    };
    caseDetails: {
      title: string;
      subtitle: string;
      backToQueue: string;
      animalInfoTitle: string;
      farmerInfoTitle: string;
      caseInfoTitle: string;
      actionsTitle: string;
      acceptCaseBtn: string;
      markUnderReviewBtn: string;
      resolveCaseBtn: string;
      escalateCaseBtn: string;
      aiPanelTitle: string;
      aiDemoBadge: string;
      suspectedConditionsTitle: string;
      recommendedChecksTitle: string;
      suggestedActionsTitle: string;
      zoonoticWarningTitle: string;
      logExamBtn: string;
      prescribeTxBtn: string;
      collectSampleBtn: string;
    };
    examination: {
      title: string;
      subtitle: string;
      selectCase: string;
      selectCasePlaceholder: string;
      temperature: string;
      temperaturePlaceholder: string;
      weight: string;
      weightPlaceholder: string;
      respiratory: string;
      mucousMembrane: string;
      rumenMotility: string;
      physicalObs: string;
      physicalObsPlaceholder: string;
      clinicalDiagnosis: string;
      clinicalDiagnosisPlaceholder: string;
      saveExamBtn: string;
      successMsg: string;
      recentExamsTitle: string;
    };
    treatment: {
      title: string;
      subtitle: string;
      selectCase: string;
      medicineName: string;
      medicinePlaceholder: string;
      dosage: string;
      dosagePlaceholder: string;
      duration: string;
      durationPlaceholder: string;
      frequency: string;
      instructions: string;
      instructionsPlaceholder: string;
      followUpDate: string;
      saveTreatmentBtn: string;
      successMsg: string;
      previousRxTitle: string;
    };
    samples: {
      title: string;
      subtitle: string;
      selectCase: string;
      sampleType: string;
      collectionDate: string;
      storageTemp: string;
      destinationLab: string;
      notes: string;
      notesPlaceholder: string;
      generateLabelBtn: string;
      successMsg: string;
      collectedSamplesTitle: string;
      types: {
        blood: string;
        serum: string;
        nasal_swab: string;
        oral_swab: string;
        tissue: string;
        milk: string;
        fecal: string;
        skin_scraping: string;
      };
      statuses: {
        collected: string;
        in_transit: string;
        analyzing: string;
        completed: string;
      };
    };
    vaccination: {
      title: string;
      subtitle: string;
      dueBadge: string;
      markCompletedBtn: string;
      markMissedBtn: string;
      batchNumberLabel: string;
      batchNumberPlaceholder: string;
      confirmCompletedTitle: string;
      emptyTitle: string;
      emptyDesc: string;
    };
    history: {
      title: string;
      subtitle: string;
      searchPrompt: string;
      searchPlaceholder: string;
      fullTimelineTitle: string;
      noAnimalFound: string;
    };
    routePlanning: {
      title: string;
      subtitle: string;
      todaysScheduleTitle: string;
      mapPlaceholderTitle: string;
      mapPlaceholderSubtitle: string;
      markVisitedBtn: string;
      visitedBadge: string;
      totalDistance: string;
      stopsCount: string;
    };
    escalation: {
      title: string;
      subtitle: string;
      selectCase: string;
      targetAuthority: string;
      priority: string;
      reason: string;
      reasonPlaceholder: string;
      clinicalNotes: string;
      clinicalNotesPlaceholder: string;
      submitBtn: string;
      successMsg: string;
      escalatedCasesTitle: string;
      targets: {
        dvo_officer: string;
        specialist_pathologist: string;
        state_epidemiologist: string;
        central_lab: string;
      };
    };
    profile: {
      title: string;
      subtitle: string;
      doctorDetailsTitle: string;
      fullName: string;
      mobile: string;
      designation: string;
      vetRegNo: string;
      assignedArea: string;
      languagePrefTitle: string;
      saveBtn: string;
      successMsg: string;
    };
  };

  // Government Officer Module (Phase 5)
  officerModule: {
    nav: {
      portalTitle: string;
      backToWebsite: string;
      dashboard: string;
      cases: string;
      riskMap: string;
      riskIntelligence: string;
      vaccination: string;
      labs: string;
      workload: string;
      advisories: string;
      outbreaks: string;
      earlyWarning: string;
      zoonoticMonitoring: string;
      resources: string;
      oneHealth: string;
      audit: string;
      profile: string;
    };
    dashboard: {
      welcomeBadge: string;
      welcomeTitle: string;
      welcomeSub: string;
      kpis: {
        totalCases: string;
        activeCases: string;
        highRiskCases: string;
        resolvedCases: string;
        vaccinationCoverage: string;
        pendingLabReports: string;
      };
      charts: {
        diseaseTrendsTitle: string;
        diseaseTrendsSubtitle: string;
        casesByDistrictTitle: string;
        casesByDistrictSubtitle: string;
        vaccinationProgressTitle: string;
        vaccinationProgressSubtitle: string;
        monthlyReportsTitle: string;
        monthlyReportsSubtitle: string;
      };
      quickOutbreakAlertTitle: string;
      viewOutbreaksBtn: string;
    };
    cases: {
      title: string;
      subtitle: string;
      searchPlaceholder: string;
      filters: {
        allDistricts: string;
        allStatuses: string;
        dateRange: string;
      };
      columns: {
        caseId: string;
        animalType: string;
        district: string;
        status: string;
        assignedVet: string;
        date: string;
        actions: string;
      };
      viewDetails: string;
      emptyTitle: string;
      emptyDesc: string;
    };
    riskMap: {
      title: string;
      subtitle: string;
      riskLegendTitle: string;
      lowRisk: string;
      mediumRisk: string;
      highRisk: string;
      districtMatrixTitle: string;
      quarantineEnforced: string;
      activeWatch: string;
      normal: string;
      mapCanvasTitle: string;
      mapCanvasSubtitle: string;
      mapGisNotice: string;
    };
    vaccination: {
      title: string;
      subtitle: string;
      stats: {
        totalAnimals: string;
        vaccinated: string;
        pending: string;
        missed: string;
      };
      districtCoverageTitle: string;
      monthlyTrendTitle: string;
    };
    labs: {
      title: string;
      subtitle: string;
      searchPlaceholder: string;
      statuses: {
        collected: string;
        in_transit: string;
        analyzing: string;
        completed: string;
      };
      columns: {
        sampleId: string;
        animal: string;
        collectionDate: string;
        labStatus: string;
        destinationLab: string;
        actions: string;
      };
      emptyTitle: string;
      emptyDesc: string;
    };
    workload: {
      title: string;
      subtitle: string;
      distributionTitle: string;
      capacityUtilization: string;
      overloadNotice: string;
      columns: {
        vetName: string;
        district: string;
        assignedCases: string;
        resolvedCases: string;
        pendingCases: string;
        utilization: string;
        status: string;
      };
    };
    advisories: {
      title: string;
      subtitle: string;
      createTitle: string;
      titleField: string;
      titlePlaceholder: string;
      categoryField: string;
      districtField: string;
      contentField: string;
      contentPlaceholder: string;
      severityField: string;
      publishBtn: string;
      activeAdvisoriesTitle: string;
      publishedOn: string;
      successMsg: string;
    };
    outbreaks: {
      title: string;
      subtitle: string;
      activeClustersTitle: string;
      diseaseCategoryTitle: string;
      containmentStatus: string;
      affectedCount: string;
      trendRate: string;
    };
    resources: {
      title: string;
      subtitle: string;
      reallocateBtn: string;
      availableVets: string;
      availableVaccines: string;
      rapidKits: string;
      mobileUnits: string;
      quarantineUnits: string;
      allocationModalTitle: string;
      confirmAllocationBtn: string;
      successMsg: string;
    };
    oneHealth: {
      title: string;
      subtitle: string;
      pillarAnimal: string;
      pillarPublic: string;
      pillarEnv: string;
      syncLabel: string;
      sourceLabel: string;
    };
    audit: {
      title: string;
      subtitle: string;
      columns: {
        user: string;
        role: string;
        action: string;
        module: string;
        timestamp: string;
        status: string;
      };
    };
    profile: {
      title: string;
      subtitle: string;
      officerInfoTitle: string;
      fullName: string;
      department: string;
      designation: string;
      region: string;
      officerId: string;
      languagePrefTitle: string;
      saveBtn: string;
      successMsg: string;
    };
    riskIntelligencePage: {
      badge: string;
      title: string;
      subtitle: string;
      kpis: {
        totalDistricts: string;
        highRiskDistricts: string;
        avgBiosecurity: string;
        totalReports: string;
      };
      filters: {
        all: string;
        high: string;
        medium: string;
        low: string;
        searchPlaceholder: string;
        sortBy: string;
      };
      charts: {
        riskVsBiosecurityTitle: string;
        riskVsBiosecuritySubtitle: string;
        densityVsReportsTitle: string;
        densityVsReportsSubtitle: string;
        riskDistributionTitle: string;
        riskDistributionSubtitle: string;
      };
      card: {
        biosecurityScore: string;
        weatherRisk: string;
        livestockDensity: string;
        diseaseReports: string;
        primaryRisk: string;
        recommendedAction: string;
      };
    };
    earlyWarningPage: {
      badge: string;
      title: string;
      subtitle: string;
      kpis: {
        redAlerts: string;
        yellowAlerts: string;
        greenAlerts: string;
        totalAlerts: string;
      };
      filters: {
        allSeverities: string;
        red: string;
        yellow: string;
        green: string;
        allTypes: string;
        highRisk: string;
        lowVaccination: string;
        increaseReports: string;
        searchPlaceholder: string;
      };
      card: {
        district: string;
        date: string;
        severity: string;
        recommendation: string;
        triggerMetric: string;
        affectedSpecies: string;
        pathogen: string;
        acknowledgeBtn: string;
        issueAdvisoryBtn: string;
        resolvedBtn: string;
      };
    };
    zoonoticMonitoringPage: {
      badge: string;
      title: string;
      subtitle: string;
      kpis: {
        totalAnimalCases: string;
        highRiskDistricts: string;
        humanExposures: string;
        avgHumanRiskScore: string;
      };
    };
  };

  // Footer
  footer: {
    description: string;
    quickLinksTitle: string;
    rolesTitle: string;
    supportTitle: string;
    links: {
      home: string;
      howItWorks: string;
      features: string;
      about: string;
      farmerApp: string;
      vetApp: string;
      officerDashboard: string;
      contact: string;
      privacyPolicy: string;
      terms: string;
    };
    taglineBottom: string;
    disclaimer: string;
    allRightsReserved: string;
  };
}
