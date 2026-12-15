export type IntegrationStatus =
  | 'connected'
  | 'disconnected'
  | 'configuration_required'
  | 'authorization_required'
  | 'unsupported'
  | 'manual_import'
  | 'quick_access'
  | 'sync_failed';

export interface IntegrationItem {
  id: number;
  key: string;
  name: string;
  category: string;
  status: IntegrationStatus;
  capabilityNote: string;
  actionLabel: string;
}

export const INTEGRATIONS_67: IntegrationItem[] = [
  { id: 1, key: 'google-calendar', name: 'Google Calendar', category: 'Calendar & Tasks', status: 'authorization_required', capabilityNote: 'Requires Google OAuth client credentials.', actionLabel: 'Configure OAuth' },
  { id: 2, key: 'apple-calendar', name: 'Apple Calendar (.ics)', category: 'Calendar & Tasks', status: 'manual_import', capabilityNote: 'Import/export standard .ics calendar files.', actionLabel: 'Import .ics' },
  { id: 3, key: 'outlook-calendar', name: 'Microsoft Outlook Calendar', category: 'Calendar & Tasks', status: 'authorization_required', capabilityNote: 'Requires Microsoft Graph OAuth credentials.', actionLabel: 'Configure OAuth' },
  { id: 4, key: 'google-tasks', name: 'Google Tasks', category: 'Calendar & Tasks', status: 'authorization_required', capabilityNote: 'Requires Google OAuth Tasks scope.', actionLabel: 'Configure OAuth' },
  { id: 5, key: 'google-drive', name: 'Google Drive', category: 'Storage & Docs', status: 'authorization_required', capabilityNote: 'Requires Google Drive OAuth.', actionLabel: 'Configure OAuth' },
  { id: 6, key: 'google-contacts', name: 'Google Contacts', category: 'Storage & Docs', status: 'authorization_required', capabilityNote: 'Requires Google People API OAuth.', actionLabel: 'Configure OAuth' },
  { id: 7, key: 'notion', name: 'Notion', category: 'Storage & Docs', status: 'configuration_required', capabilityNote: 'Requires Notion Internal Integration Token.', actionLabel: 'Add Token' },
  { id: 8, key: 'gmail', name: 'Gmail', category: 'Communication', status: 'authorization_required', capabilityNote: 'Requires Gmail OAuth scope.', actionLabel: 'Configure OAuth' },
  { id: 9, key: 'onedrive', name: 'Microsoft OneDrive', category: 'Storage & Docs', status: 'authorization_required', capabilityNote: 'Requires Microsoft Graph OAuth.', actionLabel: 'Configure OAuth' },
  { id: 10, key: 'github', name: 'GitHub', category: 'Developer & ZENTRO', status: 'configuration_required', capabilityNote: 'Supports GitHub PAT or public profile sync.', actionLabel: 'Connect GitHub' },
  { id: 11, key: 'vercel', name: 'Vercel', category: 'Developer & ZENTRO', status: 'configuration_required', capabilityNote: 'Requires Vercel API Token for deployment status.', actionLabel: 'Add Token' },
  { id: 12, key: 'supabase-monitoring', name: 'Supabase Monitoring', category: 'Developer & ZENTRO', status: 'connected', capabilityNote: 'Connected to project dxmpzxupwmkdxhbbftfy.', actionLabel: 'Inspect Health' },
  { id: 13, key: 'zentro-portfolio', name: 'ZENTRO Portfolio', category: 'Developer & ZENTRO', status: 'quick_access', capabilityNote: 'Direct link & project metadata sync.', actionLabel: 'Open Link' },
  { id: 14, key: 'zentro-products', name: 'ZENTRO Project & Product Links', category: 'Developer & ZENTRO', status: 'connected', capabilityNote: 'Synced directly with ZENTRO module records.', actionLabel: 'Open ZENTRO' },
  { id: 15, key: 'trello', name: 'Trello', category: 'Developer & ZENTRO', status: 'configuration_required', capabilityNote: 'Requires Trello API key & token.', actionLabel: 'Configure' },
  { id: 16, key: 'jira', name: 'Jira', category: 'Developer & ZENTRO', status: 'configuration_required', capabilityNote: 'Requires Atlassian API token.', actionLabel: 'Configure' },
  { id: 17, key: 'slack', name: 'Slack', category: 'Communication', status: 'configuration_required', capabilityNote: 'Requires Slack Webhook or Bot token.', actionLabel: 'Configure' },
  { id: 18, key: 'ms-teams', name: 'Microsoft Teams', category: 'Communication', status: 'configuration_required', capabilityNote: 'Requires Teams Incoming Webhook.', actionLabel: 'Configure' },
  { id: 19, key: 'leetcode', name: 'LeetCode', category: 'Placement & Coding', status: 'manual_import', capabilityNote: 'Username stats & manual problem CSV/JSON import.', actionLabel: 'Import Stats' },
  { id: 20, key: 'hackerrank', name: 'HackerRank', category: 'Placement & Coding', status: 'quick_access', capabilityNote: 'Profile link & manual solved problem logging.', actionLabel: 'Open Profile' },
  { id: 21, key: 'codechef', name: 'CodeChef', category: 'Placement & Coding', status: 'quick_access', capabilityNote: 'Profile link & contest rating log.', actionLabel: 'Open Profile' },
  { id: 22, key: 'gfg', name: 'GeeksforGeeks', category: 'Placement & Coding', status: 'quick_access', capabilityNote: 'Profile link & DSA sheet sync.', actionLabel: 'Open Profile' },
  { id: 23, key: 'linkedin', name: 'LinkedIn', category: 'Placement & Coding', status: 'quick_access', capabilityNote: 'Profile & STAR post draft export.', actionLabel: 'Open LinkedIn' },
  { id: 24, key: 'nptel', name: 'NPTEL', category: 'Academics & Learning', status: 'quick_access', capabilityNote: 'Course & certificate tracking.', actionLabel: 'Open NPTEL' },
  { id: 25, key: 'coursera', name: 'Coursera', category: 'Academics & Learning', status: 'quick_access', capabilityNote: 'Course & certificate tracking.', actionLabel: 'Open Coursera' },
  { id: 26, key: 'udemy', name: 'Udemy', category: 'Academics & Learning', status: 'quick_access', capabilityNote: 'Course & certificate tracking.', actionLabel: 'Open Udemy' },
  { id: 27, key: 'youtube-edu', name: 'YouTube Educational Resources', category: 'Academics & Learning', status: 'connected', capabilityNote: 'Embed & bookmark playlists in Knowledge Hub.', actionLabel: 'Open Knowledge' },
  { id: 28, key: 'rec-od-pass', name: 'REC OD Pass', category: 'Academics & Learning', status: 'quick_access', capabilityNote: 'Links OD records with College Attendance.', actionLabel: 'Open College' },
  { id: 29, key: 'college-timetable', name: 'College Timetable Import', category: 'Academics & Learning', status: 'manual_import', capabilityNote: 'Import CSV/JSON semester timetable.', actionLabel: 'Import CSV' },
  { id: 30, key: 'academic-portal', name: 'Authorized Academic Portal', category: 'Academics & Learning', status: 'quick_access', capabilityNote: 'Direct portal link; no credential storage.', actionLabel: 'Open Portal' },
  { id: 31, key: 'rm-tuition-quiz', name: 'RM Tuition Quiz Portal', category: 'Tuition & Teaching', status: 'quick_access', capabilityNote: 'Links quiz results to RM Tuition tests.', actionLabel: 'Open Tuition' },
  { id: 32, key: 'google-classroom', name: 'Google Classroom', category: 'Tuition & Teaching', status: 'authorization_required', capabilityNote: 'Requires Google Classroom OAuth.', actionLabel: 'Configure OAuth' },
  { id: 33, key: 'google-sheets', name: 'Google Sheets', category: 'Productivity & Data', status: 'authorization_required', capabilityNote: 'Requires Google Sheets OAuth or CSV export.', actionLabel: 'Export CSV' },
  { id: 34, key: 'google-forms', name: 'Google Forms', category: 'Tuition & Teaching', status: 'manual_import', capabilityNote: 'Import form response CSVs.', actionLabel: 'Import CSV' },
  { id: 35, key: 'ms-excel', name: 'Microsoft Excel (.xlsx)', category: 'Productivity & Data', status: 'connected', capabilityNote: 'Native ExcelJS import & export enabled.', actionLabel: 'Export Excel' },
  { id: 36, key: 'google-meet', name: 'Google Meet', category: 'Communication', status: 'quick_access', capabilityNote: 'Create/launch meeting links in Calendar.', actionLabel: 'Launch' },
  { id: 37, key: 'zoom', name: 'Zoom', category: 'Communication', status: 'quick_access', capabilityNote: 'Launch meeting links for Tuition/EduSpark.', actionLabel: 'Launch' },
  { id: 38, key: 'apple-health', name: 'Apple Health (Import/Native Bridge)', category: 'Health & Fitness', status: 'manual_import', capabilityNote: 'PWA cannot read HealthKit directly; import XML/CSV.', actionLabel: 'Import Export' },
  { id: 39, key: 'google-health-connect', name: 'Google Health Connect (Native Bridge)', category: 'Health & Fitness', status: 'unsupported', capabilityNote: 'Requires Android native app bridge; use CSV import.', actionLabel: 'Use Import' },
  { id: 40, key: 'strava', name: 'Strava', category: 'Health & Fitness', status: 'authorization_required', capabilityNote: 'Requires Strava OAuth client.', actionLabel: 'Configure OAuth' },
  { id: 41, key: 'fitness-wearables', name: 'Supported Fitness Wearables', category: 'Health & Fitness', status: 'manual_import', capabilityNote: 'Import activity CSV/JSON exports.', actionLabel: 'Import Data' },
  { id: 42, key: 'workout-import', name: 'Workout Import', category: 'Health & Fitness', status: 'manual_import', capabilityNote: 'Import structured workout logs.', actionLabel: 'Import CSV' },
  { id: 43, key: 'nutrition-import', name: 'Nutrition Import', category: 'Health & Fitness', status: 'manual_import', capabilityNote: 'Import calorie & macro CSVs.', actionLabel: 'Import CSV' },
  { id: 44, key: 'sleep-activity-import', name: 'Sleep & Activity Import', category: 'Health & Fitness', status: 'manual_import', capabilityNote: 'Import sleep & step logs.', actionLabel: 'Import CSV' },
  { id: 45, key: 'bank-statement-import', name: 'Bank Statement Import', category: 'Personal Finance', status: 'manual_import', capabilityNote: 'CSV/Excel statement import. No bank passwords stored.', actionLabel: 'Import CSV' },
  { id: 46, key: 'upi-statement-import', name: 'UPI Statement Import', category: 'Personal Finance', status: 'manual_import', capabilityNote: 'CSV statement import. Zero UPI PIN/OTP storage.', actionLabel: 'Import CSV' },
  { id: 47, key: 'investment-portfolio-import', name: 'Investment Portfolio Import', category: 'Personal Finance', status: 'manual_import', capabilityNote: 'Import holdings CSV.', actionLabel: 'Import CSV' },
  { id: 48, key: 'receipt-ocr', name: 'Receipt OCR', category: 'Personal Finance', status: 'configuration_required', capabilityNote: 'Server-side OCR/Vision extraction.', actionLabel: 'Configure' },
  { id: 49, key: 'subscription-records', name: 'Subscription Records', category: 'Personal Finance', status: 'connected', capabilityNote: 'Tracked in Personal Finance recurring entries.', actionLabel: 'Open Finance' },
  { id: 50, key: 'readonly-financial', name: 'Read-Only Financial Aggregators', category: 'Personal Finance', status: 'unsupported', capabilityNote: 'Automatic transfers disabled by M360 security policy.', actionLabel: 'Policy Info' },
  { id: 51, key: 'whatsapp-share', name: 'WhatsApp Click-to-Chat & Sharing', category: 'Communication', status: 'quick_access', capabilityNote: 'Share RM Tuition schedules & reminders via wa.me.', actionLabel: 'Open' },
  { id: 52, key: 'telegram-bot', name: 'Telegram Bot', category: 'Communication', status: 'configuration_required', capabilityNote: 'Requires Telegram Bot Token (server-side).', actionLabel: 'Configure' },
  { id: 53, key: 'spotify', name: 'Spotify', category: 'Recreation', status: 'quick_access', capabilityNote: 'Playlist links in Recreation module.', actionLabel: 'Open' },
  { id: 54, key: 'youtube-playlists', name: 'YouTube Playlists', category: 'Recreation', status: 'connected', capabilityNote: 'Saved in Recreation & Knowledge Hub.', actionLabel: 'Open' },
  { id: 55, key: 'tmdb', name: 'TMDB', category: 'Recreation', status: 'configuration_required', capabilityNote: 'Optional TMDB API key for movie/series metadata.', actionLabel: 'Configure' },
  { id: 56, key: 'google-maps', name: 'Google Maps Links', category: 'Recreation & Family', status: 'quick_access', capabilityNote: 'Location links for trips, outings & college.', actionLabel: 'Open' },
  { id: 57, key: 'weather-api', name: 'Weather API', category: 'System & Context', status: 'configuration_required', capabilityNote: 'Optional Open-Meteo / Weather key.', actionLabel: 'Configure' },
  { id: 58, key: 'gemini-api', name: 'Google Gemini API', category: 'AI Providers', status: 'configuration_required', capabilityNote: 'Server-side GEMINI_API_KEY in Vercel/Supabase.', actionLabel: 'Check Server' },
  { id: 59, key: 'openai-api', name: 'OpenAI API', category: 'AI Providers', status: 'configuration_required', capabilityNote: 'Server-side OPENAI_API_KEY in Vercel/Supabase.', actionLabel: 'Check Server' },
  { id: 60, key: 'claude-api', name: 'Anthropic Claude API', category: 'AI Providers', status: 'configuration_required', capabilityNote: 'Server-side ANTHROPIC_API_KEY in Vercel/Supabase.', actionLabel: 'Check Server' },
  { id: 61, key: 'web-push', name: 'Web Push Notifications', category: 'System & Context', status: 'connected', capabilityNote: 'Browser Notification API + Service Worker.', actionLabel: 'Test Push' },
  { id: 62, key: 'email-notifications', name: 'Email Notifications', category: 'System & Context', status: 'configuration_required', capabilityNote: 'Requires server-side SMTP/Resend key.', actionLabel: 'Configure' },
  { id: 63, key: 'speech-to-text', name: 'Speech-to-Text (Web Speech)', category: 'AI & Communication', status: 'connected', capabilityNote: 'Browser Web Speech API with mic permission.', actionLabel: 'Test Mic' },
  { id: 64, key: 'text-to-speech', name: 'Text-to-Speech (Web Speech)', category: 'AI & Communication', status: 'connected', capabilityNote: 'Browser SpeechSynthesis API.', actionLabel: 'Test Voice' },
  { id: 65, key: 'ocr', name: 'Document OCR', category: 'System & Context', status: 'configuration_required', capabilityNote: 'Server-side OCR pipeline.', actionLabel: 'Configure' },
  { id: 66, key: 'custom-rest', name: 'Custom REST APIs', category: 'System & Context', status: 'configuration_required', capabilityNote: 'Configure custom server-proxied endpoints.', actionLabel: 'Configure' },
  { id: 67, key: 'secure-webhooks', name: 'Secure HMAC Webhooks', category: 'System & Context', status: 'configuration_required', capabilityNote: 'HMAC-SHA256 verified Supabase Edge Function webhooks.', actionLabel: 'Configure' },
];
