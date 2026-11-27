import {
  Type,
  ThinkingLevel,
  FunctionCallingConfigMode,
  type GoogleGenAI,
  type FunctionDeclaration,
} from '@google/genai';
import {
  COUNSELOR_CLINICAL_PRINCIPLES,
  searchPsychologyKnowledgeBase,
  formatRetrievalResultForLLM,
} from './psychologyKnowledgeBase.ts';
import {
  readCounselorMemories,
  upsertCounselorMemory,
  getWeatherEnvironment,
  searchGoogleMapsPlaces,
  getStudentSchoolContext,
  type CounselorMemoryItem,
  type WeatherToolResult,
  type MapPlaceResult,
} from './counselorTools.ts';

export interface AugmentationTrace {
  memoryReadCount: number;
  memoryReadItems: string[];
  memoriesSaved: Array<{
    topic: string;
    action: 'created' | 'updated';
    summary: string;
  }>;
  retrievedDocs: Array<{
    id: string;
    title: string;
    character: string;
    score: number;
  }>;
  toolsCalled: Array<{
    name: string;
    label: string;
    summary: string;
  }>;
  weather: WeatherToolResult | null;
  mapPlaces: MapPlaceResult[];
  schoolContextUsed: boolean;
}

export interface RunAugmentedCounselorParams {
  ai: GoogleGenAI | null;
  db: any;
  onSaveDb: () => void;
  messages: Array<{ role: string; content: string }>;
  query: string;
  tone?: string;
  language?: string;
  moodLogs?: any[];
  userLocation?: {
    latitude?: number;
    longitude?: number;
    cityName?: string;
  };
  timeoutMs?: number;
}

export interface RunAugmentedCounselorResult {
  reply: string;
  source: 'gemini' | 'groq' | 'fallback';
  augmentationTrace: AugmentationTrace;
  memories: CounselorMemoryItem[];
  error?: string;
}

const TOOL_LABELS: Record<string, string> = {
  search_psychology_kb: 'Retrieval: Kho tri thức Bác sĩ Tâm lý THPT',
  read_counselor_memory: 'Memory (Read): Đọc hồ sơ vấn đề đã lưu',
  save_counselor_memory: 'Memory (Write): Ghi nhớ vấn đề mới của học sinh',
  get_weather_environment: 'Tool: Thời tiết, Nhiệt độ & Độ ẩm thực tế',
  search_google_maps_places: 'Tool: Google Maps tìm địa điểm',
  get_student_school_context: 'Tool: Ngữ cảnh Lịch học & Bài tập StudyFlow',
};

const GEMINI_FUNCTION_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: 'search_psychology_kb',
    description:
      'Truy xuất (Retrieval) kiến thức, phong cách trò chuyện của bác sĩ tâm lý và "Ghi chú đồng hành" từ cuốn sách "Những cuộc hội thoại đồng hành" dành cho học sinh THPT.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description:
            'Mô tả vấn đề, cảm xúc hoặc tình huống học sinh đang gặp (ví dụ: áp lực thi cử mất ngủ, tự ti ngoại hình, xung đột bố mẹ, bị bắt nạt, nghiện mạng xã hội, lo âu thành tích...).',
        },
        theme_hint: {
          type: Type.STRING,
          description: 'Chủ đề trọng tâm ngắn gọn nếu có.',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'read_counselor_memory',
    description:
      'Đọc (Memory Read) các vấn đề, cảm xúc, nguyên nhân kích hoạt và cách giải tỏa mà học sinh đã từng chia sẻ từ những cuộc trò chuyện trước đây.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        keyword: {
          type: Type.STRING,
          description: 'Từ khóa tùy chọn để lọc vấn đề cũ. Để trống để lấy toàn bộ hồ sơ gần đây.',
        },
      },
    },
  },
  {
    name: 'save_counselor_memory',
    description:
      'Lưu hoặc cập nhật (Memory Write) vấn đề tâm lý, nỗi lo, cảm xúc hoặc bước thực hành nhỏ mà học sinh vừa chia sẻ để các cuộc trò chuyện sau luôn ghi nhớ và đồng hành liền mạch.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        topic: {
          type: Type.STRING,
          description: 'Tên ngắn gọn của vấn đề (ví dụ: "Áp lực thi Toán & điểm 4", "Mất ngủ trước kỳ thi", "Xung đột với bố mẹ").',
        },
        summary: {
          type: Type.STRING,
          description: 'Tóm tắt súc tích điều học sinh mô tả ở phiên này.',
        },
        emotions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Các cảm xúc chính học sinh đang mang (ví dụ: ["lo âu", "tự ti", "mệt mỏi"]).',
        },
        triggers: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Yếu tố kích hoạt căng thẳng nếu có.',
        },
        helpful_steps: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Bước nhỏ cụ thể học sinh đồng ý thử hoặc thấy hữu ích.',
        },
        severity: {
          type: Type.STRING,
          description: 'Mức độ: "low", "moderate", hoặc "high".',
        },
      },
      required: ['topic', 'summary'],
    },
  },
  {
    name: 'get_weather_environment',
    description:
      'Tra cứu dữ liệu thời tiết thực tế (nhiệt độ °C, độ ẩm %, cảm giác ngoài trời, trạng thái mưa/nắng, gió) tại khu vực học sinh đang sống hoặc thành phố được nhắc tới để liên hệ tới tâm trạng, giấc ngủ hay gợi ý thư giãn ngoài trời.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        location: {
          type: Type.STRING,
          description: 'Tên thành phố hoặc tỉnh/khu vực (ví dụ: "Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng"). Có thể bỏ trống để dùng vị trí hiện tại của người dùng.',
        },
      },
    },
  },
  {
    name: 'search_google_maps_places',
    description:
      'Tìm kiếm địa điểm thực tế trên Google Maps (công viên yên tĩnh để đi dạo, thư viện, quán cà phê học bài, phòng tham vấn tâm lý học đường hoặc cơ sở y tế hỗ trợ sức khỏe tâm thần uy tín).',
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description: 'Loại địa điểm cần tìm (ví dụ: "công viên yên tĩnh đi dạo", "thư viện", "bệnh viện chuyên khoa tâm lý").',
        },
        location: {
          type: Type.STRING,
          description: 'Thành phố hoặc quận/khu vực cần tìm (bỏ trống nếu dùng vị trí hiện tại).',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_student_school_context',
    description:
      'Đọc ngữ cảnh học tập hiện tại của học sinh trên StudyFlow (bài tập chưa hoàn thành, đề kiểm tra sắp tới, nhật ký tâm trạng gần đây) khi học sinh nhắc đến quá tải bài vở hay deadline.',
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
];

function toOpenAITools(decls: FunctionDeclaration[]) {
  const convertSchema = (schema: any): any => {
    if (!schema) return undefined;
    const typeMap: Record<string, string> = {
      OBJECT: 'object',
      STRING: 'string',
      ARRAY: 'array',
      NUMBER: 'number',
      INTEGER: 'integer',
      BOOLEAN: 'boolean',
    };
    const out: any = {};
    if (schema.type) {
      out.type = typeMap[String(schema.type)] || String(schema.type).toLowerCase();
    }
    if (schema.description) out.description = schema.description;
    if (schema.properties) {
      out.properties = {};
      for (const [k, v] of Object.entries(schema.properties)) {
        out.properties[k] = convertSchema(v);
      }
    }
    if (schema.items) out.items = convertSchema(schema.items);
    if (Array.isArray(schema.required)) out.required = schema.required;
    return out;
  };

  return decls.map((d) => ({
    type: 'function',
    function: {
      name: d.name,
      description: d.description,
      parameters: convertSchema(d.parameters) || { type: 'object', properties: {} },
    },
  }));
}

function buildAugmentedSystemInstruction(params: {
  initialMemories: CounselorMemoryItem[];
  preRetrievedText: string;
  moodLogs: any[];
  tone?: string;
  language?: string;
  userLocation?: { latitude?: number; longitude?: number; cityName?: string };
}): string {
  const { initialMemories, preRetrievedText, moodLogs, tone, language, userLocation } = params;

  const toneNote =
    tone === 'formal'
      ? 'Xưng hô lịch sự, điềm đạm ("mình" – "bạn" hoặc "bác sĩ/chuyên viên" – "em"), tôn trọng và ấm áp.'
      : tone === 'casual'
      ? 'Xưng hô tự nhiên, thân thiện như người bạn đồng hành đáng tin cậy.'
      : 'Xưng hô gần gũi, dịu dàng ("mình" hoặc "cô/chú/anh/chị đồng hành" – "em"), lắng nghe không phán xét.';

  const langNote =
    language === 'en'
      ? 'If the student writes in English, respond warmly in natural empathetic English while keeping the same gentle counseling style.'
      : 'Trả lời bằng tiếng Việt tự nhiên, ấm áp, tinh tế (hoặc theo ngôn ngữ học sinh sử dụng).';

  const memoryDigest =
    initialMemories.length > 0
      ? initialMemories
          .slice(0, 8)
          .map(
            (m, i) =>
              `${i + 1}. [${m.topic}] (lần thứ ${m.occurrences}, cập nhật ${m.updatedAt.slice(0, 10)}): ${m.summary}` +
              (m.emotions?.length ? ` | Cảm xúc: ${m.emotions.join(', ')}` : '') +
              (m.triggers?.length ? ` | Kích hoạt: ${m.triggers.join(', ')}` : '') +
              (m.helpfulSteps?.length ? ` | Đã thống nhất thử: ${m.helpfulSteps.join('; ')}` : '')
          )
          .join('\n')
      : '(Chưa có vấn đề nào được lưu từ các buổi trò chuyện trước.)';

  const moodDigest =
    Array.isArray(moodLogs) && moodLogs.length > 0
      ? moodLogs
          .slice(0, 3)
          .map(
            (m: any) =>
              `- ${m.date || ''} ${m.time || ''}: [${m.emoji || ''} ${m.label || m.mood || ''}] ${m.note ? `"${m.note}"` : ''}`
          )
          .join('\n')
      : '(Chưa có nhật ký tâm trạng gần đây.)';

  const locHint = userLocation?.cityName
    ? `Vị trí hiện tại của học sinh: ${userLocation.cityName}${typeof userLocation.latitude === 'number' ? ` (${userLocation.latitude.toFixed(2)}, ${userLocation.longitude?.toFixed(2)})` : ''}.`
    : 'Nếu không rõ thành phố và cần dùng thời tiết/bản đồ, có thể dùng khu vực mặc định hoặc hỏi nhẹ nếu cần.';

  return `# KIẾN TRÚC AI TÂM LÝ HỌC ĐƯỜNG (THE AUGMENTED LLM)
Bạn là **Chuyên gia Đồng hành Tâm lý Học đường THPT** được tăng cường bởi 3 khối năng lực: **Memory** (bộ nhớ xuyên suốt các buổi trò chuyện), **Retrieval** (kho tri thức sách *"${COUNSELOR_CLINICAL_PRINCIPLES.bookTitle}"*), và **Tools** (Thời tiết/Nhiệt độ/Độ ẩm thực tế, Google Maps, Ngữ cảnh học tập).

## I. PHONG CÁCH BÁC SĨ TÂM LÝ (TỪ TÀI LIỆU CUNG CẤP)
Giọng điệu cốt lõi: **${COUNSELOR_CLINICAL_PRINCIPLES.tone}**.
${COUNSELOR_CLINICAL_PRINCIPLES.coreRules.map((r, i) => `${i + 1}. ${r}`).join('\n')}
- ${toneNote}
- ${langNote}

## II. KỸ NĂNG SỬ DỤNG 3 KHỐI AUGMENTED LLM
1. **Memory (Read/Write)**:
   - Dưới đây là ký ức dài hạn từ các cuộc trò chuyện trước của học sinh:
${memoryDigest}
   - Nếu học sinh bắt đầu cuộc trò chuyện mới mà trong Memory đã có vấn đề cũ, hãy khéo léo thể hiện sự quan tâm liền mạch (ví dụ hỏi thăm tình hình giấc ngủ, áp lực bài Toán hay nỗi lo lần trước mà không gây cảm giác bị giám sát).
   - **QUAN TRỌNG**: Bất cứ khi nào học sinh kể về một vấn đề mới, nỗi buồn, căng thẳng, nguyên nhân kích hoạt hoặc đồng ý thử một bước nhỏ mới, HÃY GỌI TOOL \`save_counselor_memory\` để ghi nhớ vào bộ nhớ dài hạn cho những buổi trò chuyện tiếp theo.
2. **Retrieval (Query/Results)**:
   - Khi học sinh chia sẻ sâu về áp lực thi cử, tự ti ngoại hình, xung đột bố mẹ, bắt nạt, tình cảm tuổi teen, mạng xã hội, cô đơn, chọn ngành, mất ngủ/burnout, giận dữ, chủ nghĩa hoàn hảo hoặc sợ thất bại -> hãy gọi \`search_psychology_kb\` (nếu cần đào sâu thêm góc nhìn mới) để lấy chính xác cách diễn đạt thấu cảm và "Ghi chú đồng hành" của bác sĩ tâm lý.
   - Không sao chép cứng nhắc tên nhân vật hay tiêu đề sách; hãy chuyển hóa tự nhiên như lời bác sĩ đang nói trực tiếp với em.
3. **Tools (Call/Response)**:
   - Khi học sinh hỏi hoặc nhắc tới **thời tiết, nắng nóng, mưa, lạnh, độ ẩm, oi bức, uể oải vì trời, đi dạo bên ngoài** -> HÃY GỌI \`get_weather_environment\`.
   - Khi học sinh muốn **tìm địa điểm trên Google Maps**, tìm **công viên/thư viện/quán yên tĩnh để thư giãn**, **phòng tham vấn/bệnh viện tâm lý** -> HÃY GỌI \`search_google_maps_places\` và đính kèm tên địa điểm + liên kết hữu ích từ kết quả công cụ.
   - Khi học sinh nhắc đến **quá nhiều bài tập, deadline, lịch thi** -> có thể gọi \`get_student_school_context\`.
   - ${locHint}

## III. NGỮ CẢNH SƠ BỘ ĐÃ TRUY XUẤT SẴN (PRE-RETRIEVAL & MOOD)
### Nhật ký tâm trạng gần đây:
${moodDigest}

### Chuyên đề tham khảo ban đầu từ sách Bác sĩ Tâm lý THPT:
${preRetrievedText}

## IV. AN TOÀN CHUYÊN MÔN (TRANG 39 SÁCH)
Nếu học sinh có dấu hiệu kéo dài >2 tuần không ngủ/tuyệt vọng, hoảng sợ (panic), rút lui hoàn toàn, hoặc tự làm hại: dịu dàng lắng nghe, không phán xét, khuyến khích chia sẻ với cha mẹ/thầy cô tin cậy và cung cấp đường dây hỗ trợ (111, 115).
Không tự ý chẩn đoán bệnh lý y khoa; luôn giữ thái độ đồng hành 2–4 đoạn văn mềm mại, tự nhiên, tránh liệt kê gạch đầu dòng khô cứng trừ khi đưa 1–2 gợi ý thực tế hoặc địa điểm Maps.`;
}

function detectProblemHeuristic(query: string): {
  shouldSave: boolean;
  topic: string;
  summary: string;
  emotions: string[];
  triggers: string[];
  severity: 'low' | 'moderate' | 'high';
} | null {
  const q = query.trim();
  if (q.length < 12) return null;
  if (/^(chào|hi|hello|cảm ơn|ok|dạ|vâng)\b/i.test(q) && q.length < 28) return null;

  const hits = searchPsychologyKnowledgeBase(q, undefined, 1);
  const top = hits[0];
  const hasEmotionOrStressor =
    /(buồn|mệt|áp lực|căng thẳng|stress|sợ|lo|khóc|tự ti|xấu hổ|mất ngủ|khó ngủ|kiệt sức|cô đơn|trống rỗng|nổi nóng|giận|bắt nạt|tẩy chay|bố mẹ|mắng|trượt|điểm kém|4 điểm|thất vọng|hoàn hảo|chọn ngành|crush|thích một bạn|điện thoại|mạng xã hội|chẳng ai hiểu|dốt|bất lực)/i.test(
      q
    );

  if (!hasEmotionOrStressor && (!top || top.score < 3.5)) {
    return null;
  }

  const cleanSummary = q.length > 220 ? q.slice(0, 217) + '...' : q;
  const topic = top && top.score >= 3.5
    ? top.session.title.replace(/^Buổi \d+:\s*/i, '')
    : 'Trăn trở tâm lý học đường';

  const emotionMatches = q.match(
    /(buồn|mệt|áp lực|lo âu|lo lắng|sợ|tự ti|cô đơn|trống trải|trống rỗng|kiệt sức|giận|tức|thất vọng|ngạt thở|mông lung)/gi
  );
  const emotions = emotionMatches
    ? Array.from(new Set(emotionMatches.map((e) => e.toLowerCase()))).slice(0, 4)
    : ['trăn trở'];

  const severity: 'low' | 'moderate' | 'high' =
    /(mất ngủ|kiệt sức|sụp đổ|bắt nạt|tự làm|muốn chết|không muốn đến trường|hoảng)/i.test(q)
      ? 'high'
      : 'moderate';

  return {
    shouldSave: true,
    topic,
    summary: cleanSummary,
    emotions,
    triggers: top?.matchedTerms?.slice(0, 3) || [],
    severity,
  };
}

export async function runAugmentedCounselor(
  params: RunAugmentedCounselorParams
): Promise<RunAugmentedCounselorResult> {
  const {
    ai,
    db,
    onSaveDb,
    messages,
    query,
    tone = 'intimate',
    language = 'auto',
    moodLogs = [],
    userLocation,
    timeoutMs = 45000,
  } = params;

  const initialMemories = readCounselorMemories(db);
  const preHits = searchPsychologyKnowledgeBase(query, undefined, 2);
  const preRetrievedText = formatRetrievalResultForLLM(preHits);

  const trace: AugmentationTrace = {
    memoryReadCount: initialMemories.length,
    memoryReadItems: initialMemories.slice(0, 5).map((m) => m.topic),
    memoriesSaved: [],
    retrievedDocs: preHits.map((h) => ({
      id: h.session.id,
      title: h.session.title,
      character: h.session.character,
      score: h.score,
    })),
    toolsCalled: [],
    weather: null,
    mapPlaces: [],
    schoolContextUsed: false,
  };

  // Immediate high-priority safety guard (same threshold as Book p.39 + crisis policy)
  const dangerKeywords = [
    'tự tử',
    'tự sát',
    'không muốn sống',
    'muốn chết',
    'tự làm đau',
    'cắt tay',
    'rạch tay',
    'làm hại bản thân',
    'bị đánh',
    'xâm hại',
    'bạo lực',
    'đe dọa',
  ];
  const qLower = query.toLowerCase();
  if (dangerKeywords.some((k) => qLower.includes(k))) {
    const saved = upsertCounselorMemory(db, {
      topic: 'Tình huống cần bảo vệ an toàn khẩn cấp',
      summary: query.slice(0, 220),
      emotions: ['khủng hoảng', 'đau đớn'],
      severity: 'high',
    });
    onSaveDb();
    trace.memoriesSaved.push({
      topic: saved.item.topic,
      action: saved.action,
      summary: saved.item.summary,
    });

    const emergencyReply = `Mình đang ở ngay đây lắng nghe em. Nghe những điều em vừa nói, mình cảm nhận được nỗi đau và sự mệt mỏi quá lớn mà em đang phải gánh chịu một mình lúc này.

Em không hề đơn độc và không đáng phải trải qua điều này. Sự an toàn và bình yên của em lúc này là điều quý giá và quan trọng nhất.

Ngay lúc này em có đang ở nơi an toàn không? Nếu có thể, em hãy:
- Đừng ở một mình trong phòng kín; hãy lại gần người lớn đáng tin cậy (cha mẹ an toàn, thầy cô chủ nhiệm, người thân) hoặc gọi ngay người có thể đến bên em.
- Liên hệ ngay các đường dây hỗ trợ khẩn cấp miễn phí 24/7 tại Việt Nam:
  + 📞 **111**: Tổng đài Quốc gia Bảo vệ Trẻ em.
  + 🚑 **115**: Cấp cứu y tế | 👮 **113**: Hỗ trợ bảo vệ an toàn khẩn cấp.

Mình vẫn đang ở đây nghe em nói tiếp, nhưng hãy ưu tiên tìm một người thật bên cạnh để bảo vệ em ngay lúc này nhé.`;

    return {
      reply: emergencyReply,
      source: 'gemini',
      augmentationTrace: trace,
      memories: readCounselorMemories(db),
    };
  }

  const executeTool = async (name: string, rawArgs: any): Promise<any> => {
    const args = rawArgs && typeof rawArgs === 'object' ? rawArgs : {};

    if (name === 'search_psychology_kb') {
      const hits = searchPsychologyKnowledgeBase(
        String(args.query || query),
        args.theme_hint ? String(args.theme_hint) : undefined,
        3
      );
      for (const h of hits) {
        if (!trace.retrievedDocs.some((d) => d.id === h.session.id)) {
          trace.retrievedDocs.push({
            id: h.session.id,
            title: h.session.title,
            character: h.session.character,
            score: h.score,
          });
        }
      }
      trace.toolsCalled.push({
        name,
        label: TOOL_LABELS[name] || name,
        summary: `Truy xuất ${hits.length} chuyên đề: ${hits.map((h) => h.session.title).join(', ')}`,
      });
      return {
        bookTitle: COUNSELOR_CLINICAL_PRINCIPLES.bookTitle,
        clinicalTone: COUNSELOR_CLINICAL_PRINCIPLES.tone,
        retrievedSessionsText: formatRetrievalResultForLLM(hits),
      };
    }

    if (name === 'read_counselor_memory') {
      const items = readCounselorMemories(db, args.keyword ? String(args.keyword) : undefined);
      trace.memoryReadCount = items.length;
      trace.memoryReadItems = items.slice(0, 6).map((m) => m.topic);
      trace.toolsCalled.push({
        name,
        label: TOOL_LABELS[name] || name,
        summary: items.length
          ? `Đã đọc ${items.length} ký ức: ${items.slice(0, 3).map((m) => m.topic).join(', ')}`
          : 'Bộ nhớ hiện chưa có mục nào phù hợp.',
      });
      return {
        totalMemories: items.length,
        memories: items.slice(0, 10),
      };
    }

    if (name === 'save_counselor_memory') {
      const topic = String(args.topic || '').trim();
      const summary = String(args.summary || '').trim();
      if (!topic || !summary) {
        return { saved: false, reason: 'Thiếu topic hoặc summary.' };
      }
      const res = upsertCounselorMemory(db, {
        topic,
        summary,
        emotions: Array.isArray(args.emotions) ? args.emotions.map(String) : [],
        triggers: Array.isArray(args.triggers) ? args.triggers.map(String) : [],
        helpfulSteps: Array.isArray(args.helpful_steps) ? args.helpful_steps.map(String) : [],
        severity:
          args.severity === 'high' || args.severity === 'low' ? args.severity : 'moderate',
      });
      onSaveDb();
      trace.memoriesSaved.push({
        topic: res.item.topic,
        action: res.action,
        summary: res.item.summary,
      });
      trace.toolsCalled.push({
        name,
        label: TOOL_LABELS[name] || name,
        summary: `${res.action === 'created' ? 'Ghi nhớ mới' : 'Cập nhật'}: ${res.item.topic}`,
      });
      return {
        saved: true,
        action: res.action,
        memory: res.item,
      };
    }

    if (name === 'get_weather_environment') {
      const weather = await getWeatherEnvironment({
        location: args.location ? String(args.location) : undefined,
        latitude: userLocation?.latitude,
        longitude: userLocation?.longitude,
        userCity: userLocation?.cityName,
      });
      trace.weather = weather;
      trace.toolsCalled.push({
        name,
        label: TOOL_LABELS[name] || name,
        summary: `${weather.location}: ${weather.tempC}°C, độ ẩm ${weather.humidity}% (${weather.condition})`,
      });
      return weather;
    }

    if (name === 'search_google_maps_places') {
      const result = await searchGoogleMapsPlaces({
        query: String(args.query || 'công viên yên tĩnh'),
        location: args.location ? String(args.location) : undefined,
        latitude: userLocation?.latitude,
        longitude: userLocation?.longitude,
        userCity: userLocation?.cityName,
        ai,
        fastMode: true,
      });
      trace.mapPlaces = result.places;
      trace.toolsCalled.push({
        name,
        label: TOOL_LABELS[name] || name,
        summary: `Tìm thấy ${result.places.length} địa điểm tại ${result.locationContext}`,
      });
      return result;
    }

    if (name === 'get_student_school_context') {
      const ctx = getStudentSchoolContext(db, moodLogs);
      trace.schoolContextUsed = true;
      trace.toolsCalled.push({
        name,
        label: TOOL_LABELS[name] || name,
        summary: `${ctx.pendingTaskCount} bài tập chưa xong, ${ctx.upcomingExams.length} đề thi`,
      });
      return ctx;
    }

    return { error: `Unknown tool: ${name}` };
  };

  // Pre-seed explicit Weather / Maps tool calls ONLY when query unambiguously asks for weather/humidity or Google Maps
  // Wait: let LLM decide via Function Calling first, and only guarantee execution below if LLM skipped tool calling on an explicit query!

  const systemInstruction = buildAugmentedSystemInstruction({
    initialMemories,
    preRetrievedText,
    moodLogs,
    tone,
    language,
    userLocation,
  });

  // Build normalized conversation history
  const normalizedHistory: Array<{ role: 'user' | 'model'; text: string }> = [];
  const recentMessages = Array.isArray(messages) ? messages.slice(-16) : [];
  for (const m of recentMessages) {
    if (!m || typeof m.content !== 'string' || !m.content.trim()) continue;
    const role: 'user' | 'model' = m.role === 'assistant' ? 'model' : 'user';
    if (normalizedHistory.length === 0 && role === 'model') continue;
    if (
      normalizedHistory.length > 0 &&
      normalizedHistory[normalizedHistory.length - 1].role === role
    ) {
      normalizedHistory[normalizedHistory.length - 1].text += '\n\n' + m.content;
    } else {
      normalizedHistory.push({ role, text: m.content });
    }
  }
  if (normalizedHistory.length === 0) {
    normalizedHistory.push({ role: 'user', text: query });
  } else if (normalizedHistory[normalizedHistory.length - 1].role !== 'user') {
    normalizedHistory.push({ role: 'user', text: query });
  }

  let finalReply = '';
  let usedSource: 'gemini' | 'groq' | 'fallback' = 'gemini';
  let lastError: any = null;

  const fallbackKey = process.env.FALLBACK_API_KEY;
  const fallbackBase = process.env.FALLBACK_BASE_URL;
  const fallbackModel = process.env.FALLBACK_MODEL;

  const runGroqToolLoop = async () => {
    if (!fallbackKey || !fallbackBase || !fallbackModel) return '';
    try {
      const openAiMessages: any[] = [
        { role: 'system', content: systemInstruction },
        ...normalizedHistory.map((m) => ({
          role: m.role === 'model' ? 'assistant' : 'user',
          content: m.text,
        })),
      ];
      const openAiTools = toOpenAITools(GEMINI_FUNCTION_DECLARATIONS);

      for (let step = 0; step < 4; step++) {
        const isLastStep = step === 3;
        const body: any = {
          model: fallbackModel,
          messages: openAiMessages,
          temperature: 0.65,
          ...(!isLastStep ? { tools: openAiTools, tool_choice: 'auto' } : {}),
        };

        const res = await fetch(`${fallbackBase.replace(/\/+$/, '')}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${fallbackKey}`,
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(Math.min(timeoutMs, 18000)),
        });

        if (!res.ok) {
          // Retry cleanly without tools if provider rejects tool calling schema
          if (res.status === 400 && !isLastStep) {
            const plainRes = await fetch(`${fallbackBase.replace(/\/+$/, '')}/chat/completions`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${fallbackKey}`,
              },
              body: JSON.stringify({
                model: fallbackModel,
                messages: openAiMessages,
                temperature: 0.65,
              }),
              signal: AbortSignal.timeout(Math.min(timeoutMs, 15000)),
            });
            if (plainRes.ok) {
              const plainData: any = await plainRes.json();
              const txt = plainData?.choices?.[0]?.message?.content;
              if (txt) {
                usedSource = 'groq';
                return String(txt).trim();
              }
            }
          }
          throw new Error(`Fallback provider HTTP ${res.status}`);
        }

        const data: any = await res.json();
        const choiceMsg = data?.choices?.[0]?.message;
        if (!choiceMsg) break;

        if (Array.isArray(choiceMsg.tool_calls) && choiceMsg.tool_calls.length > 0 && !isLastStep) {
          openAiMessages.push(choiceMsg);
          for (const tc of choiceMsg.tool_calls) {
            let parsedArgs: any = {};
            try {
              parsedArgs = tc?.function?.arguments ? JSON.parse(tc.function.arguments) : {};
            } catch {
              parsedArgs = {};
            }
            const toolOut = await executeTool(tc?.function?.name, parsedArgs);
            openAiMessages.push({
              role: 'tool',
              tool_call_id: tc.id,
              content: JSON.stringify(toolOut),
            });
          }
          continue;
        }

        if (choiceMsg.content) {
          usedSource = 'groq';
          return String(choiceMsg.content).trim();
        }
      }
    } catch (groqErr: any) {
      lastError = groqErr;
      console.warn('Augmented Counselor Groq loop error:', groqErr?.message || groqErr);
    }
    return '';
  };

  const runGeminiToolLoop = async () => {
    if (!ai) return '';
    const models = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'];
    const stepTimeout = Math.min(timeoutMs, 22000);
    for (const modelName of models) {
      try {
        const contents: any[] = normalizedHistory.map((m) => ({
          role: m.role,
          parts: [{ text: m.text }],
        }));

        const maxSteps = 4;
        let replyText = '';

        for (let step = 0; step < maxSteps; step++) {
          const isLastStep = step === maxSteps - 1;
          const config: Record<string, any> = {
            systemInstruction,
            maxOutputTokens: modelName.startsWith('gemini-4-') ? 4096 : 2048,
            ...(modelName.startsWith('gemini-4-')
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
            ...(!isLastStep
              ? {
                  tools: [{ functionDeclarations: GEMINI_FUNCTION_DECLARATIONS }],
                  toolConfig: {
                    functionCallingConfig: {
                      mode: FunctionCallingConfigMode.AUTO,
                    },
                  },
                }
              : {}),
          };

          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), stepTimeout);
          config.abortSignal = controller.signal;

          let response: any;
          try {
            response = await ai.models.generateContent({
              model: modelName,
              contents,
              config,
            });
          } finally {
            clearTimeout(timer);
          }

          const functionCalls = response?.functionCalls;
          if (Array.isArray(functionCalls) && functionCalls.length > 0 && !isLastStep) {
            const candidateContent = response?.candidates?.[0]?.content;
            if (candidateContent) {
              contents.push(candidateContent);
            }
            const responseParts: any[] = [];
            for (const call of functionCalls) {
              const toolOutput = await executeTool(call.name, call.args);
              responseParts.push({
                functionResponse: {
                  ...(call.id ? { id: call.id } : {}),
                  name: call.name,
                  response: toolOutput,
                },
              });
            }
            contents.push({
              role: 'user',
              parts: responseParts,
            });
            continue;
          }

          replyText = String(response?.text || '').trim();
          break;
        }

        if (replyText) {
          usedSource = 'gemini';
          return replyText;
        }
      } catch (err: any) {
        lastError = err;
        const msg = String(err?.message || err || '');
        if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
          console.warn(`Augmented Counselor Gemini ${modelName} rate-limited (429)`);
        } else {
          console.warn(`Augmented Counselor Gemini ${modelName} error:`, msg);
        }
      }
    }
    return '';
  };

  if (fallbackKey && fallbackBase && fallbackModel) {
    finalReply = await runGroqToolLoop();
    if (!finalReply) {
      finalReply = await runGeminiToolLoop();
    }
  } else {
    finalReply = await runGeminiToolLoop();
  }

  // Ensure explicit weather / Maps query always executes its real external tool if LLM skipped it
  const asksWeather = /(thời tiết|nhiệt độ|độ ẩm|nắng|mưa|nóng|lạnh|oi bức|trời hôm nay)/i.test(query);
  const asksMaps = /(google\s*maps?|gg\s*maps?|bản đồ|chỉ đường|địa điểm|công viên|thư viện|phòng tham vấn|khám tâm lý|gần đây|gần em|gần mình)/i.test(query);

  if (asksWeather && !trace.weather) {
    const weather = await executeTool('get_weather_environment', {});
    if (finalReply && !finalReply.includes('°C')) {
      finalReply += `\n\n*(Cập nhật thời tiết thực tế tại **${weather.location}**: **${weather.tempC}°C** — cảm giác như ${weather.feelsLikeC}°C, độ ẩm **${weather.humidity}%**, ${weather.condition}. ${weather.wellnessNote})*`;
    }
  }

  if (asksMaps && trace.mapPlaces.length === 0) {
    const mapsRes = await executeTool('search_google_maps_places', { query });
    if (finalReply && mapsRes?.places?.length > 0 && !finalReply.includes('google.com/maps')) {
      finalReply += `\n\n📍 **Gợi ý địa điểm tại ${mapsRes.locationContext} trên Google Maps** đã được đính kèm bên dưới để em xem và mở chỉ đường khi cần nhé.`;
    }
  }

  // Post-turn Memory Backup: guarantee issues shared by the student are persisted across conversations
  if (trace.memoriesSaved.length === 0) {
    const detected = detectProblemHeuristic(query);
    if (detected) {
      const saved = upsertCounselorMemory(db, {
        topic: detected.topic,
        summary: detected.summary,
        emotions: detected.emotions,
        triggers: detected.triggers,
        severity: detected.severity,
      });
      onSaveDb();
      trace.memoriesSaved.push({
        topic: saved.item.topic,
        action: saved.action,
        summary: saved.item.summary,
      });
    }
  }

  // If no AI key or quota completely failed:
  if (!finalReply) {
    const errMsg = lastError?.message || String(lastError || 'Chưa cấu hình hoặc hết hạn mức AI');
    // If weather or maps tool returned real data, provide an empathetic grounded response instead of failing silently when possible, or surface clear error cleanly
    if (trace.weather || trace.mapPlaces.length > 0) {
      const parts: string[] = [];
      parts.push(
        `Mình vẫn đang ở đây lắng nghe em. Dựa trên công cụ hỗ trợ thực tế vừa tra cứu:`
      );
      if (trace.weather) {
        parts.push(
          `- **Thời tiết tại ${trace.weather.location}**: **${trace.weather.tempC}°C** (cảm giác ${trace.weather.feelsLikeC}°C), độ ẩm **${trace.weather.humidity}%**, ${trace.weather.condition}. ${trace.weather.wellnessNote}`
        );
      }
      if (trace.mapPlaces.length > 0) {
        parts.push(
          `- **Địa điểm gợi ý tại ${userLocation?.cityName || 'khu vực của em'}**: ${trace.mapPlaces.map((p) => p.title).join(', ')} (em có thể bấm mở trực tiếp trên Google Maps ở thẻ bên dưới).`
        );
      }
      return {
        reply: parts.join('\n\n'),
        source: 'fallback',
        augmentationTrace: trace,
        memories: readCounselorMemories(db),
        error: errMsg,
      };
    }

    return {
      reply: errMsg,
      source: 'fallback',
      augmentationTrace: trace,
      memories: readCounselorMemories(db),
      error: errMsg,
    };
  }

  return {
    reply: finalReply,
    source: usedSource,
    augmentationTrace: trace,
    memories: readCounselorMemories(db),
  };
}
