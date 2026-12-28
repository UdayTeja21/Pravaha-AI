import type { ActionItem, ActivityItem, DocumentRecord, VoiceNoteRecord } from '@/types/pravaha';

// Stage 2: Clearly labelled demo/mock data matching the PRAVAHA AI school-circular + Telugu voice note scenario.
export const DEMO_MODE_LABEL = 'Demo Preview Mode — Sample School Circular & Telugu Voice Data';

export const initialDocuments: DocumentRecord[] = [
  {
    id: 'doc-school-circular-01',
    fileName: 'School_Circular_Term2.pdf',
    mimeType: 'application/pdf',
    fileSizeLabel: '428 KB',
    uploadedAt: 'Today, 10:14 AM',
    status: 'parsed',
    pageCount: 2,
    summary: 'Term 2 Parent-Teacher Meeting notice, science exhibition consent form, and uniform guidelines.',
    pages: [
      {
        pageNumber: 1,
        content:
          'OAKRIDGE VALLEY HIGH SCHOOL — TERM 2 CIRCULAR\n\nDear Parents,\nThe Term-2 Parent-Teacher Meeting (PTM) will be held today from 4:00 PM to 6:00 PM in Room 204. Attendance of at least one parent is mandatory to review mid-term progress reports.\n\nPlease bring the student ID card at the reception desk.',
        highlightedQuotes: ['Parent-Teacher Meeting (PTM) will be held today from 4:00 PM to 6:00 PM in Room 204'],
      },
      {
        pageNumber: 2,
        content:
          'SCIENCE EXHIBITION CONSENT & UNIFORM NOTE\n\nStudents participating in the District Science Fair must submit the signed permission form to the class teacher by tomorrow morning.\n\nNote: Dates for the annual sports day uniform distribution have not been finalized yet and will be communicated in a separate circular.',
        highlightedQuotes: ['submit the signed permission form to the class teacher by tomorrow morning'],
      },
    ],
  },
  {
    id: 'doc-electricity-bill-02',
    fileName: 'TSSPDCL_Electricity_Bill_Dec.pdf',
    mimeType: 'application/pdf',
    fileSizeLabel: '312 KB',
    uploadedAt: 'Yesterday, 6:40 PM',
    status: 'parsed',
    pageCount: 1,
    summary: 'Monthly domestic electricity bill with due date and meter reading details.',
    pages: [
      {
        pageNumber: 1,
        content:
          'TSSPDCL ELECTRICITY BILL — DECEMBER\nConsumer No: 104829301\nTotal Amount Due: Rs. 1,840\nDue Date: January 4\nLate fee applies after due date.',
        highlightedQuotes: ['Total Amount Due: Rs. 1,840', 'Due Date: January 4'],
      },
    ],
  },
];

export const initialVoiceNotes: VoiceNoteRecord[] = [
  {
    id: 'voice-telugu-01',
    title: 'School Circular Telugu Voice Note',
    durationSeconds: 18,
    durationLabel: '0:18',
    language: 'te-IN',
    recordedAt: 'Today, 10:16 AM',
    status: 'transcribed',
    transcript:
      'ఈ సర్క్యులర్‌లో ముఖ్యమైన తేదీలు ఏమిటి? అలాగే క్లాస్ టీచర్‌కు డిసెంబర్ 31లోపు మెసేజ్ పంపాలని గుర్తుపెట్టుకోండి.',
    waveform: [22, 48, 74, 58, 90, 62, 35, 82, 95, 68, 44, 78, 86, 52, 38, 70, 88, 60, 40, 64, 50, 30, 45, 25],
  },
  {
    id: 'voice-telugu-02',
    title: 'Evening Grocery & Bill Reminder',
    durationSeconds: 12,
    durationLabel: '0:12',
    language: 'te-IN',
    recordedAt: 'Yesterday, 7:05 PM',
    status: 'transcribed',
    transcript: 'కరెంట్ బిల్లు జనవరి 4 లోపు చెల్లించాలి. మర్చిపోకుండా రిమైండర్ పెట్టండి.',
    waveform: [18, 36, 52, 68, 45, 76, 84, 58, 42, 66, 72, 48, 34, 62, 54, 38, 28, 44, 36, 22],
  },
];

export const initialActions: ActionItem[] = [
  {
    id: 'act-01',
    title: 'పేరెంట్స్ మీటింగ్‌కు హాజరు కావాలి',
    englishSubtitle: 'Attend Parent-Teacher Meeting (Room 204)',
    description: 'Term-2 PTM scheduled between 4:00 PM and 6:00 PM. Carry student ID card.',
    priority: 'high',
    status: 'pending_approval',
    deadline: '2026-12-28T16:00:00',
    deadlineLabel: 'Today',
    deadlineSource: 'School_Circular_Term2.pdf • Page 1',
    confidence: 0.97,
    evidence: [
      {
        id: 'ev-01',
        sourceType: 'document',
        sourceId: 'doc-school-circular-01',
        sourceName: 'School Circular',
        pageNumber: 1,
        quotedText: 'Parent-Teacher Meeting (PTM) will be held today from 4:00 PM to 6:00 PM in Room 204.',
      },
    ],
    createdAt: '2026-12-28T10:17:00',
  },
  {
    id: 'act-02',
    title: 'అనుమతి పత్రంపై సంతకం చేయాలి',
    englishSubtitle: 'Sign & submit Science Exhibition permission form',
    description: 'Submit the signed District Science Fair permission form to the class teacher.',
    priority: 'high',
    status: 'pending_approval',
    deadline: '2026-12-29T09:00:00',
    deadlineLabel: 'Tomorrow',
    deadlineSource: 'School_Circular_Term2.pdf • Page 2',
    confidence: 0.95,
    evidence: [
      {
        id: 'ev-02',
        sourceType: 'document',
        sourceId: 'doc-school-circular-01',
        sourceName: 'School Circular',
        pageNumber: 2,
        quotedText: 'submit the signed permission form to the class teacher by tomorrow morning.',
      },
    ],
    createdAt: '2026-12-28T10:17:00',
  },
  {
    id: 'act-03',
    title: 'క్లాస్ టీచర్‌కు మెసేజ్ పంపాలి',
    englishSubtitle: 'Send message to Class Teacher',
    description: 'Follow up with the class teacher regarding the circular as requested in your Telugu voice note.',
    priority: 'medium',
    status: 'pending_approval',
    deadline: '2026-12-31T18:00:00',
    deadlineLabel: 'Dec 31',
    deadlineSource: 'Voice Note • 0:08–0:16',
    confidence: 0.92,
    evidence: [
      {
        id: 'ev-03',
        sourceType: 'voice',
        sourceId: 'voice-telugu-01',
        sourceName: 'Your Instruction',
        startTimeSeconds: 8,
        endTimeSeconds: 16,
        quotedText: 'క్లాస్ టీచర్‌కు డిసెంబర్ 31లోపు మెసేజ్ పంపాలని గుర్తుపెట్టుకోండి.',
      },
    ],
    createdAt: '2026-12-28T10:17:00',
  },
  {
    id: 'act-04',
    title: 'వార్షిక క్రీడా దినోత్సవ యూనిఫాం వివరాలు తనిఖీ చేయండి',
    englishSubtitle: 'Check Annual Sports Day uniform distribution update',
    description: 'Circular states dates are not finalized yet. Follow up once the next circular arrives.',
    priority: 'low',
    status: 'approved',
    deadline: null,
    deadlineLabel: 'Deadline not found',
    deadlineSource: null,
    confidence: 0.88,
    isSuggestion: true,
    evidence: [
      {
        id: 'ev-04',
        sourceType: 'document',
        sourceId: 'doc-school-circular-01',
        sourceName: 'School Circular',
        pageNumber: 2,
        quotedText: 'Dates for the annual sports day uniform distribution have not been finalized yet',
      },
    ],
    createdAt: '2026-12-28T10:17:00',
  },
];

export const initialActivities: ActivityItem[] = [
  {
    id: 'actv-1',
    type: 'action_completed',
    title: 'Action completed',
    subtitle: 'Parents Meeting Reminder',
    timeAgo: '2m ago',
  },
  {
    id: 'actv-2',
    type: 'document_processed',
    title: 'Document processed',
    subtitle: 'School Circular.pdf',
    timeAgo: '5m ago',
  },
  {
    id: 'actv-3',
    type: 'voice_transcribed',
    title: 'Voice note transcribed',
    subtitle: '“Meeting details...”',
    timeAgo: '8m ago',
  },
];

export const weeklyProductivityBars = [
  { day: 'Mon', value: 42 },
  { day: 'Tue', value: 65 },
  { day: 'Wed', value: 52 },
  { day: 'Thu', value: 78 },
  { day: 'Fri', value: 88 },
  { day: 'Sat', value: 60 },
  { day: 'Sun', value: 92 },
];
