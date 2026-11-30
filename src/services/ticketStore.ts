import { Ticket, ExtractionResult, LocationData } from '../types/index.ts';

const STORAGE_KEY = 'samadhanscan_tickets_v1';

// Seed initial realistic civic tickets across diverse municipal departments
const SEED_TICKETS: Ticket[] = [
  {
    id: 'tkt-001',
    trackingId: '#MYS-2026-RD-8842',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    status: 'Dispatched',
    category: 'Roads & Infrastructure',
    specificIssueTitle: 'Deep Asphalt Pothole',
    departmentAssigned: 'Roads, Bridges & Traffic Engineering Division',
    urgency: 'High',
    urgencyReason: 'Deep pothole causing vehicle skidding during monsoon rush hour.',
    location: {
      latitude: 12.3654,
      longitude: 76.6192,
      neighborhood: 'Hebbal 3rd Cross, Mysuru',
      city: 'Mysuru',
      state: 'Karnataka',
      formattedAddress: 'Hebbal 3rd Cross, Industrial Area, Mysuru, Karnataka 570016',
      source: 'gps'
    },
    rawTranscript: 'Yahan road par bahut bada pothole hai, gaadi fisal rahi hai',
    englishSummary: 'Dangerous pothole reported on main arterial junction. Skidding hazard noted.',
    ttsConfirmation: 'Maine road aur pothole ki complaint record kar li hai.',
    detectedDialect: 'hinglish',
    wardNumber: 'Ward 24 (Hebbal West)',
    officerInCharge: 'Assistant Executive Engineer Ramesh K. (BBMP/MCC)',
    estimatedResolutionHours: 24,
    photoUrl: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'tkt-002',
    trackingId: '#BLR-2026-DG-3201',
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    status: 'Assigned',
    category: 'Stray Animals & Cattle',
    specificIssueTitle: 'Aggressive Stray Dog Pack',
    departmentAssigned: 'Veterinary & Animal Husbandry Division',
    urgency: 'High',
    urgencyReason: 'Stray dog pack chasing school children; animal birth control van requested.',
    location: {
      latitude: 12.9279,
      longitude: 77.6271,
      neighborhood: 'Koramangala 4th Block, Bengaluru',
      city: 'Bengaluru',
      state: 'Karnataka',
      formattedAddress: 'Koramangala 4th Block, Bengaluru, Karnataka 560034',
      source: 'gps'
    },
    rawTranscript: 'Hamari colony me awara kutte ghoom rahe hain, school bachon ko kaatne daudte hain!',
    englishSummary: 'Stray dog pack menace reported near school playground. Animal squad dispatched.',
    ttsConfirmation: 'Maine awara kutte ki complaint record kar li hai.',
    detectedDialect: 'hinglish',
    wardNumber: 'Ward 151 (Koramangala)',
    officerInCharge: 'Dr. Venkatesh (Chief Veterinary Officer)',
    estimatedResolutionHours: 12
  },
  {
    id: 'tkt-003',
    trackingId: '#MYS-2026-TR-4109',
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
    status: 'Dispatched',
    category: 'Parks, Trees & Horticulture',
    specificIssueTitle: 'Fallen Tree Branch on Road',
    departmentAssigned: 'Horticulture & Forestry Department',
    urgency: 'High',
    urgencyReason: 'Heavy Gulmohar tree branch blocking traffic lane and hanging on electric wire.',
    location: {
      latitude: 12.3051,
      longitude: 76.6551,
      neighborhood: 'Kuvempunagar Main Road, Mysuru',
      city: 'Mysuru',
      state: 'Karnataka',
      formattedAddress: 'Kuvempunagar, Mysuru, Karnataka 570023',
      source: 'gps'
    },
    rawTranscript: 'Baarish se bada ped gir gaya hai raste par, pura traffic block hai',
    englishSummary: 'Fallen tree blocking vehicle movement. Wood clearing squad en route.',
    ttsConfirmation: 'Maine ped girne ki complaint record kar li hai.',
    detectedDialect: 'hinglish',
    wardNumber: 'Ward 36 (Kuvempunagar)',
    officerInCharge: 'Horticulture Officer Shivakumar',
    estimatedResolutionHours: 6,
    photoUrl: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=600&auto=format&fit=crop&q=80'
  },
  {
    id: 'tkt-004',
    trackingId: '#BLR-2026-WT-4109',
    createdAt: new Date(Date.now() - 3600000 * 22).toISOString(),
    status: 'Resolved',
    category: 'Water Supply',
    specificIssueTitle: 'Drinking Water Pipeline Burst',
    departmentAssigned: 'Water Supply & Sewerage Board (BWSSB)',
    urgency: 'High',
    urgencyReason: 'Continuous drinking water leakage on roadway for past 48 hours.',
    location: {
      latitude: 12.9716,
      longitude: 77.5946,
      neighborhood: 'Indiranagar 100ft Road, Bengaluru',
      city: 'Bengaluru',
      state: 'Karnataka',
      formattedAddress: '100 Feet Rd, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038',
      source: 'gps'
    },
    rawTranscript: 'Illi 3rd cross road alli water pipe leak aagtiide, eradu divasadinda neeru rastege harita ide',
    englishSummary: 'Main feeder pipeline burst. Potable water flooding pavement.',
    ttsConfirmation: 'Naanu neerina pipe leak aagiruva dhoorannu daakhalisiddene.',
    detectedDialect: 'kannada',
    wardNumber: 'Ward 82 (Indiranagar)',
    officerInCharge: 'Water Board Inspector Suresh Gowda',
    estimatedResolutionHours: 12,
    photoUrl: 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&auto=format&fit=crop&q=80'
  }
];

export class TicketStore {
  public static getAllTickets(): Ticket[] {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      if (!data) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_TICKETS));
        return SEED_TICKETS;
      }
      return JSON.parse(data);
    } catch (e) {
      return SEED_TICKETS;
    }
  }

  public static createTicket(
    extraction: ExtractionResult, 
    location: LocationData, 
    photoUrl?: string | null,
    isOffline = false
  ): Ticket {
    const cityCode = (location.city.slice(0, 3) || 'MYS').toUpperCase();
    const catCode = extraction.category.slice(0, 2).toUpperCase().replace(/[^A-Z]/g, 'GN');
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const trackingId = `#${cityCode}-2026-${catCode}-${randomNum}`;
    const resolutionHours = extraction.urgency === 'High' ? 12 : 36;

    const newTicket: Ticket = {
      id: `tkt-${Date.now()}`,
      trackingId,
      createdAt: new Date().toISOString(),
      status: 'Registered',
      category: extraction.category,
      specificIssueTitle: extraction.specificIssueTitle,
      departmentAssigned: extraction.departmentAssigned,
      urgency: extraction.urgency,
      urgencyReason: extraction.urgencyReason,
      location,
      rawTranscript: extraction.rawTranscript,
      englishSummary: extraction.englishSummary,
      ttsConfirmation: extraction.suggestedTtsConfirmation,
      detectedDialect: extraction.detectedDialect,
      wardNumber: `Ward ${Math.floor(10 + Math.random() * 80)} (${location.neighborhood.split(',')[0]})`,
      officerInCharge: 'Municipal Ward Engineer on duty',
      estimatedResolutionHours: resolutionHours,
      audioNoteUrl: extraction.audioNoteUrl || null,
      photoUrl: photoUrl || extraction.photoUrl || null,
      isOfflinePending: isOffline
    };

    const current = this.getAllTickets();
    const updated = [newTicket, ...current];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to persist ticket to localStorage:', e);
    }

    return newTicket;
  }

  public static updateTicketStatus(id: string, status: Ticket['status']): Ticket[] {
    const current = this.getAllTickets();
    const updated = current.map(t => t.id === id ? { ...t, status } : t);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  }

  public static getWhatsAppDispatchUrl(ticket: Ticket): string {
    const text = 
`📢 *SAMADHANSACN CIVIC GRIEVANCE DISPATCH*
━━━━━━━━━━━━━━━━━━
🆔 *Tracking ID:* ${ticket.trackingId}
🏛️ *Municipal Ward:* ${ticket.wardNumber}
🏢 *Assigned Department:* ${ticket.departmentAssigned}
⚠️ *Category:* ${ticket.category} (${ticket.urgency} Urgency)
📍 *Location:* ${ticket.location.neighborhood}
🗺️ *GPS Link:* https://maps.google.com/?q=${ticket.location.latitude},${ticket.location.longitude}

🗣️ *Citizen Voice Transcript:*
"${ticket.rawTranscript}"

📝 *Wispr Flow Verified Summary:*
${ticket.englishSummary}

⏱️ *Registered At:* ${new Date(ticket.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
━━━━━━━━━━━━━━━━━━
_Automated Civic PWA Dispatch via SamadhanScan_`;

    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }
}
