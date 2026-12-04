import type { UILanguage } from "../types/project.ts";

export interface TranslationStrings {
  navHome: string;
  navProjects: string;
  navTemplates: string;
  navSettings: string;
  navUsage: string;
  navHelp: string;
  newChatTitle: string;
  darkMode: string;
  langToggleLabel: string;
  filterAll: string;
  filterRecent: string;
  filterStarred: string;
  newProject: string;
  newProjectShort: string;
  untitledProject: string;
  online: string;
  you: string;
  tabChat: string;
  tabPreview: string;
  tabCode: string;
  deviceDesktop: string;
  deviceTablet: string;
  deviceMobile: string;
  send: string;
  stop: string;
  justBuild: string;
  cancel: string;
  continue: string;
  save: string;
  test: string;
  testing: string;
  verified: string;
  edit: string;
  done: string;
  back: string;
  delete: string;
  rename: string;
  star: string;
  unstar: string;
  open: string;
  openPreview: string;
  hidePreview: string;
  viewCode: string;
  refresh: string;
  copyCode: string;
  copied: string;
  downloadHtml: string;
  undo: string;
  redo: string;
  retry: string;
  inputPlaceholder: string;
  searchProjectsPlaceholder: string;
  searchSettingsPlaceholder: string;
  greetingHeading: string;
  emptyChatSubtitle: string;
  emptySidebarTitle: string;
  emptySidebarSubtitle: string;
  emptyPreviewTitle: string;
  emptyPreviewSubtitle: string;
  emptyCodeTitle: string;
  emptyCodeSubtitle: string;
  buildingCodeStatus: string;
  thinkingStatus: string;
  websiteReadyLabel: string;
  versionLabel: string;
  noVersionsYet: string;
  renameModalTitle: string;
  renameModalPlaceholder: string;
  deleteModalTitle: string;
  deleteModalBody: string;
  keyMissingTitle: string;
  keyMissingSubtitle: string;
  addKeyButton: string;
  useAntigravityButton: string;
  selectModelTitle: string;
  modelsWord: string;
  shownInChat: string;
  allModelsLabel: string;
  activeBadge: string;
  hideModel: string;
  showModel: string;
  modelNamePlaceholder: string;
  projectsPageTitle: string;
  projectsPageSubtitle: string;
  templatesPageTitle: string;
  templatesPageSubtitle: string;
  useTemplate: string;
  settingsPageTitle: string;
  settingsPageSubtitle: string;
  apiKeysTitle: string;
  apiKeysSubtitle: string;
  defaultsTitle: string;
  defaultsSubtitle: string;
  defaultEngineLabel: string;
  defaultModelLabel: string;
  planCreditsTitle: string;
  preferencesTitle: string;
  preferencesSubtitle: string;
  localStorageTitle: string;
  localStorageSubtitle: string;
  savedProjectsCount: string;
  savedVersionsCount: string;
  exportBackup: string;
  clearWorkspace: string;
  clearWorkspaceConfirm: string;
  usagePageTitle: string;
  usagePageSubtitle: string;
  helpPageTitle: string;
  helpPageSubtitle: string;
  voiceListening: string;
  voiceNotSupported: string;
  attachFileTooltip: string;
  toastCopied: string;
  toastDownloaded: string;
  toastCreated: string;
  toastRenamed: string;
  toastDeleted: string;
  toastMovedToTrash: string;
  toastRestored: string;
  toastStarred: string;
  toastUnstarred: string;
  toastBuilt: string;
  toastUndo: string;
  toastRedo: string;
  toastExported: string;
  toastRefreshed: string;
  toastModelsRefreshed: string;
  toastKeySaved: string;
  toastStopped: string;
  toastSettingsReset: string;
  toastCacheCleared: string;
  toastErrorGeneric: string;
  errorHeadline: string;
  projectsSidebarLabel: string;
  messagesCount: string;
  websiteType: string;
  mobileAppType: string;
}

export const TRANSLATIONS: Record<UILanguage, TranslationStrings> = {
  en: {
    navHome: "Chat",
    navProjects: "Projects",
    navTemplates: "Templates",
    navSettings: "Settings",
    navUsage: "Usage",
    navHelp: "Help",
    newChatTitle: "New Chat",
    darkMode: "Dark",
    langToggleLabel: "हिन्दी",
    filterAll: "All",
    filterRecent: "Recent",
    filterStarred: "Starred",
    newProject: "New Project",
    newProjectShort: "+ New project",
    untitledProject: "New Website",
    online: "Online",
    you: "You",
    tabChat: "Chat",
    tabPreview: "Preview",
    tabCode: "Code",
    deviceDesktop: "Desktop",
    deviceTablet: "Tablet",
    deviceMobile: "Mobile",
    send: "Send",
    stop: "Stop",
    justBuild: "Just Build",
    cancel: "Cancel",
    continue: "Continue",
    save: "Save",
    test: "Test",
    testing: "Testing...",
    verified: "Verified",
    edit: "Edit",
    done: "Done",
    back: "Back",
    delete: "Delete",
    rename: "Rename",
    star: "Star",
    unstar: "Starred",
    open: "Open",
    openPreview: "Open Preview",
    hidePreview: "Hide Preview",
    viewCode: "View Code",
    refresh: "Refresh",
    copyCode: "Copy Code",
    copied: "Copied",
    downloadHtml: "Download HTML",
    undo: "Undo",
    redo: "Redo",
    retry: "Retry",
    inputPlaceholder: "Kya banana hai? Likhiye... (type / for commands)",
    searchProjectsPlaceholder: "Search your projects...",
    searchSettingsPlaceholder: "Search settings...",
    greetingHeading: "How can I help you today?",
    emptyChatSubtitle:
      "Describe your website or app in Hindi, Hinglish, or English. Attach a logo or screenshot, type / for slash commands, or use voice.",
    emptySidebarTitle: "No matching projects",
    emptySidebarSubtitle: "Start a new chat or switch the filter above.",
    emptyPreviewTitle: "Live preview appears here",
    emptyPreviewSubtitle:
      "Answer BHANU RAM BARIHA AI's quick questions or tap \"Just Build\" to see your website pop open right here.",
    emptyCodeTitle: "HTML code appears here",
    emptyCodeSubtitle:
      "Once BHANU RAM BARIHA AI generates your website, inspect, copy, or download the complete single-file HTML here.",
    buildingCodeStatus: "Building your website with BHANU RAM BARIHA AI...",
    thinkingStatus: "BHANU RAM BARIHA AI is replying...",
    websiteReadyLabel: "Website Ready",
    versionLabel: "Version",
    noVersionsYet: "No builds yet",
    renameModalTitle: "Rename Chat",
    renameModalPlaceholder: "Enter project name",
    deleteModalTitle: "Delete Project",
    deleteModalBody:
      "This removes the project from your active list. If 30-day Trash is enabled, you can restore it anytime from Settings.",
    keyMissingTitle: "Is engine ke liye API key chahiye",
    keyMissingSubtitle:
      "Add your API key in Settings to unlock this engine, or keep building right away with Antigravity (Gemini).",
    addKeyButton: "Add key",
    useAntigravityButton: "Use Antigravity",
    selectModelTitle: "Select model",
    modelsWord: "models",
    shownInChat: "Shown in chat",
    allModelsLabel: "ALL MODELS",
    activeBadge: "Active",
    hideModel: "Hide",
    showModel: "Show",
    modelNamePlaceholder: "Custom model label",
    projectsPageTitle: "Your Projects",
    projectsPageSubtitle:
      "All websites and apps stored safely in your browser. Open any project to continue editing via chat.",
    templatesPageTitle: "Starter Templates",
    templatesPageSubtitle:
      "Pick a ready-made idea to launch a new project and customize every detail in conversation.",
    useTemplate: "Use Template",
    settingsPageTitle: "Settings & Preferences",
    settingsPageSubtitle:
      "Themes, appearance, AI agents, plugins, slash commands, checkpoints, backups, and diagnostics.",
    apiKeysTitle: "Engine API Keys",
    apiKeysSubtitle:
      "Stored locally in your browser, masked in the UI, and never logged. Antigravity uses AI Studio automatically.",
    defaultsTitle: "Default Engine & Model",
    defaultsSubtitle: "Used whenever you start a new chat or project.",
    defaultEngineLabel: "Default engine",
    defaultModelLabel: "Default model",
    planCreditsTitle: "BHANU RAM BARIHA AI Plan Credits (Local)",
    preferencesTitle: "Interface Preferences",
    preferencesSubtitle: "Customize theme and app interface language.",
    localStorageTitle: "Browser Local Storage",
    localStorageSubtitle:
      "Projects and version history are stored locally on this device.",
    savedProjectsCount: "Saved Projects",
    savedVersionsCount: "Saved HTML Versions",
    exportBackup: "Export Backup",
    clearWorkspace: "Reset Local Projects",
    clearWorkspaceConfirm: "Reset all local projects?",
    usagePageTitle: "Usage & Message Credits",
    usagePageSubtitle:
      "Track your 5-hour and 7-day BHANU RAM BARIHA AI message credits and activity across Antigravity, OpenCode, and Codex.",
    helpPageTitle: "BHANU RAM BARIHA AI Guide & Tips",
    helpPageSubtitle:
      "Everything you need to build, edit, preview, and export websites and mobile web apps in minutes.",
    voiceListening: "Listening... speak in Hindi or English",
    voiceNotSupported: "Voice typing is not supported in this browser.",
    attachFileTooltip: "Attach image, logo, or reference file",
    toastCopied: "Copied to clipboard",
    toastDownloaded: "File downloaded",
    toastCreated: "Started new chat",
    toastRenamed: "Project renamed",
    toastDeleted: "Project deleted",
    toastMovedToTrash: "Moved project to Trash (kept for 30 days)",
    toastRestored: "Restored successfully",
    toastStarred: "Added to Starred",
    toastUnstarred: "Removed from Starred",
    toastBuilt: "Website generated and preview updated",
    toastUndo: "Reverted to previous version",
    toastRedo: "Restored next version",
    toastExported: "Backup exported",
    toastRefreshed: "Preview refreshed",
    toastModelsRefreshed: "Model list refreshed",
    toastKeySaved: "API key saved locally",
    toastStopped: "Stopped AI reply",
    toastSettingsReset: "Settings restored to defaults",
    toastCacheCleared: "Cache cleared",
    toastErrorGeneric: "Could not reach BHANU RAM BARIHA AI. Tap Retry to try again.",
    errorHeadline: "Could not reach BHANU RAM BARIHA AI",
    projectsSidebarLabel: "Projects",
    messagesCount: "messages",
    websiteType: "Website",
    mobileAppType: "Mobile App",
  },
  hi: {
    navHome: "चैट",
    navProjects: "प्रोजेक्ट्स",
    navTemplates: "टेम्पलेट्स",
    navSettings: "सेटिंग्स",
    navUsage: "उपयोग",
    navHelp: "मदद",
    newChatTitle: "नई चैट",
    darkMode: "डार्क",
    langToggleLabel: "हिन्दी",
    filterAll: "सभी",
    filterRecent: "हाल के",
    filterStarred: "स्टार किए",
    newProject: "नया प्रोजेक्ट",
    newProjectShort: "+ नया प्रोजेक्ट",
    untitledProject: "नई वेबसाइट",
    online: "ऑनलाइन",
    you: "आप",
    tabChat: "चैट",
    tabPreview: "प्रीव्यू",
    tabCode: "कोड",
    deviceDesktop: "डेस्कटॉप",
    deviceTablet: "टैबलेट",
    deviceMobile: "मोबाइल",
    send: "भेजें",
    stop: "रोकें",
    justBuild: "सीधा बनाओ",
    cancel: "रद्द करें",
    continue: "आगे बढ़ें",
    save: "सेव करें",
    test: "टेस्ट",
    testing: "टेस्ट हो रहा...",
    verified: "वेरीफाइड",
    edit: "एडिट",
    done: "पूर्ण",
    back: "वापस",
    delete: "हटाएं",
    rename: "नाम बदलें",
    star: "स्टार करें",
    unstar: "स्टार किया",
    open: "खोलें",
    openPreview: "प्रीव्यू खोलें",
    hidePreview: "प्रीव्यू छिपाएं",
    viewCode: "कोड देखें",
    refresh: "रिफ्रेश",
    copyCode: "कोड कॉपी करें",
    copied: "कॉपी हो गया",
    downloadHtml: "HTML डाउनलोड",
    undo: "अनडू",
    redo: "रीडू",
    retry: "फिर कोशिश करें",
    inputPlaceholder: "क्या बनाना है? लिखिए... (कमांड के लिए / दबाएं)",
    searchProjectsPlaceholder: "अपने प्रोजेक्ट्स खोजें...",
    searchSettingsPlaceholder: "सेटिंग्स खोजें...",
    greetingHeading: "आज क्या बनाना है?",
    emptyChatSubtitle:
      "हिन्दी, हिंग्लिश या अंग्रेज़ी में बताएं। लोगो/फ़ोटो जोड़ें, / से कमांड चुनें या माइक से बोलें।",
    emptySidebarTitle: "कोई प्रोजेक्ट नहीं मिला",
    emptySidebarSubtitle: "नया प्रोजेक्ट शुरू करें या ऊपर फ़िल्टर बदलें।",
    emptyPreviewTitle: "लाइव प्रीव्यू यहाँ दिखेगा",
    emptyPreviewSubtitle:
      "BHANU RAM BARIHA AI के सवालों का जवाब दें या \"सीधा बनाओ\" दबाएं और तुरंत अपनी वेबसाइट देखें।",
    emptyCodeTitle: "HTML कोड यहाँ दिखेगा",
    emptyCodeSubtitle:
      "वेबसाइट बनने के बाद आप पूरा सिंगल-फ़ाइल HTML कोड यहाँ देख, कॉपी और डाउनलोड कर सकते हैं।",
    buildingCodeStatus: "BHANU RAM BARIHA AI आपकी वेबसाइट बना रहा है...",
    thinkingStatus: "BHANU RAM BARIHA AI जवाब लिख रहा है...",
    websiteReadyLabel: "वेबसाइट तैयार है",
    versionLabel: "वर्ज़न",
    noVersionsYet: "अभी कोई बिल्ड नहीं",
    renameModalTitle: "चैट का नाम बदलें",
    renameModalPlaceholder: "प्रोजेक्ट का नाम लिखें",
    deleteModalTitle: "प्रोजेक्ट हटाएं",
    deleteModalBody:
      "यह प्रोजेक्ट आपकी सूची से हट जाएगा। यदि 30-दिन का ट्रैश चालू है तो आप इसे सेटिंग्स से वापस ला सकते हैं।",
    keyMissingTitle: "Is engine ke liye API key chahiye",
    keyMissingSubtitle:
      "इस इंजन को चलाने के लिए सेटिंग्स में API key जोड़ें, या तुरंत Antigravity (Gemini) के साथ वेबसाइट बनाएं।",
    addKeyButton: "Add key",
    useAntigravityButton: "Use Antigravity",
    selectModelTitle: "मॉडल चुनें",
    modelsWord: "मॉडल्स",
    shownInChat: "चैट में दिखाएं",
    allModelsLabel: "ALL MODELS",
    activeBadge: "Active",
    hideModel: "छिपाएं",
    showModel: "दिखाएं",
    modelNamePlaceholder: "मॉडल का नाम",
    projectsPageTitle: "आपके प्रोजेक्ट्स",
    projectsPageSubtitle:
      "आपके सभी प्रोजेक्ट्स इस ब्राउज़र में सुरक्षित हैं। किसी भी प्रोजेक्ट को खोलकर चैट से बदलाव करें।",
    templatesPageTitle: "स्टार्टर टेम्पलेट्स",
    templatesPageSubtitle:
      "किसी भी तैयार आइडिया से नया प्रोजेक्ट शुरू करें और चैट में अपनी पसंद से बदलें।",
    useTemplate: "टेम्पलेट चुनें",
    settingsPageTitle: "सेटिंग्स और पसंद",
    settingsPageSubtitle:
      "थीम, भाषा, AI एजेंट्स, प्लगइन्स, स्लैश कमांड्स, बैकअप और डायग्नोस्टिक्स नियंत्रित करें।",
    apiKeysTitle: "इंजन API Keys",
    apiKeysSubtitle:
      "ये केवल आपके ब्राउज़र में सेव होती हैं, छिपी रहती हैं और कभी लॉग नहीं होतीं।",
    defaultsTitle: "डिफ़ॉल्ट इंजन और मॉडल",
    defaultsSubtitle: "हर नई चैट इसी इंजन और मॉडल के साथ शुरू होगी।",
    defaultEngineLabel: "डिफ़ॉल्ट इंजन",
    defaultModelLabel: "डिफ़ॉल्ट मॉडल",
    planCreditsTitle: "BHANU RAM BARIHA AI प्लान क्रेडिट्स",
    preferencesTitle: "इंटरफ़ेस पसंद",
    preferencesSubtitle: "डार्क मोड और ऐप की भाषा बदलें।",
    localStorageTitle: "ब्राउज़र लोकल स्टोरेज",
    localStorageSubtitle:
      "प्रोजेक्ट्स और वर्ज़न हिस्ट्री इसी डिवाइस पर सेव रहते हैं।",
    savedProjectsCount: "सेव प्रोजेक्ट्स",
    savedVersionsCount: "सेव HTML वर्ज़न",
    exportBackup: "बैकअप डाउनलोड",
    clearWorkspace: "लोकल प्रोजेक्ट्स रीसेट",
    clearWorkspaceConfirm: "सभी लोकल प्रोजेक्ट्स रीसेट करें?",
    usagePageTitle: "उपयोग और मैसेज क्रेडिट्स",
    usagePageSubtitle:
      "अपने 5-घंटे और 7-दिन के क्रेडिट्स और तीनों इंजन का उपयोग देखें।",
    helpPageTitle: "BHANU RAM BARIHA AI गाइड और टिप्स",
    helpPageSubtitle:
      "चैट से वेबसाइट और मोबाइल वेब ऐप बनाने, एडिट करने और डाउनलोड करने के आसान टिप्स।",
    voiceListening: "सुन रहा हूँ... हिन्दी या अंग्रेज़ी में बोलें",
    voiceNotSupported: "इस ब्राउज़र में वॉइस टाइपिंग उपलब्ध नहीं है।",
    attachFileTooltip: "इमेज, लोगो या फ़ाइल जोड़ें",
    toastCopied: "क्लिपबोर्ड पर कॉपी हो गया",
    toastDownloaded: "फ़ाइल डाउनलोड हो गई",
    toastCreated: "नई चैट शुरू हुई",
    toastRenamed: "प्रोजेक्ट का नाम बदल गया",
    toastDeleted: "प्रोजेक्ट हटा दिया गया",
    toastMovedToTrash: "प्रोजेक्ट ट्रैश में भेजा गया (30 दिन सुरक्षित)",
    toastRestored: "सफलतापूर्वक वापस आ गया",
    toastStarred: "स्टार सूची में जोड़ा गया",
    toastUnstarred: "स्टार सूची से हटाया गया",
    toastBuilt: "वेबसाइट बन गई और प्रीव्यू अपडेट हो गया",
    toastUndo: "पिछले वर्ज़न पर वापस आ गए",
    toastRedo: "अगला वर्ज़न वापस आ गया",
    toastExported: "बैकअप डाउनलोड हो गया",
    toastRefreshed: "प्रीव्यू रिफ्रेश हो गया",
    toastModelsRefreshed: "मॉडल सूची अपडेट हो गई",
    toastKeySaved: "API key सेव हो गई",
    toastStopped: "AI का जवाब रोका गया",
    toastSettingsReset: "सेटिंग्स डिफ़ॉल्ट पर रीसेट हो गईं",
    toastCacheCleared: "कैश साफ़ हो गया",
    toastErrorGeneric: "BHANU RAM BARIHA AI से संपर्क नहीं हो पाया। फिर कोशिश करें।",
    errorHeadline: "Could not reach BHANU RAM BARIHA AI",
    projectsSidebarLabel: "प्रोजेक्ट्स",
    messagesCount: "मैसेज",
    websiteType: "वेबसाइट",
    mobileAppType: "मोबाइल ऐप",
  },
  hinglish: {
    navHome: "Chat",
    navProjects: "Projects",
    navTemplates: "Templates",
    navSettings: "Settings",
    navUsage: "Usage",
    navHelp: "Help",
    newChatTitle: "Nayi Chat",
    darkMode: "Dark",
    langToggleLabel: "Hinglish",
    filterAll: "Sabhi",
    filterRecent: "Recent",
    filterStarred: "Starred",
    newProject: "Naya Project",
    newProjectShort: "+ Naya project",
    untitledProject: "Nayi Website",
    online: "Online",
    you: "Aap",
    tabChat: "Chat",
    tabPreview: "Preview",
    tabCode: "Code",
    deviceDesktop: "Desktop",
    deviceTablet: "Tablet",
    deviceMobile: "Mobile",
    send: "Bhejein",
    stop: "Rokein",
    justBuild: "Sidha Banao",
    cancel: "Cancel",
    continue: "Aage Badhein",
    save: "Save",
    test: "Test",
    testing: "Test ho raha...",
    verified: "Verified",
    edit: "Edit",
    done: "Done",
    back: "Wapas",
    delete: "Delete",
    rename: "Naam Badlein",
    star: "Star",
    unstar: "Starred",
    open: "Kholein",
    openPreview: "Preview Kholein",
    hidePreview: "Preview Chhupayein",
    viewCode: "Code Dekhein",
    refresh: "Refresh",
    copyCode: "Code Copy",
    copied: "Copy Ho Gaya",
    downloadHtml: "HTML Download",
    undo: "Undo",
    redo: "Redo",
    retry: "Fir Try Karein",
    inputPlaceholder: "Kya banana hai? Likhiye... (/ commands ke liye)",
    searchProjectsPlaceholder: "Projects search karein...",
    searchSettingsPlaceholder: "Settings search karein...",
    greetingHeading: "Aaj kya banana hai?",
    emptyChatSubtitle:
      "Apni website ya app ka idea Hindi, Hinglish ya English mein likhein. Logo attach karein, / dabake commands use karein ya bolkar likhein.",
    emptySidebarTitle: "Koi project nahi mila",
    emptySidebarSubtitle: "Naya chat shuru karein ya filter badlein.",
    emptyPreviewTitle: "Live preview yahan dikhega",
    emptyPreviewSubtitle:
      "BHANU RAM BARIHA AI ke sawaalon ka jawab dein ya \"Sidha Banao\" dabayein aur apni website live dekhein.",
    emptyCodeTitle: "HTML code yahan dikhega",
    emptyCodeSubtitle:
      "Website banne ke baad poora single-file HTML code yahan dekhein, copy karein ya download karein.",
    buildingCodeStatus: "BHANU RAM BARIHA AI aapki website bana raha hai...",
    thinkingStatus: "BHANU RAM BARIHA AI jawab likh raha hai...",
    websiteReadyLabel: "Website Taiyaar Hai",
    versionLabel: "Version",
    noVersionsYet: "Abhi koi build nahi",
    renameModalTitle: "Chat ka Naam Badlein",
    renameModalPlaceholder: "Project ka naam likhein",
    deleteModalTitle: "Project Delete Karein",
    deleteModalBody:
      "Ye project active list se hat jayega. Agar 30-day Trash on hai toh aap Settings se wapas la sakte hain.",
    keyMissingTitle: "Is engine ke liye API key chahiye",
    keyMissingSubtitle:
      "Is engine ko use karne ke liye Settings mein API key add karein, ya turant Antigravity (Gemini) use karein.",
    addKeyButton: "Add key",
    useAntigravityButton: "Use Antigravity",
    selectModelTitle: "Model chunein",
    modelsWord: "models",
    shownInChat: "Chat mein dikhayein",
    allModelsLabel: "ALL MODELS",
    activeBadge: "Active",
    hideModel: "Hide",
    showModel: "Show",
    modelNamePlaceholder: "Custom model naam",
    projectsPageTitle: "Aapke Projects",
    projectsPageSubtitle:
      "Aapki sabhi websites aur apps browser mein safe hain. Kisi bhi project ko kholkar chat se edit karein.",
    templatesPageTitle: "Starter Templates",
    templatesPageSubtitle:
      "Koi bhi ready-made template chunein aur chat mein apne hisaab se customize karein.",
    useTemplate: "Template Use Karein",
    settingsPageTitle: "Settings & Preferences",
    settingsPageSubtitle:
      "Themes, appearance, AI agents, plugins, slash commands, checkpoints, backups aur diagnostics.",
    apiKeysTitle: "Engine API Keys",
    apiKeysSubtitle:
      "Aapke browser mein safe rehti hain, UI mein masked hain aur kabhi log nahi hoti.",
    defaultsTitle: "Default Engine & Model",
    defaultsSubtitle: "Har nayi chat isi engine aur model se shuru hogi.",
    defaultEngineLabel: "Default engine",
    defaultModelLabel: "Default model",
    planCreditsTitle: "BHANU RAM BARIHA AI Plan Credits",
    preferencesTitle: "Interface Preferences",
    preferencesSubtitle: "Theme aur app language customize karein.",
    localStorageTitle: "Browser Local Storage",
    localStorageSubtitle: "Projects aur versions isi device par save rehte hain.",
    savedProjectsCount: "Saved Projects",
    savedVersionsCount: "Saved Versions",
    exportBackup: "Backup Download",
    clearWorkspace: "Projects Reset",
    clearWorkspaceConfirm: "Sabhi local projects reset karein?",
    usagePageTitle: "Usage & Message Credits",
    usagePageSubtitle:
      "Apne 5-hour aur 7-day BHANU RAM BARIHA AI credits aur Antigravity, OpenCode, Codex ka usage dekhein.",
    helpPageTitle: "BHANU RAM BARIHA AI Guide & Tips",
    helpPageSubtitle:
      "Minutes mein website aur mobile app banane, edit aur export karne ke tips.",
    voiceListening: "Sun raha hoon... Hindi ya English mein bolein",
    voiceNotSupported: "Is browser mein voice typing available nahi hai.",
    attachFileTooltip: "Image, logo ya file attach karein",
    toastCopied: "Clipboard par copy ho gaya",
    toastDownloaded: "File download ho gayi",
    toastCreated: "Nayi chat shuru hui",
    toastRenamed: "Project ka naam badal gaya",
    toastDeleted: "Project delete ho gaya",
    toastMovedToTrash: "Project Trash mein bheja gaya (30 din safe)",
    toastRestored: "Successfully restore ho gaya",
    toastStarred: "Starred mein add kiya gaya",
    toastUnstarred: "Starred se hataya gaya",
    toastBuilt: "Website ban gayi aur preview update ho gaya",
    toastUndo: "Pichle version par wapas aa gaye",
    toastRedo: "Agla version restore ho gaya",
    toastExported: "Backup export ho gaya",
    toastRefreshed: "Preview refresh ho gaya",
    toastModelsRefreshed: "Models list refresh ho gayi",
    toastKeySaved: "API key save ho gayi",
    toastStopped: "AI reply rok diya gaya",
    toastSettingsReset: "Settings default par reset ho gayi",
    toastCacheCleared: "Cache clear ho gaya",
    toastErrorGeneric: "BHANU RAM BARIHA AI se connect nahi ho paya. Fir try karein.",
    errorHeadline: "Could not reach BHANU RAM BARIHA AI",
    projectsSidebarLabel: "Projects",
    messagesCount: "messages",
    websiteType: "Website",
    mobileAppType: "Mobile App",
  },
};
