export const ISSUE_CATEGORIES = [
  {
    id: 'Garbage',
    label: 'Garbage',
    description: 'Overflowing bins, uncollected waste, or illegal dumping spots.',
    color: '#D97706',
    bg: '#FEF3C7',
  },
  {
    id: 'Road pothole',
    label: 'Road pothole',
    description: 'Deep potholes, damaged asphalt, or unsafe road craters.',
    color: '#DC2626',
    bg: '#FEE2E2',
  },
  {
    id: 'Broken streetlight',
    label: 'Broken streetlight',
    description: 'Non-working street lamps, flickering poles, or dark stretches.',
    color: '#2563EB',
    bg: '#DBEAFE',
  },
  {
    id: 'Drainage',
    label: 'Drainage',
    description: 'Blocked stormwater drains, waterlogging, or sewage overflow.',
    color: '#0891B2',
    bg: '#CFFAFE',
  },
  {
    id: 'Other',
    label: 'Other',
    description: 'Damaged footpaths, fallen trees, broken signage, or civic hazards.',
    color: '#16A36A',
    bg: '#DCFCE7',
  },
];

export const COMPLAINT_STATUSES = {
  REPORTED: {
    key: 'REPORTED',
    label: 'Reported',
    badgeClass: 'badge-reported',
    markerColor: '#D97706',
  },
  IN_PROGRESS: {
    key: 'IN_PROGRESS',
    label: 'In Progress',
    badgeClass: 'badge-in-progress',
    markerColor: '#2563EB',
  },
  RESOLVED: {
    key: 'RESOLVED',
    label: 'Resolved',
    badgeClass: 'badge-resolved',
    markerColor: '#16A36A',
  },
  REJECTED: {
    key: 'REJECTED',
    label: 'Rejected',
    badgeClass: 'badge-rejected',
    markerColor: '#DC2626',
  },
};

export const BENGALURU_CENTER = [12.9716, 77.5946];

export const BENGALURU_AREAS = [
  // Bengaluru Neighbourhoods & Wards
  { name: 'Indiranagar', group: 'Bengaluru Neighbourhoods', lat: 12.9784, lng: 77.6408 },
  { name: 'Koramangala', group: 'Bengaluru Neighbourhoods', lat: 12.9352, lng: 77.6245 },
  { name: 'Jayanagar', group: 'Bengaluru Neighbourhoods', lat: 12.9308, lng: 77.5838 },
  { name: 'Whitefield', group: 'Bengaluru Neighbourhoods', lat: 12.9698, lng: 77.7500 },
  { name: 'HSR Layout', group: 'Bengaluru Neighbourhoods', lat: 12.9121, lng: 77.6446 },
  { name: 'Malleswaram', group: 'Bengaluru Neighbourhoods', lat: 13.0031, lng: 77.5643 },
  { name: 'MG Road', group: 'Bengaluru Neighbourhoods', lat: 12.9756, lng: 77.6066 },
  { name: 'Hebbal', group: 'Bengaluru Neighbourhoods', lat: 13.0358, lng: 77.5970 },
  { name: 'Banashankari', group: 'Bengaluru Neighbourhoods', lat: 12.9255, lng: 77.5468 },
  { name: 'Rajajinagar', group: 'Bengaluru Neighbourhoods', lat: 12.9982, lng: 77.5530 },
  { name: 'Electronic City', group: 'Bengaluru Neighbourhoods', lat: 12.8452, lng: 77.6602 },
  { name: 'Yelahanka', group: 'Bengaluru Neighbourhoods', lat: 13.1007, lng: 77.5963 },
  { name: 'Marathahalli', group: 'Bengaluru Neighbourhoods', lat: 12.9591, lng: 77.6974 },
  { name: 'Bellandur', group: 'Bengaluru Neighbourhoods', lat: 12.9260, lng: 77.6762 },
  { name: 'BTM Layout', group: 'Bengaluru Neighbourhoods', lat: 12.9166, lng: 77.6101 },
  { name: 'JP Nagar', group: 'Bengaluru Neighbourhoods', lat: 12.9063, lng: 77.5857 },
  { name: 'Vijayanagar', group: 'Bengaluru Neighbourhoods', lat: 12.9719, lng: 77.5327 },
  { name: 'Basavanagudi', group: 'Bengaluru Neighbourhoods', lat: 12.9406, lng: 77.5738 },
  { name: 'Sadashivanagar', group: 'Bengaluru Neighbourhoods', lat: 13.0068, lng: 77.5813 },
  { name: 'RT Nagar', group: 'Bengaluru Neighbourhoods', lat: 13.0247, lng: 77.5948 },
  { name: 'KR Puram', group: 'Bengaluru Neighbourhoods', lat: 13.0012, lng: 77.6962 },
  { name: 'Sarjapur Road', group: 'Bengaluru Neighbourhoods', lat: 12.9102, lng: 77.6844 },
  { name: 'Bannerghatta Road', group: 'Bengaluru Neighbourhoods', lat: 12.8893, lng: 77.5966 },
  { name: 'Kengeri', group: 'Bengaluru Neighbourhoods', lat: 12.9177, lng: 77.4833 },
  { name: 'Yeshwanthpur', group: 'Bengaluru Neighbourhoods', lat: 13.0250, lng: 77.5340 },
  { name: 'Frazer Town', group: 'Bengaluru Neighbourhoods', lat: 12.9972, lng: 77.6147 },
  { name: 'Ulsoor', group: 'Bengaluru Neighbourhoods', lat: 12.9817, lng: 77.6285 },
  { name: 'Domlur', group: 'Bengaluru Neighbourhoods', lat: 12.9610, lng: 77.6387 },

  // More Cities (Karnataka & Nearby)
  { name: 'Mysuru', group: 'More Cities', lat: 12.2958, lng: 76.6394 },
  { name: 'Mangaluru', group: 'More Cities', lat: 12.9141, lng: 74.8560 },
  { name: 'Hubballi-Dharwad', group: 'More Cities', lat: 15.3647, lng: 75.1240 },
  { name: 'Belagavi', group: 'More Cities', lat: 15.8497, lng: 74.4977 },
  { name: 'Tumakuru', group: 'More Cities', lat: 13.3379, lng: 77.1173 },
  { name: 'Shivamogga', group: 'More Cities', lat: 13.9299, lng: 75.5681 },
  { name: 'Davanagere', group: 'More Cities', lat: 14.4644, lng: 75.9218 },
  { name: 'Kalaburagi', group: 'More Cities', lat: 17.3297, lng: 76.8343 },
  { name: 'Udupi', group: 'More Cities', lat: 13.3409, lng: 74.7421 },
  { name: 'Ballari', group: 'More Cities', lat: 15.1394, lng: 76.9214 },
  { name: 'Hassan', group: 'More Cities', lat: 13.0033, lng: 76.1004 },
  { name: 'Mandya', group: 'More Cities', lat: 12.5218, lng: 76.8951 },
  { name: 'Kolar', group: 'More Cities', lat: 13.1362, lng: 78.1291 },
  { name: 'Chikkamagaluru', group: 'More Cities', lat: 13.3161, lng: 75.7720 },
  { name: 'Ramanagara', group: 'More Cities', lat: 12.7209, lng: 77.2799 },
  { name: 'Hosur', group: 'More Cities', lat: 12.7409, lng: 77.8253 },
  { name: 'Chennai', group: 'More Cities', lat: 13.0827, lng: 80.2707 },
  { name: 'Hyderabad', group: 'More Cities', lat: 17.3850, lng: 78.4867 },
];

// Clean inline SVG illustrations for demonstration complaints (no external broken images)
const makeDemoPhoto = (title, subtitle, accentColor, bgTop, bgBottom) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="480" viewBox="0 0 800 480">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgTop}"/>
        <stop offset="100%" stop-color="${bgBottom}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="480" fill="url(#g)"/>
    <rect x="0" y="340" width="800" height="140" fill="#1E293B" opacity="0.22"/>
    <circle cx="670" cy="110" r="95" fill="${accentColor}" opacity="0.16"/>
    <circle cx="130" cy="390" r="110" fill="${accentColor}" opacity="0.12"/>
    <rect x="44" y="42" width="170" height="34" rx="17" fill="${accentColor}"/>
    <text x="129" y="64" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">DEMO REPORT PHOTO</text>
    <rect x="44" y="140" width="712" height="200" rx="20" fill="#FFFFFF" opacity="0.92"/>
    <circle cx="116" cy="240" r="40" fill="${accentColor}" opacity="0.18"/>
    <circle cx="116" cy="240" r="16" fill="${accentColor}"/>
    <text x="180" y="226" font-family="Arial, sans-serif" font-size="26" font-weight="700" fill="#102B46">${title}</text>
    <text x="180" y="264" font-family="Arial, sans-serif" font-size="18" fill="#475569">${subtitle}</text>
    <text x="44" y="430" font-family="Arial, sans-serif" font-size="16" font-weight="600" fill="#FFFFFF" opacity="0.9">NammaFix Bengaluru Civic Archive • Demonstration Sample</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const DEMO_COMPLAINTS = [
  {
    id: 'demo-1',
    complaintId: 'NF-2026-1041',
    category: 'Road pothole',
    title: 'Deep pothole near 100 Feet Road signal',
    description:
      'Large water-filled pothole right after the CMH Road junction causing two-wheeler skids during evening peak traffic.',
    address: '100 Feet Road, Near CMH Junction, Indiranagar, Bengaluru 560038',
    ward: 'Indiranagar',
    lat: 12.9789,
    lng: 77.6406,
    photoUrl: makeDemoPhoto(
      'Road Pothole Reported',
      '100 Feet Road, Indiranagar • High Traffic Risk',
      '#DC2626',
      '#102B46',
      '#334155'
    ),
    status: 'IN_PROGRESS',
    userId: 'demo-citizen-1',
    userName: 'Asha Rao',
    userEmail: 'asha.citizen@nammafix.in',
    createdAt: '2026-12-03T08:45:00.000Z',
    updatedAt: '2026-12-04T10:15:00.000Z',
    adminRemarks: 'BBMP East Road Maintenance crew assigned; cold-mix patching scheduled.',
    isDemo: true,
    timeline: [
      {
        status: 'REPORTED',
        note: 'Complaint submitted by citizen with photo and GPS coordinates.',
        timestamp: '2026-12-03T08:45:00.000Z',
      },
      {
        status: 'IN_PROGRESS',
        note: 'BBMP East Road Maintenance crew assigned; cold-mix patching scheduled.',
        timestamp: '2026-12-04T10:15:00.000Z',
      },
    ],
  },
  {
    id: 'demo-2',
    complaintId: 'NF-2026-1042',
    category: 'Garbage',
    title: 'Overflowing garbage corner near 4th Block Park',
    description:
      'Mixed waste bags accumulating along the footpath for 3 days. Creating foul smell near school bus pickup point.',
    address: '8th Main, 4th Block, Koramangala, Bengaluru 560034',
    ward: 'Koramangala',
    lat: 12.9345,
    lng: 77.6264,
    photoUrl: makeDemoPhoto(
      'Waste Collection Delay',
      '4th Block, Koramangala • Footpath Clearance Needed',
      '#D97706',
      '#1E293B',
      '#475569'
    ),
    status: 'REPORTED',
    userId: 'demo-citizen-1',
    userName: 'Asha Rao',
    userEmail: 'asha.citizen@nammafix.in',
    createdAt: '2026-12-04T14:20:00.000Z',
    updatedAt: '2026-12-04T14:20:00.000Z',
    adminRemarks: '',
    isDemo: true,
    timeline: [
      {
        status: 'REPORTED',
        note: 'Complaint submitted by citizen and awaiting ward verification.',
        timestamp: '2026-12-04T14:20:00.000Z',
      },
    ],
  },
  {
    id: 'demo-3',
    complaintId: 'NF-2026-1038',
    category: 'Broken streetlight',
    title: 'Four LED streetlamps out on 11th Main',
    description:
      'Entire stretch between 27th Cross and 30th Cross is completely dark after 6:30 PM, making pedestrian crossing unsafe.',
    address: '11th Main Road, 4th Block, Jayanagar, Bengaluru 560011',
    ward: 'Jayanagar',
    lat: 12.9296,
    lng: 77.5847,
    photoUrl: makeDemoPhoto(
      'Streetlight Outage Resolved',
      '11th Main, Jayanagar • LED Feeder Restored',
      '#16A36A',
      '#0F172A',
      '#102B46'
    ),
    status: 'RESOLVED',
    userId: 'demo-citizen-2',
    userName: 'Karthik Gowda',
    userEmail: 'karthik@example.in',
    createdAt: '2026-11-28T19:10:00.000Z',
    updatedAt: '2026-12-01T16:40:00.000Z',
    adminRemarks: 'Faulty timer relay replaced and all 4 LED fixtures tested operational.',
    isDemo: true,
    timeline: [
      {
        status: 'REPORTED',
        note: 'Issue logged with night visibility concern.',
        timestamp: '2026-11-28T19:10:00.000Z',
      },
      {
        status: 'IN_PROGRESS',
        note: 'Electrical maintenance team dispatched for feeder box inspection.',
        timestamp: '2026-11-29T11:00:00.000Z',
      },
      {
        status: 'RESOLVED',
        note: 'Faulty timer relay replaced and all 4 LED fixtures tested operational.',
        timestamp: '2026-12-01T16:40:00.000Z',
      },
    ],
  },
  {
    id: 'demo-4',
    complaintId: 'NF-2026-1044',
    category: 'Drainage',
    title: 'Blocked stormwater drain near 27th Main',
    description:
      'Silt and plastic debris blocking the roadside drain grating, causing water stagnation even after light rain.',
    address: '27th Main Road, Sector 1, HSR Layout, Bengaluru 560102',
    ward: 'HSR Layout',
    lat: 12.9134,
    lng: 77.6512,
    photoUrl: makeDemoPhoto(
      'Stormwater Drain Clogged',
      '27th Main, HSR Layout • Desilting Requested',
      '#0891B2',
      '#102B46',
      '#0F4C5C'
    ),
    status: 'IN_PROGRESS',
    userId: 'demo-citizen-3',
    userName: 'Meera Nair',
    userEmail: 'meera@example.in',
    createdAt: '2026-12-02T07:30:00.000Z',
    updatedAt: '2026-12-04T09:05:00.000Z',
    adminRemarks: 'Desilting jetting vehicle routed to Sector 1.',
    isDemo: true,
    timeline: [
      {
        status: 'REPORTED',
        note: 'Citizen reported blocked stormwater grate.',
        timestamp: '2026-12-02T07:30:00.000Z',
      },
      {
        status: 'IN_PROGRESS',
        note: 'Desilting jetting vehicle routed to Sector 1.',
        timestamp: '2026-12-04T09:05:00.000Z',
      },
    ],
  },
  {
    id: 'demo-5',
    complaintId: 'NF-2026-1035',
    category: 'Other',
    title: 'Broken footpath slab near 8th Cross Bus Stop',
    description:
      'Two concrete footpath slabs collapsed over utility duct creating a trip hazard for senior citizens.',
    address: 'Sampige Road, 8th Cross, Malleswaram, Bengaluru 560003',
    ward: 'Malleswaram',
    lat: 13.0022,
    lng: 77.5711,
    photoUrl: makeDemoPhoto(
      'Footpath Slab Replaced',
      'Sampige Road, Malleswaram • Pedestrian Safe',
      '#16A36A',
      '#102B46',
      '#165B49'
    ),
    status: 'RESOLVED',
    userId: 'demo-citizen-1',
    userName: 'Asha Rao',
    userEmail: 'asha.citizen@nammafix.in',
    createdAt: '2026-11-25T10:00:00.000Z',
    updatedAt: '2026-11-30T15:20:00.000Z',
    adminRemarks: 'New reinforced concrete slabs installed and levelled.',
    isDemo: true,
    timeline: [
      {
        status: 'REPORTED',
        note: 'Reported damaged pedestrian footpath.',
        timestamp: '2026-11-25T10:00:00.000Z',
      },
      {
        status: 'IN_PROGRESS',
        note: 'Ward engineer inspected site and ordered precast slabs.',
        timestamp: '2026-11-27T12:15:00.000Z',
      },
      {
        status: 'RESOLVED',
        note: 'New reinforced concrete slabs installed and levelled.',
        timestamp: '2026-11-30T15:20:00.000Z',
      },
    ],
  },
  {
    id: 'demo-6',
    complaintId: 'NF-2026-1047',
    category: 'Road pothole',
    title: 'Uneven road patch near ITPL Main Gate',
    description:
      'Severe rutting and broken edge on the left lane near the bus bay causing slowdowns.',
    address: 'ITPL Main Road, Whitefield, Bengaluru 560066',
    ward: 'Whitefield',
    lat: 12.9855,
    lng: 77.7363,
    photoUrl: makeDemoPhoto(
      'Road Surface Damage',
      'ITPL Main Road, Whitefield • Awaiting Inspection',
      '#D97706',
      '#102B46',
      '#2D3748'
    ),
    status: 'REPORTED',
    userId: 'demo-citizen-4',
    userName: 'Rohan Kulkarni',
    userEmail: 'rohan@example.in',
    createdAt: '2026-12-05T04:15:00.000Z',
    updatedAt: '2026-12-05T04:15:00.000Z',
    adminRemarks: '',
    isDemo: true,
    timeline: [
      {
        status: 'REPORTED',
        note: 'Submitted with GPS pin near ITPL bus bay.',
        timestamp: '2026-12-05T04:15:00.000Z',
      },
    ],
  },
];
