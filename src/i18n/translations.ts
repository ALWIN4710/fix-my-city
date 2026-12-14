import type { ComplaintCategory, ComplaintSeverity, ComplaintStatus, Language, UserRole } from '../types/domain';

export interface Translations {
  appName: string;
  tagline: string;
  nav: {
    home: string;
    dashboard: string;
    report: string;
    map: string;
    passport: string;
    insights: string;
    howItWorks: string;
    about: string;
    admin: string;
  };
  roles: Record<UserRole, string>;
  categories: Record<ComplaintCategory, string>;
  severities: Record<ComplaintSeverity, string>;
  statuses: Record<ComplaintStatus, string>;
  auth: {
    signIn: string;
    signOut: string;
    register: string;
    email: string;
    password: string;
    fullName: string;
    phone: string;
    wardArea: string;
    welcomeBack: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    totalReports: string;
    activeIssues: string;
    resolvedIssues: string;
    savedIssues: string;
    myComplaints: string;
    savedTab: string;
    notificationsTab: string;
    allVerifiedTab: string;
    newComplaintBtn: string;
    viewPassport: string;
    supportIssue: string;
    supported: string;
    markAllRead: string;
  };
  report: {
    title: string;
    subtitle: string;
    issueTitle: string;
    description: string;
    category: string;
    severity: string;
    contactPhone: string;
    contactEmail: string;
    photoEvidence: string;
    photoEvidenceUpload: string;
    captureOrUpload: string;
    gpsLocation: string;
    detectGps: string;
    selectArea: string;
    address: string;
    submitBtn: string;
    duplicateWarning: string;
    aiNote: string;
    analyzePhotoBtn: string;
    analyzingPhoto: string;
    aiSuggestionsTitle: string;
    applyAiBtn: string;
    dismissAiBtn: string;
    recommendedDept: string;
    voiceTitle: string;
    startVoice: string;
    stopVoice: string;
    voicePlaceholder: string;
    applyVoiceBtn: string;
    voiceApplied: string;
    voiceUnsupported: string;
  };
  map: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allCategories: string;
    allStatuses: string;
    openPassport: string;
    showingCount: string;
  };
  passport: {
    title: string;
    searchPlaceholder: string;
    lookupBtn: string;
    timelineTitle: string;
    beforeAfterTitle: string;
    beforeLabel: string;
    afterLabel: string;
    pendingResolution: string;
    feedbackTitle: string;
    reopenTitle: string;
    reopenBtn: string;
    submitFeedbackBtn: string;
    departmentLabel: string;
    supportersLabel: string;
  };
  admin: {
    title: string;
    subtitle: string;
    verifyBtn: string;
    assignBtn: string;
    markInProgressBtn: string;
    resolveBtn: string;
    rejectBtn: string;
    markDuplicateBtn: string;
    selectDepartment: string;
    analyticsTitle: string;
    departmentQueueTitle: string;
  };
  insights: {
    title: string;
    subtitle: string;
    areaTab: string;
    beforeAfterTab: string;
    surveyTab: string;
    areaTrendsTitle: string;
    deptPerfTitle: string;
    beforeAfterGalleryTitle: string;
    surveyTitle: string;
    surveySubtitle: string;
    surveySubmitBtn: string;
    surveySuccess: string;
    totalResponses: string;
    avgSatisfaction: string;
    topPrioritiesTitle: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'FIX MY CITY',
    tagline: 'Coimbatore Smart Civic Complaint Platform',
    nav: {
      home: 'Home',
      dashboard: 'Dashboard',
      report: 'Report a Problem',
      map: 'Explore Issues',
      passport: 'Track Passport',
      insights: 'Insights & Survey',
      howItWorks: 'How It Works',
      about: 'About',
      admin: 'Admin & Dept',
    },
    roles: {
      citizen: 'Citizen',
      admin: 'Administrator',
      department: 'Department Official',
    },
    categories: {
      pothole_roads: 'Potholes & Roads',
      garbage_waste: 'Garbage & Waste',
      streetlight: 'Street Lighting',
      water_drainage: 'Water & Drainage',
      encroachment_safety: 'Encroachment & Safety',
      other: 'Other Civic Issue',
    },
    severities: {
      low: 'Low',
      medium: 'Medium',
      high: 'High',
      critical: 'Critical',
    },
    statuses: {
      submitted: 'Submitted',
      verified: 'Verified',
      assigned: 'Assigned',
      in_progress: 'In Progress',
      resolved: 'Resolved',
      rejected: 'Rejected',
      duplicate: 'Duplicate',
      reopened: 'Reopened',
    },
    auth: {
      signIn: 'Sign In',
      signOut: 'Sign Out',
      register: 'Create Citizen Account',
      email: 'Email Address',
      password: 'Password',
      fullName: 'Full Name',
      phone: 'Mobile Number',
      wardArea: 'Coimbatore Area / Ward',
      welcomeBack: 'Sign in to track complaints, vote on civic issues, and manage resolutions.',
    },
    dashboard: {
      title: 'Citizen Civic Hub',
      subtitle: 'Track your complaints, view saved issues, and stay updated on Coimbatore resolutions.',
      totalReports: 'My Reports',
      activeIssues: 'In Progress',
      resolvedIssues: 'Resolved',
      savedIssues: 'Saved Issues',
      myComplaints: 'My Complaints',
      savedTab: 'Saved Issues',
      notificationsTab: 'Notifications',
      allVerifiedTab: 'Verified City Issues',
      newComplaintBtn: 'Report New Issue',
      viewPassport: 'Open Problem Passport',
      supportIssue: 'Support',
      supported: 'Supported',
      markAllRead: 'Mark all read',
    },
    report: {
      title: 'Smart Complaint Registration',
      subtitle: 'Report civic issues in Coimbatore with photo evidence and GPS location.',
      issueTitle: 'Issue Title',
      description: 'Detailed Description',
      category: 'Problem Category',
      severity: 'Severity Level',
      contactPhone: 'Contact Phone',
      contactEmail: 'Contact Email (Optional)',
      photoEvidence: 'Photo Evidence (Camera / Upload)',
      photoEvidenceUpload: 'Photo Evidence (Upload)',
      captureOrUpload: 'Capture photo or upload image',
      gpsLocation: 'GPS & Location Detection',
      detectGps: 'Detect Current GPS',
      selectArea: 'Coimbatore Area / Ward',
      address: 'Street Address / Landmark',
      submitBtn: 'Submit Complaint & Generate Passport',
      duplicateWarning: 'Similar verified complaints found nearby within 250m. Consider supporting an existing issue instead of creating a duplicate.',
      aiNote: 'AI auto-triage suggestions require citizen confirmation and do not constitute official verification.',
      analyzePhotoBtn: 'Analyze Photo with AI',
      analyzingPhoto: 'Analyzing image...',
      aiSuggestionsTitle: 'AI Analysis Suggestions (Confirm to Apply)',
      applyAiBtn: 'Confirm & Apply Suggestions',
      dismissAiBtn: 'Dismiss',
      recommendedDept: 'Recommended Department',
      voiceTitle: 'AI Voice Complaint (Tamil & English)',
      startVoice: 'Start Voice Input',
      stopVoice: 'Stop Recording',
      voicePlaceholder: 'Your spoken Tamil or English complaint will appear here for editing...',
      applyVoiceBtn: 'Insert into Complaint',
      voiceApplied: 'Voice transcript and suggested category applied. Please review before submitting.',
      voiceUnsupported: 'Browser speech recognition is unavailable here. You can still type, edit, or test sample voice transcripts below.',
    },
    map: {
      title: 'Interactive Coimbatore City Map',
      subtitle: 'Explore verified civic complaints across Coimbatore powered by OpenStreetMap & Leaflet.',
      searchPlaceholder: 'Search by area, title, or Passport ID (e.g. FMC-2026-0001)...',
      allCategories: 'All Categories',
      allStatuses: 'All Statuses',
      openPassport: 'View Problem Passport',
      showingCount: 'complaints shown on map',
    },
    passport: {
      title: 'Problem Passport – Complaint Tracking',
      searchPlaceholder: 'Enter Passport ID (e.g. FMC-2026-0001)',
      lookupBtn: 'Lookup Passport',
      timelineTitle: 'Official Verification & Audit Timeline',
      beforeAfterTitle: 'Before & After Proof',
      beforeLabel: 'Citizen Reported Photo (Before)',
      afterLabel: 'Department Resolution Proof (After)',
      pendingResolution: 'Resolution photo will appear here once department work is completed.',
      feedbackTitle: 'Citizen Resolution Rating & Feedback',
      reopenTitle: 'Issue Not Properly Resolved?',
      reopenBtn: 'Request Reopening',
      submitFeedbackBtn: 'Submit Feedback',
      departmentLabel: 'Assigned Department',
      supportersLabel: 'Community Supporters',
    },
    admin: {
      title: 'Admin & Department Operations Center',
      subtitle: 'Verify incoming complaints, flag duplicates, assign departments, and record resolution proof.',
      verifyBtn: 'Verify Complaint',
      assignBtn: 'Assign Department',
      markInProgressBtn: 'Start Work',
      resolveBtn: 'Mark Resolved',
      rejectBtn: 'Reject',
      markDuplicateBtn: 'Flag Duplicate',
      selectDepartment: 'Select Department',
      analyticsTitle: 'Platform Analytics Snapshot',
      departmentQueueTitle: 'Complaint Moderation & Workflow Queue',
    },
    insights: {
      title: "Namma Area Insights & People's Voice",
      subtitle:
        'Area-wise Coimbatore trends, verified Before & After resolution proof, and Tamil Nadu People’s Voice Survey 2026.',
      areaTab: 'Namma Area Insights',
      beforeAfterTab: 'Before & After Proof',
      surveyTab: "People's Voice Survey 2026",
      areaTrendsTitle: 'Coimbatore Ward & Area Performance',
      deptPerfTitle: 'Department Resolution Performance',
      beforeAfterGalleryTitle: 'Verified Before & After Resolution Showcase',
      surveyTitle: "Tamil Nadu People's Voice Survey 2026",
      surveySubtitle:
        'Independent public survey analytics to help Coimbatore planners prioritize neighborhood improvements.',
      surveySubmitBtn: 'Submit Public Survey Response',
      surveySuccess: 'Thank you! Your voice has been added to the 2026 public civic survey.',
      totalResponses: 'Total Survey Responses',
      avgSatisfaction: 'Avg. Civic Satisfaction',
      topPrioritiesTitle: 'Top Citizen Priorities (Survey Analytics)',
    },
  },
  ta: {
    appName: 'FIX MY CITY',
    tagline: 'கோயம்புத்தூர் ஸ்மார்ட் நகர பொதுப் புகார் தளம்',
    nav: {
      home: 'முகப்பு',
      dashboard: 'முகப்புப் பலகை',
      report: 'புகார் பதிவு',
      map: 'பிரச்சனைகள்',
      passport: 'பாஸ்போர்ட்',
      insights: 'பகுதி & குரல்',
      howItWorks: 'செயல்முறை',
      about: 'எங்களைப் பற்றி',
      admin: 'நிர்வாகம் & துறை',
    },
    roles: {
      citizen: 'குடிமகன்',
      admin: 'நிர்வாகி',
      department: 'துறை அதிகாரி',
    },
    categories: {
      pothole_roads: 'சாலைப் பள்ளங்கள் & சாலைகள்',
      garbage_waste: 'குப்பை & கழிவு மேலாண்மை',
      streetlight: 'தெருவிளக்கு பழுது',
      water_drainage: 'குடிநீர் & வடிகால்',
      encroachment_safety: 'ஆக்கிரமிப்பு & பொது பாதுகாப்பு',
      other: 'பிற நகரப் புகார்கள்',
    },
    severities: {
      low: 'குறைவு',
      medium: 'நடுத்தரம்',
      high: 'அதிகம்',
      critical: 'மிக அவசரம்',
    },
    statuses: {
      submitted: 'சமர்ப்பிக்கப்பட்டது',
      verified: 'சரிபார்க்கப்பட்டது',
      assigned: 'துறைக்கு ஒதுக்கப்பட்டது',
      in_progress: 'பணி நடைபெறுகிறது',
      resolved: 'தீர்க்கப்பட்டது',
      rejected: 'நிராகரிக்கப்பட்டது',
      duplicate: 'நகல் புகார்',
      reopened: 'மீண்டும் திறக்கப்பட்டது',
    },
    auth: {
      signIn: 'உள்நுழைய',
      signOut: 'வெளியேறு',
      register: 'புதிய கணக்கு தொடங்கு',
      email: 'மின்னஞ்சல் முகவரி',
      password: 'கடவுச்சொல்',
      fullName: 'முழுப் பெயர்',
      phone: 'கைபேசி எண்',
      wardArea: 'கோயம்புத்தூர் பகுதி / வார்டு',
      welcomeBack: 'புகார்களைக் கண்காணிக்கவும் வாக்களிக்கவும் உள்நுழையவும்.',
    },
    dashboard: {
      title: 'குடிமகன் சேவை மையம்',
      subtitle: 'உங்கள் புகார்கள், சேமித்த சிக்கல்கள் மற்றும் தீர்வு நிலைகளைப் பார்க்கவும்.',
      totalReports: 'என் புகார்கள்',
      activeIssues: 'செயல்பாட்டில்',
      resolvedIssues: 'தீர்க்கப்பட்டவை',
      savedIssues: 'சேமித்தவை',
      myComplaints: 'எனது புகார்கள்',
      savedTab: 'சேமித்த புகார்கள்',
      notificationsTab: 'அறிவிப்புகள்',
      allVerifiedTab: 'சரிபார்க்கப்பட்ட நகரப் புகார்கள்',
      newComplaintBtn: 'புதிய புகார் பதிவு',
      viewPassport: 'பாஸ்போர்ட் திறக்கவும்',
      supportIssue: 'ஆதரவு',
      supported: 'ஆதரிக்கப்பட்டது',
      markAllRead: 'அனைத்தையும் படித்ததாகக் குறி',
    },
    report: {
      title: 'ஸ்மார்ட் புகார் பதிவு',
      subtitle: 'புகைப்பட ஆதாரம் மற்றும் GPS இருப்பிடத்துடன் கோயம்புத்தூர் புகார்களைப் பதிவு செய்யவும்.',
      issueTitle: 'புகார் தலைப்பு',
      description: 'விரிவான விளக்கம்',
      category: 'புகார் வகை',
      severity: 'தீவிர நிலை',
      contactPhone: 'தொடர்பு எண்',
      contactEmail: 'மின்னஞ்சல் (விருப்பம்)',
      photoEvidence: 'புகைப்பட ஆதாரம் (கேமரா / பதிவேற்றம்)',
      photoEvidenceUpload: 'புகைப்பட ஆதாரம் (பதிவேற்றம்)',
      captureOrUpload: 'புகைப்படம் எடுக்கவும் அல்லது பதிவேற்றவும்',
      gpsLocation: 'GPS & இருப்பிடக் கண்டறிதல்',
      detectGps: 'தற்போதைய GPS கண்டறி',
      selectArea: 'கோயம்புத்தூர் பகுதி',
      address: 'தெரு முகவரி / அடையாளம்',
      submitBtn: 'புகார் சமர்ப்பி & பாஸ்போர்ட் உருவாக்கு',
      duplicateWarning: '250 மீட்டருக்குள் இதே போன்ற சரிபார்க்கப்பட்ட புகார் உள்ளது. நகலைத் தவிர்த்து அதை ஆதரிக்கலாம்.',
      aiNote: 'AI பரிந்துரைகளுக்கு குடிமகனின் உறுதிப்படுத்தல் அவசியம்; இது அதிகாரப்பூர்வ சரிபார்ப்பு அல்ல.',
      analyzePhotoBtn: 'AI மூலம் படத்தை பகுப்பாய்வு செய்',
      analyzingPhoto: 'படம் பகுப்பாய்வு செய்யப்படுகிறது...',
      aiSuggestionsTitle: 'AI பகுப்பாய்வு பரிந்துரைகள் (உறுதிப்படுத்தி சேர்க்கவும்)',
      applyAiBtn: 'உறுதிப்படுத்தி நிரப்புக',
      dismissAiBtn: 'நீக்கு',
      recommendedDept: 'பரிந்துரைக்கப்பட்ட துறை',
      voiceTitle: 'AI குரல் புகார் (தமிழ் & ஆங்கிலம்)',
      startVoice: 'குரல் பதிவு தொடங்கு',
      stopVoice: 'பதிவை நிறுத்து',
      voicePlaceholder: 'நீங்கள் பேசும் தமிழ் அல்லது ஆங்கில புகார் இங்கே உரையாகத் தோன்றும்...',
      applyVoiceBtn: 'புகாரில் சேர்க்கவும்',
      voiceApplied: 'குரல் உரை மற்றும் பரிந்துரைக்கப்பட்ட வகை சேர்க்கப்பட்டது. சமர்ப்பிக்கும் முன் சரிபார்க்கவும்.',
      voiceUnsupported: 'இந்த உலாவியில் நேரடி குரல் பதிவு இல்லை; கீழே மாதிரி வாக்கியங்களைப் பயன்படுத்தலாம் அல்லது தட்டச்சு செய்யலாம்.',
    },
    map: {
      title: 'கோயம்புத்தூர் ஊடாடும் நகர வரைபடம்',
      subtitle: 'OpenStreetMap மூலம் கோயம்புத்தூர் முழுவதிலும் சரிபார்க்கப்பட்ட புகார்களைக் காண்க.',
      searchPlaceholder: 'பகுதி, தலைப்பு அல்லது பாஸ்போர்ட் எண் தேடுக...',
      allCategories: 'அனைத்து வகைகள்',
      allStatuses: 'அனைத்து நிலைகள்',
      openPassport: 'பாஸ்போர்ட் காண்க',
      showingCount: 'புகார்கள் வரைபடத்தில் காட்டப்படுகின்றன',
    },
    passport: {
      title: 'பிராப்ளம் பாஸ்போர்ட் – புகார் கண்காணிப்பு',
      searchPlaceholder: 'பாஸ்போர்ட் எண் உள்ளிடவும் (எ.கா. FMC-2026-0001)',
      lookupBtn: 'தேடுக',
      timelineTitle: 'அதிகாரப்பூர்வ சரிபார்ப்பு & பணி வரலாறு',
      beforeAfterTitle: 'முன் & பின் ஆதாரம்',
      beforeLabel: 'குடிமகன் பதிவிட்ட புகைப்படம் (முன்)',
      afterLabel: 'துறை தீர்வுப் புகைப்படம் (பின்)',
      pendingResolution: 'பணி முடிந்ததும் தீர்வுப் புகைப்படம் இங்கே தோன்றும்.',
      feedbackTitle: 'குடிமகன் மதிப்பீடு & கருத்து',
      reopenTitle: 'சிக்கல் முழுமையாகத் தீர்க்கப்படவில்லையா?',
      reopenBtn: 'மீண்டும் திறக்க கோரு',
      submitFeedbackBtn: 'கருத்தைச் சமர்ப்பி',
      departmentLabel: 'ஒதுக்கப்பட்ட துறை',
      supportersLabel: 'ஆதரவாளர்கள்',
    },
    admin: {
      title: 'நிர்வாகம் & துறை செயல்பாட்டு மையம்',
      subtitle: 'புகார்களைச் சரிபார்க்கவும், நகல்களைக் குறிக்கவும், துறைகளுக்கு ஒதுக்கவும்.',
      verifyBtn: 'சரிபார்',
      assignBtn: 'துறை ஒதுக்கு',
      markInProgressBtn: 'பணி தொடங்கு',
      resolveBtn: 'தீர்க்கப்பட்டதாகக் குறி',
      rejectBtn: 'நிராகரி',
      markDuplicateBtn: 'நகல் எனக் குறி',
      selectDepartment: 'துறையைத் தேர்ந்தெடுக்கவும்',
      analyticsTitle: 'தளப் பகுப்பாய்வு சுருக்கம்',
      departmentQueueTitle: 'புகார் சரிபார்ப்பு & பணிப் பட்டியல்',
    },
    insights: {
      title: 'நம்ம பகுதி ஆய்வு & மக்கள் குரல்',
      subtitle:
        'கோயம்புத்தூர் பகுதி வாரியான புகார் போக்குகள், முன் & பின் தீர்வு ஆதாரங்கள் மற்றும் தமிழ்நாடு மக்கள் குரல் கருத்துக்கணிப்பு 2026.',
      areaTab: 'நம்ம பகுதி ஆய்வு',
      beforeAfterTab: 'முன் & பின் ஆதாரம்',
      surveyTab: 'மக்கள் குரல் கருத்துக்கணிப்பு 2026',
      areaTrendsTitle: 'கோயம்புத்தூர் பகுதி வாரியான செயல்பாடு',
      deptPerfTitle: 'துறை வாரியான தீர்வு விகிதம்',
      beforeAfterGalleryTitle: 'சரிபார்க்கப்பட்ட முன் & பின் தீர்வுத் தொகுப்பு',
      surveyTitle: 'தமிழ்நாடு மக்கள் குரல் கருத்துக்கணிப்பு 2026',
      surveySubtitle:
        'கோயம்புத்தூர் நகர மேம்பாட்டிற்கு முன்னுரிமை அளிக்க உதவும் தனி பொதுக் கருத்துக்கணிப்பு.',
      surveySubmitBtn: 'கருத்துக்கணிப்பைச் சமர்ப்பி',
      surveySuccess: 'நன்றி! உங்கள் கருத்து 2026 பொதுக் கருத்துக்கணிப்பில் சேர்க்கப்பட்டது.',
      totalResponses: 'மொத்த பதில்கள்',
      avgSatisfaction: 'சராசரி திருப்தி மதிப்பீடு',
      topPrioritiesTitle: 'மக்களின் முக்கிய முன்னுரிமைகள்',
    },
  },
};
