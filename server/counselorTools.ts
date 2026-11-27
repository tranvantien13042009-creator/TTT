import type { GoogleGenAI } from '@google/genai';
import { normalizeVi } from './psychologyKnowledgeBase.ts';

export interface CounselorMemoryItem {
  id: string;
  topic: string;
  summary: string;
  emotions: string[];
  triggers: string[];
  helpfulSteps: string[];
  severity: 'low' | 'moderate' | 'high';
  occurrences: number;
  createdAt: string;
  updatedAt: string;
}

export interface WeatherToolResult {
  location: string;
  latitude: number;
  longitude: number;
  tempC: number;
  feelsLikeC: number;
  humidity: number;
  windKmh: number;
  precipitationMm: number;
  condition: string;
  tempMinC?: number;
  tempMaxC?: number;
  wellnessNote: string;
  source: string;
}

export interface MapPlaceResult {
  title: string;
  address: string;
  uri: string;
  directionsUri?: string;
  source: 'google_maps_grounding' | 'nominatim_maps' | 'google_maps_link';
}

const WMO_WEATHER_VI: Record<number, string> = {
  0: 'Trời quang đãng, nhiều nắng',
  1: 'Trời ít mây, khá dễ chịu',
  2: 'Trời có mây rải rác',
  3: 'Trời nhiều mây, âm u',
  45: 'Có sương mù nhẹ',
  48: 'Sương mù dày',
  51: 'Mưa phùn nhẹ',
  53: 'Mưa phùn vừa',
  55: 'Mưa phùn rả rích',
  61: 'Mưa nhỏ',
  63: 'Mưa vừa',
  65: 'Mưa to',
  71: 'Tuyết nhẹ',
  80: 'Mưa rào nhẹ',
  81: 'Mưa rào vừa',
  82: 'Mưa rào lớn',
  95: 'Có dông',
  96: 'Có dông kèm gió giật',
  99: 'Mưa dông mạnh',
};

const VIETNAM_CITY_COORDS: Array<{
  keys: string[];
  name: string;
  lat: number;
  lng: number;
}> = [
  { keys: ['ha noi', 'hanoi', 'hn'], name: 'Hà Nội', lat: 21.0285, lng: 105.8542 },
  { keys: ['ho chi minh', 'tphcm', 'tp hcm', 'sai gon', 'saigon', 'hcm'], name: 'TP. Hồ Chí Minh', lat: 10.8231, lng: 106.6297 },
  { keys: ['da nang', 'danang'], name: 'Đà Nẵng', lat: 16.0544, lng: 108.2022 },
  { keys: ['hai phong', 'haiphong'], name: 'Hải Phòng', lat: 20.8449, lng: 106.6881 },
  { keys: ['can tho', 'cantho'], name: 'Cần Thơ', lat: 10.0452, lng: 105.7469 },
  { keys: ['hue', 'thua thien hue'], name: 'Huế', lat: 16.4637, lng: 107.5909 },
  { keys: ['nha trang', 'khanh hoa'], name: 'Nha Trang', lat: 12.2388, lng: 109.1967 },
  { keys: ['da lat', 'dalat', 'lam dong'], name: 'Đà Lạt', lat: 11.9404, lng: 108.4583 },
  { keys: ['vung tau', 'ba ria'], name: 'Vũng Tàu', lat: 10.4114, lng: 107.1362 },
  { keys: ['vinh', 'nghe an'], name: 'TP. Vinh', lat: 18.6796, lng: 105.6813 },
];

export async function resolveLocationCoordinates(
  locationQuery?: string,
  fallbackLat?: number,
  fallbackLng?: number,
  fallbackCity?: string
): Promise<{ name: string; lat: number; lng: number }> {
  const cleanQuery = (locationQuery || '').trim();
  if (!cleanQuery && typeof fallbackLat === 'number' && typeof fallbackLng === 'number') {
    return {
      name: fallbackCity || `Vị trí hiện tại (${fallbackLat.toFixed(2)}, ${fallbackLng.toFixed(2)})`,
      lat: fallbackLat,
      lng: fallbackLng,
    };
  }

  const targetText = cleanQuery || fallbackCity || 'Hà Nội';
  const normTarget = normalizeVi(targetText);

  for (const preset of VIETNAM_CITY_COORDS) {
    if (preset.keys.some((k) => normTarget === k || normTarget.includes(k))) {
      return { name: preset.name, lat: preset.lat, lng: preset.lng };
    }
  }

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(targetText)}&count=1&language=vi&format=json`;
    const geoRes = await fetch(geoUrl, { signal: AbortSignal.timeout(6000) });
    if (geoRes.ok) {
      const geoData: any = await geoRes.json();
      const first = geoData?.results?.[0];
      if (first && typeof first.latitude === 'number' && typeof first.longitude === 'number') {
        const displayName = [first.name, first.admin1, first.country].filter(Boolean).slice(0, 2).join(', ');
        return { name: displayName || targetText, lat: first.latitude, lng: first.longitude };
      }
    }
  } catch {
    // Fallback below
  }

  if (typeof fallbackLat === 'number' && typeof fallbackLng === 'number') {
    return {
      name: fallbackCity || targetText,
      lat: fallbackLat,
      lng: fallbackLng,
    };
  }

  // Default Hanoi if unresolved
  return { name: targetText || 'Hà Nội', lat: 21.0285, lng: 105.8542 };
}

export async function getWeatherEnvironment(args: {
  location?: string;
  latitude?: number;
  longitude?: number;
  userCity?: string;
}): Promise<WeatherToolResult> {
  const resolved = await resolveLocationCoordinates(
    args.location,
    args.latitude,
    args.longitude,
    args.userCity
  );

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${resolved.lat}&longitude=${resolved.lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=1`;
    const res = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status}`);
    }
    const data: any = await res.json();
    const cur = data?.current || {};
    const daily = data?.daily || {};

    const tempC = Math.round((Number(cur.temperature_2m) || 26) * 10) / 10;
    const feelsLikeC = Math.round((Number(cur.apparent_temperature) || tempC) * 10) / 10;
    const humidity = Math.round(Number(cur.relative_humidity_2m) || 70);
    const windKmh = Math.round((Number(cur.wind_speed_10m) || 8) * 10) / 10;
    const precipitationMm = Math.round((Number(cur.precipitation) || 0) * 10) / 10;
    const code = Number(cur.weather_code ?? 1);
    const condition = WMO_WEATHER_VI[code] || 'Thời tiết ổn định';
    const tempMinC = Array.isArray(daily.temperature_2m_min) ? Math.round(Number(daily.temperature_2m_min[0]) * 10) / 10 : undefined;
    const tempMaxC = Array.isArray(daily.temperature_2m_max) ? Math.round(Number(daily.temperature_2m_max[0]) * 10) / 10 : undefined;

    let wellnessNote = 'Nhiệt độ khá dịu, phù hợp đi dạo nhẹ 10–15 phút hoặc mở cửa sổ hít thở sâu.';
    if (tempC >= 33 || humidity >= 85) {
      wellnessNote = 'Trời khá nóng/ẩm cao dễ gây uể oải, bứt rứt và khó ngủ — hãy uống thêm nước mát và giữ phòng thoáng trước khi học hoặc ngủ.';
    } else if (precipitationMm > 0 || (code >= 51 && code <= 99)) {
      wellnessNote = 'Trời đang có mưa hoặc âm u dễ gợi cảm giác chùng xuống; rất hợp bật nhạc nhẹ, uống nước ấm và cho phép bản thân thư giãn trong nhà.';
    } else if (tempC <= 18) {
      wellnessNote = 'Thời tiết se lạnh, giữ ấm cổ tay/bàn chân và uống trà/nước ấm sẽ giúp tâm trí dễ chịu hơn trước khi ngủ.';
    }

    return {
      location: resolved.name,
      latitude: resolved.lat,
      longitude: resolved.lng,
      tempC,
      feelsLikeC,
      humidity,
      windKmh,
      precipitationMm,
      condition,
      tempMinC,
      tempMaxC,
      wellnessNote,
      source: 'Open-Meteo Real-Time API',
    };
  } catch (err: any) {
    return {
      location: resolved.name,
      latitude: resolved.lat,
      longitude: resolved.lng,
      tempC: 27,
      feelsLikeC: 29,
      humidity: 75,
      windKmh: 9,
      precipitationMm: 0,
      condition: 'Không lấy được cảm biến trực tiếp lúc này',
      wellnessNote: 'Dù thời tiết bên ngoài thế nào, hãy chú ý uống đủ nước và giữ không gian học thoáng mát em nhé.',
      source: `Fallback (${err?.message || 'network'})`,
    };
  }
}

function extractCleanPlaceKeyword(rawQuery: string): string {
  const norm = normalizeVi(rawQuery);
  if (/cong vien|di dao|hit tho|cay xanh|vuon hoa/.test(norm)) return 'công viên';
  if (/thu vien|doc sach/.test(norm)) return 'thư viện';
  if (/benh vien tam than|tam ly|tham van|phong kham|bac si/.test(norm)) return 'bệnh viện tâm thần phòng khám tâm lý';
  if (/ca phe|cafe|coffee|quan yen tinh/.test(norm)) return 'quán cà phê';
  if (/nha sach|hieu sach/.test(norm)) return 'nhà sách';
  // Strip filler conversational Vietnamese phrases
  return rawQuery
    .replace(/(tim|goi y|giup em|giup minh|tren google maps?|gg maps?|gan day|gan em|gan minh|yen tinh|de di dao|cho thoang|mot vai|cac|nhung)/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim() || 'công viên';
}

export async function searchGoogleMapsPlaces(args: {
  query: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  userCity?: string;
  ai?: GoogleGenAI | null;
  fastMode?: boolean;
}): Promise<{
  summary: string;
  locationContext: string;
  places: MapPlaceResult[];
}> {
  const cleanQuery = (args.query || 'công viên yên tĩnh hoặc thư viện').trim();
  const osmPlaceTerm = extractCleanPlaceKeyword(cleanQuery);
  const resolved = await resolveLocationCoordinates(
    args.location,
    args.latitude,
    args.longitude,
    args.userCity
  );

  const places: MapPlaceResult[] = [];
  let mapsSummary = '';

  // Layer 1: Try Gemini Google Maps Grounding quickly when not inside an active tool loop
  if (args.ai && !args.fastMode) {
    try {
      const promptText = `Tìm 3 đến 5 địa điểm thực tế phù hợp cho yêu cầu "${osmPlaceTerm}" tại khu vực ${resolved.name}. Trả lời ngắn gọn bằng tiếng Việt.`;
      const response: any = await Promise.race([
        args.ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: promptText,
          config: {
            tools: [{ googleMaps: {} }],
            toolConfig: {
              retrievalConfig: {
                latLng: {
                  latitude: resolved.lat,
                  longitude: resolved.lng,
                },
              },
            },
          },
        }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Maps grounding timeout')), 3500)),
      ]);

      const chunks = response?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      for (const ch of chunks) {
        if (ch?.maps?.uri || ch?.maps?.title) {
          const title = ch.maps.title || osmPlaceTerm;
          const uri =
            ch.maps.uri ||
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${title} ${resolved.name}`)}`;
          places.push({
            title,
            address: resolved.name,
            uri,
            directionsUri: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${title} ${resolved.name}`)}`,
            source: 'google_maps_grounding',
          });
        }
      }
      if (response?.text) {
        mapsSummary = String(response.text).trim();
      }
    } catch {
      // Fast fallback to OpenStreetMap Nominatim below
    }
  }

  // Layer 2: Query OpenStreetMap Nominatim real places & generate official Google Maps URLs
  if (places.length === 0) {
    try {
      const viewboxDelta = 0.22;
      const left = resolved.lng - viewboxDelta;
      const right = resolved.lng + viewboxDelta;
      const top = resolved.lat + viewboxDelta;
      const bottom = resolved.lat - viewboxDelta;

      const nominatimQuery = `${osmPlaceTerm} ${resolved.name}`;
      const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(nominatimQuery)}&format=json&limit=5&addressdetails=1&viewbox=${left},${top},${right},${bottom}`;
      const nomRes = await fetch(nomUrl, {
        headers: {
          'User-Agent': 'StudyFlow-Counselor/1.0',
          'Accept-Language': 'vi,en',
        },
        signal: AbortSignal.timeout(4500),
      });
      if (nomRes.ok) {
        const items: any[] = await nomRes.json();
        if (Array.isArray(items)) {
          for (const item of items.slice(0, 5)) {
            const name =
              item?.name ||
              String(item?.display_name || '')
                .split(',')[0]
                ?.trim() ||
              osmPlaceTerm;
            const displayAddress = String(item?.display_name || resolved.name);
            const lat = Number(item?.lat);
            const lon = Number(item?.lon);
            const mapsQuery = Number.isFinite(lat) && Number.isFinite(lon) ? `${lat},${lon}` : `${name} ${resolved.name}`;
            places.push({
              title: name,
              address: displayAddress.length > 90 ? displayAddress.slice(0, 87) + '...' : displayAddress,
              uri: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name + ' ' + resolved.name)}`,
              directionsUri: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapsQuery)}`,
              source: 'nominatim_maps',
            });
          }
        }
      }
    } catch {
      // Fall through to structured Google Maps search deep-link
    }
  }

  // Always guarantee at least 1 real clickable Google Maps search link scoped to user's query + city
  if (places.length === 0) {
    const searchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${cleanQuery} gần ${resolved.name}`)}`;
    places.push({
      title: `Tìm "${cleanQuery}" trên Google Maps (${resolved.name})`,
      address: `Khu vực ${resolved.name}`,
      uri: searchUrl,
      source: 'google_maps_link',
    });
  }

  if (!mapsSummary) {
    mapsSummary = places
      .map((p, idx) => `${idx + 1}. ${p.title} (${p.address})`)
      .join('\n');
  }

  return {
    summary: mapsSummary,
    locationContext: resolved.name,
    places: places.slice(0, 5),
  };
}

// Persistent Counselor Memory CRUD helpers operating on persisted DB object
export function ensureMemoryArray(db: any): CounselorMemoryItem[] {
  if (!db || typeof db !== 'object') return [];
  if (!Array.isArray(db.counselorMemory)) {
    db.counselorMemory = [];
  }
  return db.counselorMemory;
}

export function readCounselorMemories(db: any, keyword?: string): CounselorMemoryItem[] {
  const all = ensureMemoryArray(db);
  const cleanKw = normalizeVi(keyword || '');
  const sorted = [...all].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  if (!cleanKw) return sorted.slice(0, 20);

  return sorted.filter((m) => {
    const blob = normalizeVi(
      `${m.topic} ${m.summary} ${(m.emotions || []).join(' ')} ${(m.triggers || []).join(' ')}`
    );
    return blob.includes(cleanKw);
  });
}

export function upsertCounselorMemory(
  db: any,
  input: {
    topic: string;
    summary: string;
    emotions?: string[];
    triggers?: string[];
    helpfulSteps?: string[];
    severity?: 'low' | 'moderate' | 'high';
  }
): { item: CounselorMemoryItem; action: 'created' | 'updated' } {
  const list = ensureMemoryArray(db);
  const nowIso = new Date().toISOString();
  const normTopic = normalizeVi(input.topic);
  const normSummary = normalizeVi(input.summary);

  const existingIndex = list.findIndex((m) => {
    const existingNormTopic = normalizeVi(m.topic);
    if (!existingNormTopic || !normTopic) return false;
    if (existingNormTopic === normTopic) return true;
    if (existingNormTopic.includes(normTopic) || normTopic.includes(existingNormTopic)) return true;
    // Word overlap heuristic (>= 60% shared tokens)
    const aTokens = existingNormTopic.split(' ').filter((w) => w.length >= 2);
    const bTokens = normTopic.split(' ').filter((w) => w.length >= 2);
    if (aTokens.length > 0 && bTokens.length > 0) {
      const common = aTokens.filter((t) => bTokens.includes(t)).length;
      if (common / Math.max(aTokens.length, bTokens.length) >= 0.65) return true;
    }
    return false;
  });

  const cleanEmotions = Array.from(
    new Set((input.emotions || []).map((e) => String(e).trim()).filter(Boolean))
  ).slice(0, 6);
  const cleanTriggers = Array.from(
    new Set((input.triggers || []).map((t) => String(t).trim()).filter(Boolean))
  ).slice(0, 6);
  const cleanSteps = Array.from(
    new Set((input.helpfulSteps || []).map((s) => String(s).trim()).filter(Boolean))
  ).slice(0, 6);

  if (existingIndex >= 0) {
    const prev = list[existingIndex];
    const shouldAppendSummary =
      input.summary &&
      normalizeVi(prev.summary) !== normSummary &&
      !normalizeVi(prev.summary).includes(normSummary);

    const updated: CounselorMemoryItem = {
      ...prev,
      topic: input.topic.trim() || prev.topic,
      summary: shouldAppendSummary
        ? `${prev.summary} | Diễn biến mới: ${input.summary.trim()}`.slice(0, 500)
        : prev.summary,
      emotions: Array.from(new Set([...(prev.emotions || []), ...cleanEmotions])).slice(0, 8),
      triggers: Array.from(new Set([...(prev.triggers || []), ...cleanTriggers])).slice(0, 8),
      helpfulSteps: Array.from(new Set([...(prev.helpfulSteps || []), ...cleanSteps])).slice(0, 8),
      severity:
        input.severity === 'high' || prev.severity === 'high'
          ? 'high'
          : input.severity || prev.severity || 'moderate',
      occurrences: (Number(prev.occurrences) || 1) + 1,
      updatedAt: nowIso,
    };
    list[existingIndex] = updated;
    return { item: updated, action: 'updated' };
  }

  const created: CounselorMemoryItem = {
    id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    topic: input.topic.trim(),
    summary: input.summary.trim(),
    emotions: cleanEmotions,
    triggers: cleanTriggers,
    helpfulSteps: cleanSteps,
    severity: input.severity || 'moderate',
    occurrences: 1,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  list.unshift(created);
  // Cap at 40 entries keeping highest recency
  if (list.length > 40) {
    db.counselorMemory = list.slice(0, 40);
  }
  return { item: created, action: 'created' };
}

export function deleteCounselorMemory(db: any, id: string): boolean {
  const list = ensureMemoryArray(db);
  const before = list.length;
  db.counselorMemory = list.filter((m) => m.id !== id);
  return db.counselorMemory.length < before;
}

export function clearCounselorMemories(db: any): number {
  const list = ensureMemoryArray(db);
  const count = list.length;
  db.counselorMemory = [];
  return count;
}

export function getStudentSchoolContext(db: any, moodLogs: any[] = []) {
  const studentName = db?.student?.name || 'Học sinh';
  const className = db?.student?.className || '12A1';
  const tasks = Array.isArray(db?.tasks) ? db.tasks : [];
  const pendingTasks = tasks.filter((t: any) => !t?.done && t?.status !== 'completed').slice(0, 5);
  const exams = Array.isArray(db?.exams) ? db.exams.slice(0, 4) : [];

  return {
    studentName,
    className,
    pendingTaskCount: pendingTasks.length,
    pendingTasks: pendingTasks.map((t: any) => ({
      title: t.title || t.text || 'Bài tập',
      subject: t.subject || '',
      deadline: t.deadline || t.dueDate || '',
    })),
    upcomingExams: exams.map((e: any) => ({
      title: e.title || 'Đề kiểm tra',
      subject: e.subject || '',
      durationMinutes: e.durationMinutes || 45,
    })),
    recentMoods: (Array.isArray(moodLogs) ? moodLogs : []).slice(0, 3).map((m: any) => ({
      date: m.date,
      label: m.label || m.mood,
      note: m.note,
    })),
  };
}
