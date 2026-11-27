import { normalizeVi } from './psychologyKnowledgeBase.ts';

export interface TutorLessonDoc {
  id: string;
  lessonNumber: number;
  title: string;
  chapter: string;
  keywords: string[];
  coreFormulas: string[];
  keyMethods: string;
  commonTraps: string;
  workedExample: string;
}

export const TUTOR_KB_META = {
  bookTitle: 'Luyện Thi ĐGNL ĐHQG TP.HCM — Phần Toán Học (Th.S Bùi Văn Công / Masterbook)',
  lessonCount: 47,
};

export const TUTOR_KB_LESSONS: TutorLessonDoc[] = [
  {
    id: 'bai-01-tap-hop',
    lessonNumber: 1,
    title: 'Bài 1: Tập hợp và các phép toán trên tập hợp. Bất phương trình bậc nhất hai ẩn',
    chapter: 'Đại số & Tổ hợp',
    keywords: [
      'tap hop', 'tap con', 'giao', 'hop', 'hieu', 'phan bu', 'khoang', 'doan', 'nua khoang',
      'venn', 'so phan tu', 'quy hoach tuyen tinh', 'bat phuong trinh bac nhat hai an', 'mien nghiem'
    ],
    coreFormulas: [
      'Số tập con của tập có $n$ phần tử là $2^n$.',
      'Giao: $A \\cap B = \\{x \\mid x \\in A \\text{ và } x \\in B\\}$; Hợp: $A \\cup B = \\{x \\mid x \\in A \\text{ hoặc } x \\in B\\}$; Hiệu: $A \\setminus B = \\{x \\mid x \\in A, x \\notin B\\}$.',
      'Công thức cộng số phần tử: $n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$.',
      'Cho $A \\cup B \\cup C$: $n(A \\cup B \\cup C) = n(A)+n(B)+n(C)-n(A\\cap B)-n(B\\cap C)-n(C\\cap A)+n(A\\cap B\\cap C)$.',
    ],
    keyMethods:
      'Với khoảng/đoạn số thực, luôn biểu diễn lên trục số để xét chính xác đầu mút (ngoặc vuông $\\le,\\ge$ vs ngoặc tròn $<,>$). Với BPT bậc nhất hai ẩn $ax+by \\le c$, vẽ đường thẳng $d: ax+by=c$, thử một điểm ngoài $d$ (thường $(0;0)$) để xác định miền nghiệm; cực trị của $F=\\alpha x + \\beta y$ trên đa giác miền nghiệm đạt tại một trong các đỉnh.',
    commonTraps:
      'Dễ nhầm lẫn lấy hoặc bỏ đầu mút khi lấy phần bù $C_{\\mathbb{R}}A = \\mathbb{R} \\setminus A$ và khi tìm $m$ để $A \\subset B$ (phải kiểm tra dấu "=" tại đầu mút và trường hợp tập hợp rỗng).',
    workedExample:
      'Bài toán biểu đồ Venn lớp 10A có 45 học sinh: 25 thích Toán, 20 thích Văn, 5 không thích cả hai -> số học sinh thích ít nhất 1 môn là $45-5=40$, suy ra số học sinh thích cả hai là $25+20-40=5$.',
  },
  {
    id: 'bai-02-gia-tri-luong-giac',
    lessonNumber: 2,
    title: 'Bài 2: Giá trị lượng giác của một góc lượng giác',
    chapter: 'Lượng giác & Tam giác',
    keywords: [
      'gia tri luong giac', 'duong tron luong giac', 'cung doi', 'cung bu', 'cung phu', 'hon kem pi',
      'sin', 'cos', 'tan', 'cot', 'radian', 'goc luong giac'
    ],
    coreFormulas: [
      '$\\sin^2\\alpha + \\cos^2\\alpha = 1$; $\\tan\\alpha \\cdot \\cot\\alpha = 1$ (khi xác định).',
      '$1 + \\tan^2\\alpha = \\frac{1}{\\cos^2\\alpha}$ ($\\cos\\alpha \\neq 0$); $1 + \\cot^2\\alpha = \\frac{1}{\\sin^2\\alpha}$ ($\\sin\\alpha \\neq 0$).',
      'Cung liên kết (Cos đối – Sin bù – Phụ chéo – Hơn kém $\\pi$ tan, cot): $\\cos(-\\alpha)=\\cos\\alpha$, $\\sin(\\pi-\\alpha)=\\sin\\alpha$, $\\sin(\\frac{\\pi}{2}-\\alpha)=\\cos\\alpha$, $\\tan(\\alpha+\\pi)=\\tan\\alpha$.',
      'Đổi độ – radian: $a^\\circ = \\frac{a\\pi}{180}$ rad.',
    ],
    keyMethods:
      'Xác định góc phần tư (I: tất cả dương; II: $\\sin>0$; III: $\\tan,\\cot>0$; IV: $\\cos>0$) trước khi khai căn tìm $\\sin\\alpha$ hoặc $\\cos\\alpha$ từ hằng đẳng thức $\\sin^2\\alpha+\\cos^2\\alpha=1$.',
    commonTraps:
      'Quên xét dấu $\\sin\\alpha, \\cos\\alpha$ theo khoảng góc phần tư cho trước nên chọn sai dấu $+$ hoặc $-$.',
    workedExample:
      'Biết $\\sin\\alpha = \\frac{3}{5}$ và $\\frac{\\pi}{2} < \\alpha < \\pi$ (góc phần tư II nên $\\cos\\alpha < 0$) $\\Rightarrow \\cos\\alpha = -\\sqrt{1 - (\\frac{3}{5})^2} = -\\frac{4}{5}$, $\\tan\\alpha = -\\frac{3}{4}$.',
  },
  {
    id: 'bai-03-cong-thuc-luong-giac',
    lessonNumber: 3,
    title: 'Bài 3: Công thức lượng giác',
    chapter: 'Lượng giác & Tam giác',
    keywords: [
      'cong thuc luong giac', 'cong thuc cong', 'nhan doi', 'ha bac', 'tich thanh tong', 'tong thanh tich',
      'sin(a+b)', 'cos(a+b)', 'cos2a', 'sin2a'
    ],
    coreFormulas: [
      'Cộng: $\\sin(a\\pm b)=\\sin a\\cos b\\pm\\cos a\\sin b$; $\\cos(a\\pm b)=\\cos a\\cos b\\mp\\sin a\\sin b$; $\\tan(a\\pm b)=\\frac{\\tan a\\pm\\tan b}{1\\mp\\tan a\\tan b}$.',
      'Nhân đôi: $\\sin 2a = 2\\sin a\\cos a$; $\\cos 2a = \\cos^2 a - \\sin^2 a = 2\\cos^2 a - 1 = 1 - 2\\sin^2 a$; $\\tan 2a = \\frac{2\\tan a}{1-\\tan^2 a}$.',
      'Hạ bậc: $\\cos^2 a = \\frac{1+\\cos 2a}{2}$; $\\sin^2 a = \\frac{1-\\cos 2a}{2}$.',
      'Tích $\\leftrightarrow$ Tổng: $\\cos a\\cos b = \\frac{1}{2}[\\cos(a-b)+\\cos(a+b)]$; $\\sin a\\sin b = \\frac{1}{2}[\\cos(a-b)-\\cos(a+b)]$; $\\sin a\\cos b = \\frac{1}{2}[\\sin(a-b)+\\sin(a+b)]$.',
    ],
    keyMethods:
      'Gặp bậc 2 dùng hạ bậc; gặp tích $\\sin,\\cos$ khác cung dùng tích thành tổng; gặp $a\\sin x + b\\cos x$ chia cả hai vế cho $\\sqrt{a^2+b^2}$ để đưa về một hàm $\\sin$ hoặc $\\cos$.',
    commonTraps:
      'Nhầm dấu trong công thức $\\cos(a+b) = \\cos a\\cos b - \\sin a\\sin b$ và $\\sin a\\sin b = \\frac{1}{2}[\\cos(a-b) - \\cos(a+b)]$ (cos hiệu trừ cos tổng).',
    workedExample:
      'Rút gọn $P = \\sin^2 x + \\sin^2(\\frac{\\pi}{3}-x) + \\sin x\\sin(\\frac{\\pi}{3}-x)$ bằng hạ bậc và tích thành tổng thu được $P = \\frac{3}{4}$.',
  },
  {
    id: 'bai-04-phuong-trinh-luong-giac',
    lessonNumber: 4,
    title: 'Bài 4: Phương trình lượng giác cơ bản và thường gặp',
    chapter: 'Lượng giác & Tam giác',
    keywords: [
      'phuong trinh luong giac', 'ho nghiem', 'nghiem dac biet', 'dieu kien xac dinh', 'tanx', 'cotx', 'dem nghiem'
    ],
    coreFormulas: [
      '$\\sin x = \\sin\\alpha \\iff x = \\alpha + k2\\pi$ hoặc $x = \\pi - \\alpha + k2\\pi$ ($k\\in\\mathbb{Z}$).',
      '$\\cos x = \\cos\\alpha \\iff x = \\pm\\alpha + k2\\pi$ ($k\\in\\mathbb{Z}$).',
      '$\\tan x = \\tan\\alpha \\iff x = \\alpha + k\\pi$ ($x \\neq \\frac{\\pi}{2}+m\\pi$); $\\cot x = \\cot\\alpha \\iff x = \\alpha + k\\pi$ ($x \\neq m\\pi$).',
      'Đặc biệt: $\\sin x = 0 \\iff x=k\\pi$; $\\cos x = 0 \\iff x=\\frac{\\pi}{2}+k\\pi$; $\\sin x=1 \\iff x=\\frac{\\pi}{2}+k2\\pi$; $\\cos x=-1 \\iff x=\\pi+k2\\pi$.',
    ],
    keyMethods:
      'Bước 1: Đặt ĐKXĐ (nếu có mẫu số, $\\tan, \\cot, \\sqrt{}$). Bước 2: Biến đổi về cùng góc/cùng hàm (đặt ẩn phụ hoặc dùng $a\\sin x+b\\cos x=c$, đk có nghiệm $a^2+b^2 \\ge c^2$). Bước 3: Đối chiếu điều kiện và đếm nghiệm thuộc khoảng $[\\alpha;\\beta]$ bằng bất đẳng thức tìm $k\\in\\mathbb{Z}$.',
    commonTraps:
      'Quên loại nghiệm ngoại lai làm $\\cos x = 0$ (với $\\tan$) hoặc $\\sin x = 0$ (với $\\cot$); nhầm chu kỳ $k\\pi$ với $k2\\pi$.',
    workedExample:
      'Giải $\\sin 2x = \\frac{1}{2}$ trên $[0; \\pi]$: $2x = \\frac{\\pi}{6}+k2\\pi \\Rightarrow x=\\frac{\\pi}{12}+k\\pi$ hoặc $2x=\\frac{5\\pi}{6}+k2\\pi \\Rightarrow x=\\frac{5\\pi}{12}+k\\pi$. Với $k=0$ thu được 2 nghiệm $\\frac{\\pi}{12}, \\frac{5\\pi}{12}$.',
  },
  {
    id: 'bai-05-he-thuc-luong-tam-giac',
    lessonNumber: 5,
    title: 'Bài 5: Hệ thức lượng trong tam giác',
    chapter: 'Lượng giác & Tam giác',
    keywords: [
      'dinh ly cosin', 'dinh ly sin', 'heron', 'dien tich tam giac', 'ban kinh noi tiep', 'ngoai tiep',
      'duong trung tuyen', 'giai tam giac'
    ],
    coreFormulas: [
      'Định lý Cosin: $a^2 = b^2 + c^2 - 2bc\\cos A \\Rightarrow \\cos A = \\frac{b^2+c^2-a^2}{2bc}$.',
      'Định lý Sin: $\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R$.',
      'Độ dài trung tuyến: $m_a^2 = \\frac{b^2+c^2}{2} - \\frac{a^2}{4}$.',
      'Diện tích: $S = \\frac{1}{2}ah_a = \\frac{1}{2}bc\\sin A = \\frac{abc}{4R} = pr = \\sqrt{p(p-a)(p-b)(p-c)}$ với $p=\\frac{a+b+c}{2}$.',
    ],
    keyMethods:
      'Biết 3 cạnh $\\to$ dùng Cosin tìm góc, Heron tính $S$, suy ra $R=\\frac{abc}{4S}$ và $r=\\frac{S}{p}$. Biết 2 cạnh và góc xen giữa $\\to$ Cosin tìm cạnh còn lại. Biết 1 cạnh và 2 góc $\\to$ Định lý Sin.',
    commonTraps:
      'Nhầm lẫn giữa $R$ (bán kính đường tròn ngoại tiếp) và $r$ (nội tiếp); quên bình phương ở mẫu $4$ trong $m_a^2 = \\frac{2(b^2+c^2)-a^2}{4}$.',
    workedExample:
      'Tam giác có $a=5, b=6, c=7 \\Rightarrow p=9, S=\\sqrt{9\\cdot 4\\cdot 3\\cdot 2}=6\\sqrt{6} \\Rightarrow r=\\frac{6\\sqrt{6}}{9}=\\frac{2\\sqrt{6}}{3}$, $R=\\frac{210}{24\\sqrt{6}}=\\frac{35\\sqrt{6}}{24}$.',
  },
  {
    id: 'bai-06-dau-tam-thuc-bac-hai',
    lessonNumber: 6,
    title: 'Bài 6: Dấu của tam thức bậc hai',
    chapter: 'Đại số & Tổ hợp',
    keywords: [
      'tam thuc bac hai', 'delta', 'trong trai ngoai cung', 'luon duong', 'luon am', 'vo nghiem', 'co nghiem voi moi x'
    ],
    coreFormulas: [
      'Tam thức $f(x) = ax^2+bx+c$ ($a\\neq 0$), $\\Delta = b^2-4ac$.',
      '$\\Delta < 0$: $f(x)$ luôn cùng dấu với $a$ $\\forall x \\in \\mathbb{R}$. $\\Delta = 0$: cùng dấu $a$ $\\forall x \\neq -\\frac{b}{2a}$. $\\Delta > 0$: "Trong trái, ngoài cùng" (giữa 2 nghiệm trái dấu $a$, ngoài khoảng 2 nghiệm cùng dấu $a$).',
      '$f(x) > 0, \\forall x \\in \\mathbb{R} \\iff a > 0$ và $\\Delta < 0$.',
      '$f(x) \\ge 0, \\forall x \\in \\mathbb{R} \\iff a > 0$ và $\\Delta \\le 0$.',
    ],
    keyMethods:
      'Khi hệ số $a$ chứa tham số $m$ (ví dụ $(m-1)x^2 + \\dots$), BẮT BUỘC chia 2 trường hợp: TH1 $a=0$ (thay trực tiếp vào kiểm tra xem $f(x)$ có thỏa mãn $\\forall x\\in\\mathbb{R}$ không) và TH2 $a\\neq 0$ (dùng bảng tiêu chuẩn $a, \\Delta$).',
    commonTraps:
      'Quên xét trường hợp hệ số $a = 0$ khiến thiếu hoặc thừa giá trị biên của tham số $m$.',
    workedExample:
      'Tìm $m$ để $mx^2 - 2mx + m + 3 > 0, \\forall x\\in\\mathbb{R}$: TH1 $m=0 \\Rightarrow 3>0$ (thỏa mãn!). TH2 $m\\neq 0 \\Rightarrow m>0$ và $\\Delta\' = m^2 - m(m+3) = -3m < 0 \\iff m>0$. Hợp lại: $m \\ge 0$.',
  },
  {
    id: 'bai-07-bat-phuong-trinh-bac-hai',
    lessonNumber: 7,
    title: 'Bài 7: Bất phương trình bậc hai và phương trình quy về bậc hai',
    chapter: 'Đại số & Tổ hợp',
    keywords: [
      'bat phuong trinh bac hai', 'phuong trinh chua can', 'can a bang b', 'can a bang can b', 'nghiem ngoai lai', 'dieu kien'
    ],
    coreFormulas: [
      '$\\sqrt{A} = \\sqrt{B} \\iff \\begin{cases} A \\ge 0 \\text{ (hoặc } B \\ge 0\\text{)} \\\\ A = B \\end{cases}$.',
      '$\\sqrt{A} = B \\iff \\begin{cases} B \\ge 0 \\\\ A = B^2 \\end{cases}$.',
      'Nếu nâng lũy thừa không đặt điều kiện không âm hai vế ($\\sqrt{A}=B \\Rightarrow A=B^2$) thì PHẢI thử lại tất cả nghiệm vào phương trình ban đầu.',
    ],
    keyMethods:
      'Với BPT phân thức/tích: lập bảng xét dấu tất cả nhị thức bậc nhất và tam thức bậc hai, chú ý điểm làm mẫu bằng $0$ gạch hai sọc ($\\parallel$). Với PT chứa căn: ưu tiên dùng phép biến đổi tương đương có điều kiện $B \\ge 0$.',
    commonTraps:
      'Bình phương hai vế $\\sqrt{A}=B$ mà quên điều kiện $B \\ge 0$ nên lấy nhầm nghiệm âm cho $B$.',
    workedExample:
      'Giải $\\sqrt{2x^2-3x+1} = x-1$: ĐK $x-1\\ge 0 \\iff x\\ge 1$. Bình phương: $2x^2-3x+1 = x^2-2x+1 \\iff x^2-x=0 \\iff x=0$ (loại) hoặc $x=1$ (nhận).',
  },
  {
    id: 'bai-08-hoan-vi-chinh-hop-to-hop',
    lessonNumber: 8,
    title: 'Bài 8: Hoán vị, Chỉnh hợp, Tổ hợp & Quy tắc đếm',
    chapter: 'Đại số & Tổ hợp',
    keywords: [
      'quy tac cong', 'quy tac nhan', 'hoan vi', 'chinh hop', 'to hop', 'vong quanh', 'hoan vi lap',
      'dau hieu chia het', 'lap so tu nhien', 'ke nhau'
    ],
    coreFormulas: [
      'Hoán vị $n$ phần tử: $P_n = n!$; Hoán vị vòng quanh $n$ phần tử: $(n-1)!$; Hoán vị lặp: $\\frac{n!}{n_1!n_2!\\dots n_k!}$.',
      'Chỉnh hợp (có thứ tự): $A_n^k = \\frac{n!}{(n-k)!}$ ($1\\le k\\le n$).',
      'Tổ hợp (không thứ tự): $C_n^k = \\frac{n!}{k!(n-k)!}$ ($0\\le k\\le n$), $C_n^k = C_n^{n-k}$, $C_{n+1}^k = C_n^k + C_n^{k-1}$.',
      'Dấu hiệu chia hết: chia hết 3/9 (tổng chữ số), chia hết 4/25 (2 chữ số cuối), chia hết 8 (3 chữ số cuối), chia hết 11 (tổng vị trí lẻ trừ chẵn chia hết 11).',
    ],
    keyMethods:
      'Phân biệt rõ: chọn $k$ phần tử KHÔNG sắp thứ tự $\\to C_n^k$; chọn VÀ sắp xếp vị trí $\\to A_n^k$. Bài toán "kề nhau" $\\to$ buộc khối thành 1 phần tử rồi nhân hoán vị nội bộ. Bài toán "không kề nhau" $\\to$ xếp nhóm còn lại trước rồi chèn vào vách ngăn (khe hở). Bài toán "ít nhất 1..." $\\to$ dùng phần bù (Tổng trường hợp trừ trường hợp phủ định).',
    commonTraps:
      'Quên điều kiện chữ số hàng đầu khác $0$ khi lập số tự nhiên; đếm trùng lặp khi phân chia trường hợp chưa rời nhau.',
    workedExample:
      'Xếp 5 nam và 3 nữ thành hàng ngang sao cho không có 2 nữ nào đứng cạnh nhau: xếp 5 nam có $5!=120$ cách (tạo ra 6 khe trống), chọn 3 khe xếp 3 nữ có $A_6^3 = 120$ cách $\\Rightarrow 120\\cdot 120 = 14400$ cách.',
  },
  {
    id: 'bai-09-nhi-thuc-newton',
    lessonNumber: 9,
    title: 'Bài 9: Nhị thức Newton',
    chapter: 'Đại số & Tổ hợp',
    keywords: [
      'nhi thuc newton', 'so hang tong quat', 'he so x^m', 'so hang khong chua x', 'tong he so', 'khai trien'
    ],
    coreFormulas: [
      '$(a+b)^n = \\sum_{k=0}^n C_n^k a^{n-k} b^k$.',
      'Số hạng thứ $k+1$: $T_{k+1} = C_n^k a^{n-k} b^k$ (khai triển có $n+1$ số hạng).',
      'Tổng các hệ số của đa thức $P(x)$ bằng $P(1)$ (ví dụ $(1+1)^n = 2^n$). Đan dấu: $(1-1)^n = 0$.',
      'Đồng nhất thức đạo hàm/tích phân: $kC_n^k = nC_{n-1}^{k-1}$; $\\frac{C_n^k}{k+1} = \\frac{C_{n+1}^{k+1}}{n+1}$.',
    ],
    keyMethods:
      'Gộp hết lũy thừa của biến $x$ trong $T_{k+1}$ thành $x^{f(k)}$, giải $f(k) = m$ tìm $k \\in \\mathbb{Z}, 0\\le k\\le n$. Nếu tìm "hệ số" thì KHÔNG lấy phần $x^m$; nếu tìm "số hạng" thì PHẢI kèm cả $x^m$.',
    commonTraps:
      'Nhầm dấu trừ của số hạng $b$ (ví dụ $(-2/x)^k = (-2)^k x^{-k}$) hoặc nhầm lẫn giữa "hệ số" và "số hạng".',
    workedExample:
      'Tìm hệ số của $x^3$ trong $(2x - \\frac{1}{x^2})^9$: $T_{k+1} = C_9^k 2^{9-k}(-1)^k x^{9-3k}$. Cho $9-3k=3 \\Rightarrow k=2$. Hệ số là $C_9^2 \\cdot 2^7 \\cdot (-1)^2 = 36\\cdot 128 = 4608$.',
  },
  {
    id: 'bai-10-xac-suat-co-dien',
    lessonNumber: 10,
    title: 'Bài 10: Xác suất của biến cố',
    chapter: 'Đại số & Tổ hợp',
    keywords: [
      'xac suat', 'khong gian mau', 'bien co doi', 'xung khac', 'so do cay', 'gieo xuc xac', 'rut bai', 'boc bi'
    ],
    coreFormulas: [
      '$P(A) = \\frac{n(A)}{n(\\Omega)}$, với $0 \\le P(A) \\le 1$.',
      'Biến cố đối: $P(\\overline{A}) = 1 - P(A)$.',
      'Công thức cộng: $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$. Nếu $A, B$ xung khắc ($A\\cap B=\\emptyset$): $P(A\\cup B)=P(A)+P(B)$.',
    ],
    keyMethods:
      'Bước 1: Tính $n(\\Omega)$ thật chuẩn (có thứ tự hay không thứ tự phải đồng bộ giữa $n(\\Omega)$ và $n(A)$!). Bước 2: Gặp từ khóa "ít nhất 1...", "khác nhau...", ưu tiên xét biến cố đối $\\overline{A}$.',
    commonTraps:
      'Mẫu số $n(\\Omega)$ chọn không thứ tự ($C_n^k$) nhưng tử số $n(A)$ lại đếm theo kiểu có thứ tự ($A_n^k$) hoặc ngược lại.',
    workedExample:
      'Hộp có 5 đỏ, 4 xanh. Lấy ngẫu nhiên 3 bi. XS có ít nhất 1 đỏ: $P(A) = 1 - \\frac{C_4^3}{C_9^3} = 1 - \\frac{4}{84} = \\frac{20}{21}$.',
  },
  {
    id: 'bai-11-xac-suat-co-dieu-kien',
    lessonNumber: 11,
    title: 'Bài 11: Xác suất có điều kiện và biến cố độc lập',
    chapter: 'Đại số & Tổ hợp',
    keywords: [
      'xac suat co dieu kien', 'P(A|B)', 'quy tac nhan', 'doc lap', 'xac suat dong thoi'
    ],
    coreFormulas: [
      'Xác suất của $A$ với điều kiện $B$ đã xảy ra ($P(B)>0$): $P(A|B) = \\frac{P(A\\cap B)}{P(B)} = \\frac{n(A\\cap B)}{n(B)}$.',
      'Quy tắc nhân xác suất: $P(A\\cap B) = P(B)\\cdot P(A|B) = P(A)\\cdot P(B|A)$.',
      'Hai biến cố $A, B$ độc lập $\\iff P(A\\cap B) = P(A)\\cdot P(B) \\iff P(A|B) = P(A)$.',
    ],
    keyMethods:
      'Xác định đúng đâu là biến cố điều kiện (đã biết/đã xảy ra $\\to$ nằm sau dấu $|$, ở mẫu số). Có thể giải bằng tỉ số không gian mẫu thu gọn $\\frac{n(A\\cap B)}{n(B)}$ hoặc sơ đồ hình cây nhiều nhánh.',
    commonTraps:
      'Đảo ngược $P(A|B)$ và $P(B|A)$! Phải đọc kỹ giả thiết "biết rằng $B$ xảy ra, tính xác suất của $A$".',
    workedExample:
      'Gieo 2 con xúc xắc cân đối. Biết tổng số chấm là 8 ($B$), tính XS có ít nhất một mặt 6 ($A$): $B=\\{(2,6),(3,5),(4,4),(5,3),(6,2)\\} \\Rightarrow n(B)=5$, $A\\cap B=\\{(2,6),(6,2)\\} \\Rightarrow P(A|B)=\\frac{2}{5}$.',
  },
  {
    id: 'bai-12-bayes-toan-phan',
    lessonNumber: 12,
    title: 'Bài 12: Công thức xác suất toàn phần và công thức Bayes',
    chapter: 'Đại số & Tổ hợp',
    keywords: [
      'xac suat toan phan', 'bayes', 'cong thuc bayes', 'nhom bien co day du', 'kiem tra y te', 'duong tinh', 'phe pham'
    ],
    coreFormulas: [
      'Xác suất toàn phần (hệ đầy đủ $B, \\overline{B}$): $P(A) = P(B)\\cdot P(A|B) + P(\\overline{B})\\cdot P(A|\\overline{B})$.',
      'Tổng quát phân hoạch $B_1,\\dots,B_n$: $P(A) = \\sum_{i=1}^n P(B_i)P(A|B_i)$.',
      'Công thức Bayes: $P(B|A) = \\frac{P(B)\\cdot P(A|B)}{P(A)} = \\frac{P(B)\\cdot P(A|B)}{P(B)\\cdot P(A|B) + P(\\overline{B})\\cdot P(A|\\overline{B})}$.',
    ],
    keyMethods:
      'Bước 1: Đặt $B$ (nguyên nhân/trạng thái ban đầu, vd chọn lô 1, mắc bệnh) và $A$ (kết quả quan sát, vd lấy được chính phẩm, xét nghiệm dương tính). Bước 2: Vẽ sơ đồ cây 2 tầng ghi rõ $P(B), P(\\overline{B})$ ở tầng 1 và $P(A|B), P(A|\\overline{B})$ ở tầng 2. Bước 3: Tính $P(A)$ toàn phần rồi thế vào công thức Bayes.',
    commonTraps:
      'Nhầm $P(\\text{Dương tính}|\\text{Bệnh})$ với $P(\\text{Bệnh}|\\text{Dương tính})$ trong bài toán xét nghiệm y khoa.',
    workedExample:
      'Tỉ lệ mắc bệnh là $1\\%$. Test đúng $99\\%$ người bệnh và dương tính giả $5\\%$ người lành. Chọn người test dương tính, XS thật sự mắc bệnh: $P(B|D^+) = \\frac{0.01\\cdot 0.99}{0.01\\cdot 0.99 + 0.99\\cdot 0.05} = \\frac{1}{6} \\approx 16.67\\%$.',
  },
  {
    id: 'bai-13-cap-so-cong',
    lessonNumber: 13,
    title: 'Bài 13: Cấp số cộng',
    chapter: 'Đại số & Tổ hợp',
    keywords: [
      'cap so cong', 'cong sai', 'so hang tong quat', 'tong n so hang dau', 'ba so lap thanh csc'
    ],
    coreFormulas: [
      'Định nghĩa: $u_{n+1} = u_n + d$ ($d$ là công sai).',
      'Số hạng tổng quát: $u_n = u_1 + (n-1)d$ ($n\\ge 1$), tổng quát $u_n = u_k + (n-k)d$.',
      'Tính chất: $u_k = \\frac{u_{k-1}+u_{k+1}}{2} \\iff u_{k-1}+u_{k+1}=2u_k$.',
      'Tổng $n$ số hạng đầu: $S_n = \\frac{n(u_1+u_n)}{2} = nu_1 + \\frac{n(n-1)}{2}d$.',
    ],
    keyMethods:
      'Biểu diễn mọi giả thiết về hệ 2 ẩn $(u_1, d)$, giải hệ phương trình tìm $u_1, d$. Nếu 3 số lập thành CSC thường gọi là $x-d, x, x+d$ để triệt tiêu $d$ khi cộng.',
    commonTraps:
      'Nhầm $(n-1)d$ thành $nd$ trong số hạng tổng quát $u_n$, hoặc quên kiểm tra chỉ số đầu tiên của dãy.',
    workedExample:
      'Cho CSC có $u_2+u_5=18$ và $u_4=10 \\Rightarrow (u_1+d)+(u_1+4d)=18$ và $u_1+3d=10$. Suy ra $2u_1+5d=18, 2u_1+6d=20 \\Rightarrow d=2, u_1=4$.',
  },
  {
    id: 'bai-14-cap-so-nhan',
    lessonNumber: 14,
    title: 'Bài 14: Cấp số nhân và bài toán lãi suất thực tế',
    chapter: 'Đại số & Tổ hợp',
    keywords: [
      'cap so nhan', 'cong boi', 'lai kep', 'gui dinh ky', 'tra gop', 'tang truong dan so'
    ],
    coreFormulas: [
      'Định nghĩa: $u_{n+1} = u_n \\cdot q$ ($q$ là công bội).',
      'Số hạng tổng quát: $u_n = u_1 \\cdot q^{n-1}$. Tính chất: $u_k^2 = u_{k-1} \\cdot u_{k+1}$.',
      'Tổng $n$ số hạng đầu ($q\\neq 1$): $S_n = u_1\\frac{1-q^n}{1-q} = u_1\\frac{q^n-1}{q-1}$ (nếu $q=1$ thì $S_n = nu_1$).',
      'Lãi kép 1 lần: $T_n = T_0(1+r)^n$. Gửi tiết kiệm đều $A$/kỳ đầu kỳ: $T_n = \\frac{A(1+r)}{r}[(1+r)^n - 1]$.',
    ],
    keyMethods:
      'Đưa các số hạng về $(u_1, q)$, thường chia hai phương trình để khử $u_1$. Với bài toán tài chính/dân số, xác định đúng kỳ hạn lãi $r\\%$ tương ứng với số kỳ $n$ (tháng/năm/quý).',
    commonTraps:
      'Quên trường hợp $q=1$ khi áp dụng công thức $S_n$; nhầm lãi suất năm khi kỳ gửi tính theo tháng (phải chia 12).',
    workedExample:
      'Gửi $100$ triệu lãi suất $6\\%$/năm theo thể thức lãi kép sau $5$ năm thu được $100(1+0.06)^5 \\approx 133.823$ triệu đồng.',
  },
  {
    id: 'bai-15-gioi-han-day-so',
    lessonNumber: 15,
    title: 'Bài 15: Giới hạn của dãy số',
    chapter: 'Giải tích',
    keywords: [
      'gioi han day so', 'lim', 'cap so nhan lui vo han', 'khu dang vo dinh', 'nhan lien hop'
    ],
    coreFormulas: [
      '$\\lim \\frac{1}{n^k} = 0$ ($k>0$); $\\lim q^n = 0$ nếu $|q| < 1$.',
      'Tổng cấp số nhân lùi vô hạn ($|q|<1$): $S = \\frac{u_1}{1-q}$.',
      'Giới hạn phân thức $\\frac{P(n)}{Q(n)}$: chia tử và mẫu cho $n^k$ bậc cao nhất (nếu bậc tử = bậc mẫu thì bằng tỉ số hai hệ số bậc cao nhất).',
    ],
    keyMethods:
      'Dạng $\\frac{\\infty}{\\infty}$: rút lũy thừa bậc cao nhất ($n^k$ hoặc $a^n$ với $|a|$ lớn nhất). Dạng $\\infty - \\infty$ chứa căn: nhân lượng liên hợp rồi mới rút $n$.',
    commonTraps:
      'Quên xét điều kiện $|q|<1$ cho tổng CSN lùi vô hạn; nhầm dấu khi đưa $\\sqrt{n^2}$ ra ngoài khi $n\\to +\\infty$ (ở dãy số $n\\to +\\infty$ luôn dương).',
    workedExample:
      '$\\lim (\\sqrt{n^2+4n} - n) = \\lim \\frac{4n}{\\sqrt{n^2+4n}+n} = \\lim \\frac{4}{\\sqrt{1+4/n}+1} = 2$.',
  },
  {
    id: 'bai-16-gioi-han-ham-so',
    lessonNumber: 16,
    title: 'Bài 16: Giới hạn của hàm số và hàm số liên tục',
    chapter: 'Giải tích',
    keywords: [
      'gioi han ham so', 'gioi han mot ben', 'khu 0/0', 'ham so lien tuc', 'lien hop', 'hoocne'
    ],
    coreFormulas: [
      'Hàm số liên tục tại $x_0 \\iff \\lim_{x\\to x_0^+} f(x) = \\lim_{x\\to x_0^-} f(x) = f(x_0)$.',
      'Khi $x\\to -\\infty$: $\\sqrt{x^2} = |x| = -x$ (dấu trừ cực kỳ quan trọng!).',
      'Giới hạn đặc biệt: $\\lim_{x\\to 0}\\frac{\\sin x}{x} = 1$; $\\lim_{x\\to 0}\\frac{e^x-1}{x}=1$; $\\lim_{x\\to 0}\\frac{\\ln(1+x)}{x}=1$.',
    ],
    keyMethods:
      'Dạng $0/0$ đa thức $\\to$ phân tích nhân tử $(x-x_0)$ (lược đồ Hoocne) rồi triệt tiêu. Dạng $0/0$ chứa căn $\\to$ nhân liên hợp hoặc thêm bớt hằng số (nhớ giữ nguyên $x-x_0$ để rút gọn). Liên tục $\\to$ ép $\\lim^+ = \\lim^- = f(x_0)$.',
    commonTraps:
      'Sai dấu khi rút $x$ ra khỏi $\\sqrt{x^2}$ lúc $x\\to -\\infty$ (quên thành $-x$).',
    workedExample:
      '$\\lim_{x\\to 1}\\frac{\\sqrt{x+3}-2}{x-1} = \\lim_{x\\to 1}\\frac{x-1}{(x-1)(\\sqrt{x+3}+2)} = \\frac{1}{4}$.',
  },
  {
    id: 'bai-17-phep-tinh-luy-thua',
    lessonNumber: 17,
    title: 'Bài 17: Phép tính lũy thừa với số mũ thực',
    chapter: 'Giải tích',
    keywords: [
      'luy thua', 'can bac n', 'so mu huu ti', 'so mu thuc', 'rut gon bieu thuc luy thua', 'dieu kien co nghia'
    ],
    coreFormulas: [
      'Điều kiện xác định $a^\\alpha$: $\\alpha\\in\\mathbb{Z}^+$ thì $a\\in\\mathbb{R}$; $\\alpha\\le 0, \\alpha\\in\\mathbb{Z}$ thì $a\\neq 0$; $\\alpha\\notin\\mathbb{Z}$ thì BẮT BUỘC $a > 0$.',
      '$a^m \\cdot a^n = a^{m+n}$; $\\frac{a^m}{a^n} = a^{m-n}$; $(a^m)^n = a^{mn}$; $\\sqrt[n]{a^m} = a^{m/n}$ ($a>0$).',
      'Với $n$ chẵn: $\\sqrt[n]{a^n} = |a|$; với $n$ lẻ: $\\sqrt[n]{a^n} = a$.',
      'So sánh: nếu $a>1$ thì $a^m > a^n \\iff m>n$; nếu $0<a<1$ thì $a^m > a^n \\iff m<n$.',
    ],
    keyMethods:
      'Đưa các căn thức về số mũ hữu tỉ $a^{m/n}$ (khi cơ số dương) rồi áp dụng quy tắc nhân cộng mũ, chia trừ mũ.',
    commonTraps:
      'Quên điều kiện $a>0$ khi tìm TXĐ hàm lũy thừa $y = (x^2-1)^{\\frac{1}{2}}$ hay $(x-2)^{-\\pi}$.',
    workedExample:
      'Rút gọn $P = a^{\\frac{1}{3}}\\sqrt{a} = a^{\\frac{1}{3}} \\cdot a^{\\frac{1}{2}} = a^{\\frac{5}{6}}$ ($a>0$).',
  },
  {
    id: 'bai-18-phep-tinh-logarit',
    lessonNumber: 18,
    title: 'Bài 18: Phép tính logarit',
    chapter: 'Giải tích',
    keywords: [
      'logarit', 'ln', 'log', 'doi co so', 'richter', 'decibel', 'ph', 'bien doi logarit'
    ],
    coreFormulas: [
      'Điều kiện tồn tại $\\log_a b$: $0 < a \\neq 1$ và $b > 0$.',
      '$\\log_a(bc) = \\log_a b + \\log_a c$; $\\log_a(\\frac{b}{c}) = \\log_a b - \\log_a c$ ($b,c>0$).',
      '$\\log_a b^\\alpha = \\alpha\\log_a b$; $\\log_{a^\\beta} b = \\frac{1}{\\beta}\\log_a b$; $a^{\\log_a b} = b$.',
      'Đổi cơ số: $\\log_a c = \\frac{\\log_b c}{\\log_b a}$; $\\log_a b \\cdot \\log_b c = \\log_a c$; $\\log_a b = \\frac{1}{\\log_b a}$.',
    ],
    keyMethods:
      'Khi đưa số mũ chẵn ra ngoài $\\log_a(x^2) = 2\\log_a|x|$ nếu chưa biết $x>0$! Khi biểu diễn $\\log$ này theo $a=\\log_2 3, b=\\dots$, hãy đổi tất cả về cùng 1 cơ số chung rồi phân tích thừa số nguyên tố.',
    commonTraps:
      'Quên dấu giá trị tuyệt đối trong $\\log_a(x^2) = 2\\log_a|x|$; quên đổi dấu/điều kiện $0<a\\neq 1$.',
    workedExample:
      'Biết $\\log_2 3 = a$, tính $\\log_{12} 18 = \\frac{\\log_2(2\\cdot 3^2)}{\\log_2(2^2\\cdot 3)} = \\frac{1+2a}{2+a}$.',
  },
  {
    id: 'bai-19-ham-so-mu-logarit',
    lessonNumber: 19,
    title: 'Bài 19: Hàm số mũ và hàm số logarit',
    chapter: 'Giải tích',
    keywords: [
      'ham so mu', 'ham so logarit', 'tap xac dinh', 'do thi ham mu', 'do thi logarit', 'dong bien nghich bien'
    ],
    coreFormulas: [
      'Hàm số mũ $y = a^x$ ($0<a\\neq 1$): TXĐ $D=\\mathbb{R}$, tập giá trị $(0;+\\infty)$, đi qua $(0;1)$, tiệm cận ngang $y=0$; đồng biến khi $a>1$, nghịch biến khi $0<a<1$.',
      'Hàm số logarit $y = \\log_a x$ ($0<a\\neq 1$): TXĐ $D=(0;+\\infty)$, tập giá trị $\\mathbb{R}$, đi qua $(1;0)$, tiệm cận đứng $x=0$; đồng biến khi $a>1$, nghịch biến khi $0<a<1$.',
    ],
    keyMethods:
      'Đọc đồ thị để so sánh các cơ số $a, b, c$: Với $y=a^x$ kẻ đường thẳng đứng $x=1$ giao tại tung độ $a$. Với $y=\\log_a x$ kẻ đường thẳng ngang $y=1$ giao tại hoành độ $a$.',
    commonTraps:
      'Nhầm lẫn điều kiện TXĐ của $y=\\log_a u(x)$ (chỉ cần $u(x)>0$) và nhầm hướng đồng biến/nghịch biến giữa $a>1$ và $0<a<1$.',
    workedExample:
      'Tìm TXĐ của $y = \\ln(-x^2+5x-6)$: giải $-x^2+5x-6>0 \\iff 2<x<3 \\Rightarrow D=(2;3)$.',
  },
  {
    id: 'bai-20-phuong-trinh-bpt-mu-logarit',
    lessonNumber: 20,
    title: 'Bài 20: Phương trình và bất phương trình mũ – logarit',
    chapter: 'Giải tích',
    keywords: [
      'phuong trinh mu', 'bat phuong trinh mu', 'phuong trinh logarit', 'bat phuong trinh logarit', 'dat an phu', 'mu hoa', 'logarit hoa'
    ],
    coreFormulas: [
      '$a^{f(x)} > a^{g(x)}$: Nếu $a>1 \\iff f(x) > g(x)$; nếu $0<a<1 \\iff f(x) < g(x)$ (đổi chiều!).',
      '$\\log_a f(x) > b$: Nếu $a>1 \\iff f(x) > a^b$; nếu $0<a<1 \\iff 0 < f(x) < a^b$.',
      'Khi đặt $t = a^x$ luôn có điều kiện $t > 0$.',
    ],
    keyMethods:
      'Bước 1 (BẮT BUỘC): Đặt điều kiện xác định cho tất cả biểu thức dưới dấu $\\log$ ($>0$). Bước 2: Đưa về cùng cơ số hoặc đặt ẩn phụ ($t=a^x>0$ hoặc $t=\\log_a x \\in \\mathbb{R}$), hoặc xét tính đơn điệu / hàm đặc trưng $f(u)=f(v)$. Bước 3: Chú ý đổi chiều BPT nếu cơ số $0<a<1$, rồi giao với ĐKXĐ.',
    commonTraps:
      'Quên ĐKXĐ $f(x)>0$ làm dư nghiệm khi giải $\\log_a f(x) < b$ hoặc quên đổi chiều khi cơ số như $0.5, \\frac{1}{3}, e^{-1}$ thuộc $(0;1)$.',
    workedExample:
      'Giải $\\log_{0.5}(x-1) \\ge -2$: ĐK $x>1$. Vì $0<0.5<1$ nên $x-1 \\le (0.5)^{-2} = 4 \\iff x\\le 5$. Kết hợp ĐK $\\Rightarrow 1 < x \\le 5$.',
  },
  {
    id: 'bai-21-dao-ham',
    lessonNumber: 21,
    title: 'Bài 21: Khái niệm đạo hàm, tiếp tuyến và ý nghĩa vật lý',
    chapter: 'Giải tích',
    keywords: [
      'dao ham', 'phuong trinh tiep tuyen', 'he so goc tiep tuyen', 'van toc tuc thoi', 'so e', 'y nghia hinh hoc'
    ],
    coreFormulas: [
      '$f\'(x_0) = \\lim_{x\\to x_0}\\frac{f(x)-f(x_0)}{x-x_0} = \\lim_{\\Delta x\\to 0}\\frac{f(x_0+\\Delta x)-f(x_0)}{\\Delta x}$.',
      'Phương trình tiếp tuyến tại tiếp điểm $M(x_0; y_0)$: $y = f\'(x_0)(x - x_0) + f(x_0)$.',
      'Vận tốc tức thời: $v(t) = s\'(t)$; Gia tốc tức thời: $a(t) = v\'(t) = s\'\'(t)$.',
    ],
    keyMethods:
      'Viết PTTT cần tìm 3 thông số $(x_0, y_0, k=f\'(x_0))$: nếu cho $x_0$ thì thay tìm $y_0, k$; nếu cho hệ số góc $k$ (song song/vuông góc với đường thẳng $d$) thì giải $f\'(x_0)=k$; nếu đi qua điểm $A(x_A;y_A)$ thì lập PT ẩn $x_0$: $y_A = f\'(x_0)(x_A-x_0)+f(x_0)$.',
    commonTraps:
      'Nhầm giữa "tiếp tuyến TẠI điểm" và "tiếp tuyến ĐI QUA điểm".',
    workedExample:
      'Viết PTTT của $y=x^3-3x+1$ tại điểm có hoành độ $x_0=2$: $y_0=3$, $y\'=3x^2-3 \\Rightarrow y\'(2)=9$. PTTT: $y = 9(x-2)+3 = 9x-15$.',
  },
  {
    id: 'bai-22-quy-tac-tinh-dao-ham',
    lessonNumber: 22,
    title: 'Bài 22: Các quy tắc tính đạo hàm & đạo hàm hàm hợp',
    chapter: 'Giải tích',
    keywords: [
      'quy tac dao ham', 'dao ham ham hop', 'dao ham cap 2', 'cong thuc dao ham', 'dao ham thuong', 'dao ham tich'
    ],
    coreFormulas: [
      '$(u\\cdot v)\' = u\'v + uv\'$; $\\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2}$; $\\left(\\frac{ax+b}{cx+d}\\right)\' = \\frac{ad-bc}{(cx+d)^2}$.',
      'Hàm hợp: $[f(u(x))]\' = f\'(u) \\cdot u\'(x)$.',
      'Bảng đạo hàm: $(u^n)\'=nu^{n-1}u\'$; $(\\sqrt{u})\'=\\frac{u\'}{2\\sqrt{u}}$; $(e^u)\'=e^u u\'$; $(a^u)\'=a^u\\ln a\\cdot u\'$; $(\\ln u)\'=\\frac{u\'}{u}$; $(\\log_a u)\'=\\frac{u\'}{u\\ln a}$.',
      'Lượng giác: $(\\sin u)\'=u\'\\cos u$; $(\\cos u)\'=-u\'\\sin u$; $(\\tan u)\'=\\frac{u\'}{\\cos^2 u}$; $(\\cot u)\'=-\\frac{u\'}{\\sin^2 u}$.',
    ],
    keyMethods:
      'Luôn nhân thêm nhân tử $u\'(x)$ ở cuối mỗi hàm hợp! Rút gọn phân thức/căn thức trước khi lấy đạo hàm cấp 2.',
    commonTraps:
      'Quên nhân $u\'(x)$ trong đạo hàm hàm hợp (vd đạo hàm $\\sin(2x+1)$ phải là $2\\cos(2x+1)$) hoặc sai dấu trừ ở $(\\cos u)\'$ và $(\\cot u)\'$.',
    workedExample:
      'Tính đạo hàm $y = \\ln(x^2+1) \\Rightarrow y\' = \\frac{(x^2+1)\'}{x^2+1} = \\frac{2x}{x^2+1}$.',
  },
  {
    id: 'bai-23-don-dieu-cuc-tri',
    lessonNumber: 23,
    title: 'Bài 23: Tính đơn điệu và Cực trị của hàm số',
    chapter: 'Giải tích',
    keywords: [
      'don dieu', 'dong bien', 'nghich bien', 'cuc tri', 'cuc dai', 'cuc tieu', 'ham hop f(u)', 'tham so m', 'bang bien thien'
    ],
    coreFormulas: [
      '$f\'(x) > 0$ trên $K \\Rightarrow f(x)$ đồng biến trên $K$; $f\'(x) < 0$ trên $K \\Rightarrow f(x)$ nghịch biến trên $K$ (với đa thức/phân thức, bằng $0$ tại hữu hạn điểm vẫn kết luận đơn điệu trên đoạn/khoảng).',
      'Hàm phân thức $y=\\frac{ax+b}{cx+d}$ đơn điệu trên từng khoảng xác định: đồng biến $\\iff ad-bc > 0$, nghịch biến $\\iff ad-bc < 0$ (KHÔNG có dấu $=$!).',
      'Hàm bậc ba $y=ax^3+bx^2+cx+d$ đơn điệu trên $\\mathbb{R} \\iff a\\neq 0, \\Delta_{y\'} \\le 0$ (hoặc $a=b=0, c\\neq 0$); có 2 cực trị $\\iff \\Delta_{y\'} > 0 \\iff b^2-3ac > 0$.',
      'Điểm cực trị $x_0$: $f\'(x)$ đổi dấu khi qua $x_0$ ($+$ sang $-$ là cực đại; $-$ sang $+$ là cực tiểu).',
    ],
    keyMethods:
      'Lập bảng xét dấu $f\'(x)$ và chú ý nghiệm bội chẵn KHÔNG đổi dấu (không phải cực trị!). Với hàm hợp $g(x)=f(u(x))$, tính $g\'(x)=u\'(x)f\'(u(x))$, cho $=0$, giải $u\'(x)=0$ và $u(x)=c_i$ (nghiệm bội lẻ của $f\'$). Bài toán $m$ đơn điệu trên khoảng $K$: cô lập $m$ ($m \\ge \\max_K h(x)$ hoặc $m \\le \\min_K h(x)$).',
    commonTraps:
      'Kết luận hàm phân thức $y=\\frac{x-1}{x+1}$ đồng biến trên $\\mathbb{R}\\setminus\\{-1\\}$ (SAI! Phải là trên từng khoảng $(-\\infty;-1)$ và $(-1;+\\infty)$); tính nghiệm bội kép của $f\'(x)$ thành cực trị.',
    workedExample:
      'Tìm $m$ để $y=\\frac{mx+4}{x+m}$ nghịch biến trên $(1;+\\infty)$: cần $m^2-4 < 0 \\iff -2 < m < 2$ VÀ điểm gián đoạn $x=-m \\notin (1;+\\infty) \\iff -m \\le 1 \\iff m \\ge -1$. Vậy $-1 \\le m < 2$.',
  },
  {
    id: 'bai-24-gtln-gtnn',
    lessonNumber: 24,
    title: 'Bài 24: Giá trị lớn nhất và Giá trị nhỏ nhất (Min – Max)',
    chapter: 'Giải tích',
    keywords: [
      'gtln', 'gtnn', 'max', 'min', 'gia tri lon nhat', 'gia tri nho nhat', 'toi uu hoa', 'thuc te'
    ],
    coreFormulas: [
      'Trên đoạn $[a;b]$ (liên tục): tính $f(a), f(b)$ và các $f(x_i)$ với $x_i \\in (a;b)$ mà $f\'(x_i)=0$ hoặc không tồn tại $f\'$. $\\max_{[a;b]} f = \\max\\{f(a), f(b), f(x_i)\\}$.',
      'Bất đẳng thức Cauchy (AM-GM): $a+b \\ge 2\\sqrt{ab}$ ($a,b\\ge 0$), dấu $=$ tại $a=b$.',
    ],
    keyMethods:
      'Nếu xét trên khoảng mở $(a;b)$ hoặc $[a;+\\infty)$: BẮT BUỘC lập bảng biến thiên và xét cả giới hạn $\\lim$ ở các đầu mút. Bài toán tối ưu thực tế: đặt ẩn $x$ kèm điều kiện thực tế (thường $0<x<\\dots$), biểu diễn đại lượng cần tối ưu thành $f(x)$ rồi dùng đạo hàm tìm cực trị.',
    commonTraps:
      'Tìm được điểm tới hạn $x_0$ nhưng quên kiểm tra xem $x_0$ có nằm trong đoạn $[a;b]$ hay không; dùng Max/Min trên khoảng mở mà bỏ qua kiểm tra BBT.',
    workedExample:
      'Tìm GTNN của $y = x + \\frac{4}{x}$ trên $[1;3]$: $y\'=1-\\frac{4}{x^2}=0 \\Rightarrow x=2 \\in [1;3]$. Tính $y(1)=5, y(2)=4, y(3)=\\frac{13}{3} \\Rightarrow \\min = 4$ tại $x=2$.',
  },
  {
    id: 'bai-25-duong-tiem-can',
    lessonNumber: 25,
    title: 'Bài 25: Đường tiệm cận của đồ thị hàm số',
    chapter: 'Giải tích',
    keywords: [
      'tiem can', 'tiem can dung', 'tiem can ngang', 'tiem can xien', 'do thi phan thuc'
    ],
    coreFormulas: [
      'Tiệm cận ngang (TCN) $y=y_0$: $\\lim_{x\\to +\\infty} y = y_0$ hoặc $\\lim_{x\\to -\\infty} y = y_0$.',
      'Tiệm cận đứng (TCĐ) $x=x_0$: ít nhất một trong 4 giới hạn một bên $\\lim_{x\\to x_0^\\pm} y = \\pm\\infty$.',
      'Tiệm cận xiên (TCX) $y=ax+b$ ($a\\neq 0$): $a = \\lim_{x\\to \\pm\\infty} \\frac{f(x)}{x}$, $b = \\lim_{x\\to \\pm\\infty} [f(x) - ax]$.',
      'Hàm phân thức $y=\\frac{ax+b}{cx+d}$ ($c\\neq 0, ad-bc\\neq 0$): TCĐ $x=-\\frac{d}{c}$, TCN $y=\\frac{a}{c}$.',
    ],
    keyMethods:
      'Với hàm bậc hai trên bậc nhất $y=\\frac{ax^2+bx+c}{px+q}$, chia đa thức được thương $Ax+B$ chính là TCX $y=Ax+B$ (nếu tử không chia hết mẫu). Với hàm chứa căn thức, chú ý xét riêng $x\\to +\\infty$ và $x\\to -\\infty$ vì có thể cho 2 TCN/TCX khác nhau! Kiểm tra nghiệm mẫu có bị nghiệm tử triệt tiêu hoàn toàn không trước khi kết luận TCĐ.',
    commonTraps:
      'Cứ thấy nghiệm mẫu là kết luận ngay TCĐ mà không rút gọn nhân tử chung với tử số (hoặc nghiệm mẫu nằm ngoài TXĐ của căn thức trên tử)!',
    workedExample:
      'Hàm $y = \\frac{x^2-3x+2}{x-1} = x-2$ ($x\\neq 1$) KHÔNG có TCĐ $x=1$ vì $x=1$ làm cả tử và mẫu bằng 0 và $\\lim_{x\\to 1} y = -1$ hữu hạn.',
  },
  {
    id: 'bai-26-nguyen-ham-tich-phan',
    lessonNumber: 26,
    title: 'Bài 26: Nguyên hàm và Tích phân',
    chapter: 'Giải tích',
    keywords: [
      'nguyen ham', 'tich phan', 'ho nguyen ham', 'newton leibniz', 'doi bien so', 'tich phan tung phan', 'bang nguyen ham'
    ],
    coreFormulas: [
      '$\\int x^\\alpha dx = \\frac{x^{\\alpha+1}}{\\alpha+1}+C$ ($\\alpha\\neq -1$); $\\int \\frac{1}{x}dx = \\ln|x|+C$; $\\int e^x dx = e^x+C$; $\\int a^x dx = \\frac{a^x}{\\ln a}+C$.',
      '$\\int \\sin x\\,dx = -\\cos x+C$; $\\int \\cos x\\,dx = \\sin x+C$; $\\int \\frac{dx}{\\cos^2 x}=\\tan x+C$; $\\int \\frac{dx}{\\sin^2 x}=-\\cot x+C$.',
      'Mở rộng bậc nhất $ax+b$: chia thêm hệ số $\\frac{1}{a}$, vd $\\int e^{ax+b}dx = \\frac{1}{a}e^{ax+b}+C$.',
      'Công thức Newton–Leibniz: $\\int_a^b f(x)dx = F(b) - F(a)$ với $F\'(x)=f(x)$.',
    ],
    keyMethods:
      'Gặp phân thức bậc tử $\\ge$ bậc mẫu $\\to$ chia đa thức trước. Đổi biến $u=u(x)$ nhớ đổi cận! Tích phân từng phần $\\int u\\,dv = uv|_a^b - \\int v\\,du$ theo thứ tự ưu tiên chọn $u$: **Nhất lô ($\ln$) – Nhì đa (đa thức) – Tam lượng – Tứ mũ**.',
    commonTraps:
      'Quên chia $\\frac{1}{a}$ khi lấy nguyên hàm của $f(ax+b)$; quên dấu trị tuyệt đối trong $\\ln|x|$; quên đổi cận khi đổi biến số.',
    workedExample:
      'Tính $I = \\int_0^1 x e^x dx$: Đặt $u=x, dv=e^x dx \\Rightarrow du=dx, v=e^x \\Rightarrow I = x e^x|_0^1 - \\int_0^1 e^x dx = e - (e-1) = 1$.',
  },
  {
    id: 'bai-27-ung-dung-hinh-hoc-tich-phan',
    lessonNumber: 27,
    title: 'Bài 27: Ứng dụng hình học của tích phân',
    chapter: 'Giải tích',
    keywords: [
      'dien tich hinh phang', 'the tich khoi tron xoay', 'quay quanh ox', 'mat cat', 'ung dung tich phan'
    ],
    coreFormulas: [
      'Diện tích hình phẳng giới hạn bởi $y=f(x), y=g(x), x=a, x=b$: $S = \\int_a^b |f(x) - g(x)|dx$.',
      'Thể tích vật thể có diện tích thiết diện vuông góc $Ox$ là $S(x)$: $V = \\int_a^b S(x)dx$ (KHÔNG có $\\pi$!).',
      'Thể tích khối tròn xoay khi quay $y=f(x), Ox, x=a, x=b$ quanh $Ox$: $V = \\pi \\int_a^b [f(x)]^2 dx$.',
      'Quay miền giữa 2 đồ thị cùng phía $Ox$: $V = \\pi \\int_a^b |f^2(x) - g^2(x)| dx$ (KHÔNG phải $[f(x)-g(x)]^2$!).',
    ],
    keyMethods:
      'Nếu chưa cho đủ hai cận $a, b$, giải phương trình hoành độ giao điểm $f(x)=g(x)$ để tìm cận nhỏ nhất và lớn nhất. Khi phá dấu trị tuyệt đối trong $\\int_a^b |f-g|dx$, tách tích phân tại các nghiệm trong $(a;b)$ hoặc rút $|\\dots|$ ra ngoài từng đoạn cùng dấu.',
    commonTraps:
      'Nhầm $V = \\pi \\int (f(x)-g(x))^2 dx$ thay vì $\\pi \\int |f^2(x)-g^2(x)| dx$; quên hệ số $\\pi$ ở khối tròn xoay hoặc thừa $\\pi$ ở bài mặt cắt $S(x)$.',
    workedExample:
      'Diện tích giữa $y=x^2$ và $y=x$: nghiệm $x=0, x=1 \\Rightarrow S = \\int_0^1 |x - x^2|dx = \\left(\\frac{x^2}{2}-\\frac{x^3}{3}\\right)\\Big|_0^1 = \\frac{1}{6}$.',
  },
  {
    id: 'bai-28-khoang-bien-thien-tu-phan-vi',
    lessonNumber: 28,
    title: 'Bài 28: Khoảng biến thiên và Khoảng tứ phân vị mẫu số liệu ghép nhóm',
    chapter: 'Thống kê',
    keywords: [
      'khoang bien thien', 'khoang tu phan vi', 'tu phan vi', 'Q1', 'Q2', 'Q3', 'trung vi', 'mau ghep nhom', 'ngoai le'
    ],
    coreFormulas: [
      'Khoảng biến thiên: $R = u_{k+1} - u_1$ (đầu mút phải nhóm cuối trừ đầu mút trái nhóm đầu có tần số khác 0).',
      'Tứ phân vị thứ $i$ ($i \\in \\{1, 2, 3\\}$): $Q_i = u_m + \\frac{\\frac{in}{4} - C}{n_m}(u_{m+1} - u_m)$, trong đó $[u_m; u_{m+1})$ là nhóm đầu tiên có tần số tích lũy $\\ge \\frac{in}{4}$, $C$ là tần số tích lũy trước nhóm $m$, $n_m$ là tần số nhóm $m$.',
      'Khoảng tứ phân vị: $\\Delta_Q = Q_3 - Q_1$.',
      'Giá trị ngoại lệ (outlier): $x > Q_3 + 1.5\\Delta_Q$ hoặc $x < Q_1 - 1.5\\Delta_Q$.',
    ],
    keyMethods:
      'Lập thêm dòng "Tần số tích lũy" ($cf$). Tính mốc $\\frac{n}{4}$ (cho $Q_1$), $\\frac{2n}{4}=\\frac{n}{2}$ (cho $Q_2$), $\\frac{3n}{4}$ (cho $Q_3$) để xác định đúng nhóm chứa trước khi lắp công thức nội suy.',
    commonTraps:
      'Thay nhầm tần số tích lũy của chính nhóm $m$ vào vị trí $C$ (phải là tần số tích lũy của nhóm ĐỨNG TRƯỚC nhóm $m$).',
    workedExample:
      'Với $n=40$, tính $Q_1$: mốc $40/4 = 10$. Nếu nhóm $[10;20)$ có $cf_{\\text{trước}}=6$ và $n_m=8$, thì $Q_1 = 10 + \\frac{10-6}{8}\\cdot 10 = 15$.',
  },
  {
    id: 'bai-29-phuong-sai-do-lech-chuan',
    lessonNumber: 29,
    title: 'Bài 29: Phương sai và Độ lệch chuẩn mẫu số liệu ghép nhóm',
    chapter: 'Thống kê',
    keywords: [
      'phuong sai', 'do lech chuan', 'so trung binh', 'gia tri dai dien', 'mau ghep nhom', 'do phan tan'
    ],
    coreFormulas: [
      'Giá trị đại diện mỗi nhóm $[u_i; u_{i+1})$: $c_i = \\frac{u_i + u_{i+1}}{2}$.',
      'Số trung bình: $\\overline{x} = \\frac{1}{n}\\sum_{i=1}^k n_i c_i$.',
      'Phương sai: $S^2 = \\frac{1}{n}\\sum_{i=1}^k n_i (c_i - \\overline{x})^2 = \\left(\\frac{1}{n}\\sum_{i=1}^k n_i c_i^2\\right) - \\overline{x}^2$.',
      'Độ lệch chuẩn: $S = \\sqrt{S^2}$. (Giá trị $S$ càng nhỏ $\\Rightarrow$ dữ liệu càng tập trung, đồng đều).',
    ],
    keyMethods:
      'Tính trước các giá trị đại diện $c_i$, tính $\\overline{x}$ bằng $\\frac{\\sum n_i c_i}{n}$, sau đó dùng công thức $\\frac{1}{n}\\sum n_i c_i^2 - \\overline{x}^2$ để tránh sai số làm tròn.',
    commonTraps:
      'Nhầm chia cho $n-1$ (SGK Toán THPT Việt Nam quy ước phương sai mẫu ghép nhóm chia cho $n$); quên khai căn bậc hai khi đề hỏi Độ lệch chuẩn.',
    workedExample:
      'Hai nhóm $[0;10)$ ($n_1=4, c_1=5$) và $[10;20)$ ($n_2=6, c_2=15$): $\\overline{x} = \\frac{4\\cdot 5+6\\cdot 15}{10}=11$, $S^2 = \\frac{4\\cdot 25+6\\cdot 225}{10}-11^2 = 145-121 = 24 \\Rightarrow S=2\\sqrt{6}$.',
  },
  {
    id: 'bai-30-tong-hieu-vecto',
    lessonNumber: 30,
    title: 'Bài 30: Tổng, hiệu hai vectơ và tích vectơ với một số',
    chapter: 'Hình học không gian & Vectơ',
    keywords: [
      'vecto', 'quy tac ba diem', 'hinh binh hanh', 'trung diem', 'trong tam', 'ba diem thang hang'
    ],
    coreFormulas: [
      'Quy tắc 3 điểm: $\\overrightarrow{AB} + \\overrightarrow{BC} = \\overrightarrow{AC}$; Quy tắc hiệu: $\\overrightarrow{OB} - \\overrightarrow{OA} = \\overrightarrow{AB}$.',
      'Hình bình hành $ABCD$: $\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$.',
      'Trung điểm $I$ của $AB$: $\\overrightarrow{IA}+\\overrightarrow{IB}=\\vec{0}$; $\\overrightarrow{MA}+\\overrightarrow{MB}=2\\overrightarrow{MI}$.',
      'Trọng tâm $G$ của $\\triangle ABC$: $\\overrightarrow{GA}+\\overrightarrow{GB}+\\overrightarrow{GC}=\\vec{0}$; $\\overrightarrow{MA}+\\overrightarrow{MB}+\\overrightarrow{MC}=3\\overrightarrow{MG}$.',
    ],
    keyMethods:
      'Dùng quy tắc chèn điểm $\\overrightarrow{MN} = \\overrightarrow{MA} + \\overrightarrow{AN}$ hoặc hiệu gốc cố định $\\overrightarrow{AB} = \\overrightarrow{OB} - \\overrightarrow{OA}$ để quy về hai vectơ gốc không cùng phương. Chứng minh $A,B,C$ thẳng hàng $\\iff \\overrightarrow{AB} = k\\overrightarrow{AC}$.',
    commonTraps:
      'Viết ngược quy tắc hiệu thành $\\overrightarrow{OA}-\\overrightarrow{OB} = \\overrightarrow{AB}$ (đúng phải là $\\overrightarrow{BA}$: "điểm sau trừ điểm trước").',
    workedExample:
      'Tính $|\\overrightarrow{AB}+\\overrightarrow{AD}|$ trong hình vuông cạnh $a$: bằng $|\\overrightarrow{AC}| = a\\sqrt{2}$.',
  },
  {
    id: 'bai-31-tich-vo-huong',
    lessonNumber: 31,
    title: 'Bài 31: Tích vô hướng của hai vectơ',
    chapter: 'Hình học không gian & Vectơ',
    keywords: [
      'tich vo huong', 'goc giua hai vecto', 'vuong goc', 'do dai vecto', 'hinh chieu'
    ],
    coreFormulas: [
      '$\\vec{a} \\cdot \\vec{b} = |\\vec{a}| \\cdot |\\vec{b}| \\cdot \\cos(\\vec{a}, \\vec{b})$.',
      '$\\vec{a} \\perp \\vec{b} \\iff \\vec{a}\\cdot\\vec{b} = 0$.',
      'Bình phương vô hướng: $\\vec{a}^2 = |\\vec{a}|^2$.',
      '$|\\vec{a}\\pm\\vec{b}|^2 = |\\vec{a}|^2 + |\\vec{b}|^2 \\pm 2\\vec{a}\\cdot\\vec{b}$.',
    ],
    keyMethods:
      'Để tính góc giữa hai vectơ trong hình học sơ cấp, đưa hai vectơ về cùng điểm đầu để nhìn rõ góc, hoặc bình phương đẳng thức vectơ để xuất hiện tích vô hướng.',
    commonTraps:
      'Xác định sai góc giữa $\\overrightarrow{AB}$ và $\\overrightarrow{BC}$ trong tam giác (không phải góc $\\widehat{B}$ mà là $180^\\circ - \\widehat{B}$ vì phải chung gốc!).',
    workedExample:
      'Trong tam giác đều $ABC$ cạnh $a$, $\\overrightarrow{AB}\\cdot\\overrightarrow{AC} = a\\cdot a\\cdot\\cos 60^\\circ = \\frac{a^2}{2}$, còn $\\overrightarrow{AB}\\cdot\\overrightarrow{BC} = a\\cdot a\\cdot\\cos 120^\\circ = -\\frac{a^2}{2}$.',
  },
  {
    id: 'bai-32-vecto-khong-gian',
    lessonNumber: 32,
    title: 'Bài 32: Vectơ và các phép toán trong không gian',
    chapter: 'Hình học không gian & Vectơ',
    keywords: [
      'vecto trong khong gian', 'quy tac hinh hop', 'ba vecto dong phang', 'tu dien', 'trong tam tu dien'
    ],
    coreFormulas: [
      'Quy tắc hình hộp $ABCD.A\'B\'C\'D\'$: $\\overrightarrow{AB}+\\overrightarrow{AD}+\\overrightarrow{AA\'} = \\overrightarrow{AC\'}$.',
      'Trọng tâm $G$ của tứ diện $ABCD$: $\\overrightarrow{GA}+\\overrightarrow{GB}+\\overrightarrow{GC}+\\overrightarrow{GD}=\\vec{0}$ và $4\\overrightarrow{MG}=\\overrightarrow{MA}+\\overrightarrow{MB}+\\overrightarrow{MC}+\\overrightarrow{MD}$.',
      'Ba vectơ $\\vec{a},\\vec{b},\\vec{c}$ đồng phẳng $\\iff$ tồn tại $m, n$ sao cho $\\vec{c} = m\\vec{a} + n\\vec{b}$ (với $\\vec{a},\\vec{b}$ không cùng phương).',
    ],
    keyMethods:
      'Chọn bộ 3 vectơ gốc không đồng phẳng xuất phát từ cùng 1 đỉnh (vd $\\overrightarrow{SA}, \\overrightarrow{SB}, \\overrightarrow{SC}$ hoặc $\\overrightarrow{AB}, \\overrightarrow{AD}, \\overrightarrow{AA\'}$), phân tích các vectơ cần tìm theo 3 vectơ gốc này.',
    commonTraps:
      'Nhầm lẫn điều kiện đồng phẳng trong hình học không gian với cùng phương trong mặt phẳng.',
    workedExample:
      'Trong hình lập phương cạnh $a$, $\\overrightarrow{AC\'}\\cdot\\overrightarrow{BD} = (\\overrightarrow{AB}+\\overrightarrow{AD}+\\overrightarrow{AA\'})(\\overrightarrow{AD}-\\overrightarrow{AB}) = a^2 - a^2 + 0 = 0 \\Rightarrow AC\' \\perp BD$.',
  },
  {
    id: 'bai-33-34-toa-do-oxyz',
    lessonNumber: 33,
    title: 'Bài 33–34: Hệ trục tọa độ Oxyz và Biểu thức tọa độ các phép toán vectơ',
    chapter: 'Hình học tọa độ Oxy/Oxyz',
    keywords: [
      'oxyz', 'toa do diem', 'toa do vecto', 'hinh chieu len truc', 'tich vo huong toa do', 'tich co huong',
      'chia doan theo ti so', 'trung diem', 'trong tam'
    ],
    coreFormulas: [
      '$\\overrightarrow{AB} = (x_B-x_A; y_B-y_A; z_B-z_A)$; Độ dài $|\\vec{a}| = \\sqrt{a_1^2+a_2^2+a_3^2}$.',
      'Tích vô hướng: $\\vec{a}\\cdot\\vec{b} = a_1b_1+a_2b_2+a_3b_3$; $\\cos(\\vec{a},\\vec{b}) = \\frac{a_1b_1+a_2b_2+a_3b_3}{|\\vec{a}||\\vec{b}|}$.',
      'Tích có hướng: $[\\vec{a},\\vec{b}] = (a_2b_3-a_3b_2;\\; a_3b_1-a_1b_3;\\; a_1b_2-a_2b_1)$. Diện tích $S_{\\triangle ABC} = \\frac{1}{2}|[\\overrightarrow{AB},\\overrightarrow{AC}]|$; Thể tích tứ diện $V_{ABCD} = \\frac{1}{6}|[\\overrightarrow{AB},\\overrightarrow{AC}]\\cdot\\overrightarrow{AD}|$.',
      'Hình chiếu của $M(x_0;y_0;z_0)$ lên $Ox, (Oxy)$: $(x_0;0;0)$ và $(x_0;y_0;0)$; đối xứng qua $(Oxy)$: $(x_0;y_0;-z_0)$.',
    ],
    keyMethods:
      'Với hình chóp/lăng trụ đặc biệt có các góc vuông, gắn trục $Oxyz$ để chuyển bài toán hình học cổ điển thành tính toán tọa độ đại số cực nhanh. Kiểm tra 3 điểm thẳng hàng bằng $[\\overrightarrow{AB},\\overrightarrow{AC}] = \\vec{0}$, đồng phẳng bằng $[\\vec{a},\\vec{b}]\\cdot\\vec{c}=0$.',
    commonTraps:
      'Sai dấu thành phần thứ hai của tích có hướng $[\\vec{a},\\vec{b}]$ (phải là $a_3b_1 - a_1b_3$ chứ không phải $a_1b_3 - a_3b_1$!); quên chia $6$ ở thể tích tứ diện ($1/6$, còn hình hộp là $1$).',
    workedExample:
      'Cho $A(1;0;0), B(0;2;0), C(0;0;3), D(0;0;0)$: $V = \\frac{1}{6}|\\vec{DA},\\vec{DB},\\vec{DC}| = \\frac{1}{6}\\cdot 1\\cdot 2\\cdot 3 = 1$.',
  },
  {
    id: 'bai-35-36-oxy-duong-thang',
    lessonNumber: 35,
    title: 'Bài 35–36: Tọa độ trong mặt phẳng Oxy và Phương trình đường thẳng',
    chapter: 'Hình học tọa độ Oxy/Oxyz',
    keywords: [
      'phuong trinh duong thang oxy', 'vtcp', 'vtpt', 'khoang cach diem den duong thang', 'goc hai duong thang', 'duong tron oxy'
    ],
    coreFormulas: [
      'Liên hệ VTCP $\\vec{u}=(a;b)$ và VTPT $\\vec{n}=(A;B)$ trong $Oxy$: $\\vec{u}\\perp\\vec{n}$, chọn $\\vec{n}=(-b;a)$ hoặc $(b;-a)$.',
      'PT tổng quát qua $M_0(x_0;y_0)$ có VTPT $\\vec{n}=(A;B)$: $A(x-x_0)+B(y-y_0)=0 \\iff Ax+By+C=0$.',
      'Khoảng cách từ $M(x_0;y_0)$ đến $\\Delta: Ax+By+C=0$: $d(M,\\Delta) = \\frac{|Ax_0+By_0+C|}{\\sqrt{A^2+B^2}}$.',
      'Góc giữa hai đường thẳng: $\\cos(\\Delta_1,\\Delta_2) = \\frac{|\\vec{n_1}\\cdot\\vec{n_2}|}{|\\vec{n_1}||\\vec{n_2}|}$ (luôn có trị tuyệt đối vì góc $\\in[0^\\circ;90^\\circ]$).',
    ],
    keyMethods:
      'Đọc kỹ đề yêu cầu VTCP hay VTPT để không đổi nhầm $(A;B)$ và $(-B;A)$. Khoảng cách giữa 2 đường thẳng song song bằng khoảng cách từ 1 điểm bất kỳ trên đường này tới đường kia.',
    commonTraps:
      'Quên trị tuyệt đối ở tử số trong công thức khoảng cách và công thức góc giữa hai đường thẳng.',
    workedExample:
      'Khoảng cách từ $M(1;-2)$ tới $\\Delta: 3x-4y+5=0$ là $d = \\frac{|3(1)-4(-2)+5|}{\\sqrt{3^2+(-4)^2}} = \\frac{16}{5}$.',
  },
  {
    id: 'bai-37-phuong-trinh-mat-phang',
    lessonNumber: 37,
    title: 'Bài 37: Phương trình mặt phẳng trong không gian Oxyz',
    chapter: 'Hình học tọa độ Oxy/Oxyz',
    keywords: [
      'phuong trinh mat phang', 'mat phang oxyz', 'vtpt', 'doan chan', 'mat phang trung truc', 'khoang cach den mat phang'
    ],
    coreFormulas: [
      'PT mặt phẳng qua $M_0(x_0;y_0;z_0)$ có VTPT $\\vec{n}=(A;B;C)\\neq\\vec{0}$: $A(x-x_0)+B(y-y_0)+C(z-z_0)=0 \\iff Ax+By+Cz+D=0$.',
      'PT theo đoạn chắn qua $A(a;0;0), B(0;b;0), C(0;0;c)$ ($abc\\neq 0$): $\\frac{x}{a}+\\frac{y}{b}+\\frac{z}{c}=1$.',
      'Nếu mặt phẳng chứa 2 vectơ không cùng phương $\\vec{u},\\vec{v}$, lấy VTPT $\\vec{n} = [\\vec{u},\\vec{v}]$.',
      'Khoảng cách $d(M_0,(P)) = \\frac{|Ax_0+By_0+Cz_0+D|}{\\sqrt{A^2+B^2+C^2}}$; Hai mặt phẳng song song: $d = \\frac{|D_1-D_2|}{\\sqrt{A^2+B^2+C^2}}$ (khi đã đồng bộ hệ số $A,B,C$).',
    ],
    keyMethods:
      'Liệt kê 8 dạng PT mặt phẳng: qua 3 điểm, trung trực đoạn thẳng, song song một mặt phẳng cho trước, vuông góc đường thẳng, chứa đường thẳng và qua điểm, giao tuyến... Luôn tìm 1 điểm thuộc $(P)$ và 1 VTPT $\\vec{n}$.',
    commonTraps:
      'Áp dụng $\\frac{|D_1-D_2|}{\\sqrt{A^2+B^2+C^2}}$ cho 2 mặt phẳng song song nhưng quên chia/nhân để đồng nhất hệ số $(A, B, C)$ của hai phương trình trước!',
    workedExample:
      'Mặt phẳng qua $M(2;-1;3)$ và vuông góc với $AB$ biết $A(1;0;2), B(3;2;0)$: VTPT $\\vec{n}=\\overrightarrow{AB}=(2;2;-2)$, rút gọn chọn $(1;1;-1) \\Rightarrow 1(x-2)+1(y+1)-1(z-3)=0 \\iff x+y-z+2=0$.',
  },
  {
    id: 'bai-38-phuong-trinh-duong-thang-oxyz',
    lessonNumber: 38,
    title: 'Bài 38: Phương trình đường thẳng trong không gian Oxyz',
    chapter: 'Hình học tọa độ Oxy/Oxyz',
    keywords: [
      'duong thang oxyz', 'tham so', 'chinh tac', 'cheo nhau', 'cat nhau', 'hinh chieu vuong goc',
      'goc duong va mat', 'khoang cach hai duong cheo nhau'
    ],
    coreFormulas: [
      'Tham số qua $M_0(x_0;y_0;z_0)$ có VTCP $\\vec{u}=(a;b;c)$: $x=x_0+at, y=y_0+bt, z=z_0+ct$. Chính tắc ($abc\\neq 0$): $\\frac{x-x_0}{a}=\\frac{y-y_0}{b}=\\frac{z-z_0}{c}$.',
      'Vị trí tương đối 2 đường thẳng: chéo nhau $\\iff [\\vec{u_1},\\vec{u_2}]\\cdot\\overrightarrow{M_1M_2} \\neq 0$.',
      'Góc giữa đường thẳng $d$ và mặt phẳng $(P)$: $\\sin(d,(P)) = \\frac{|\\vec{u_d}\\cdot\\vec{n_P}|}{|\\vec{u_d}||\\vec{n_P}|}$ (NHỚ DÙNG $\\sin$, KHÔNG PHẢI $\\cos$!).',
      'Khoảng cách từ $M$ đến $d$: $d(M,d) = \\frac{|[\\overrightarrow{MM_0},\\vec{u}]|}{|\\vec{u}|}$; giữa 2 đường chéo nhau: $d(d_1,d_2) = \\frac{|[\\vec{u_1},\\vec{u_2}]\\cdot\\overrightarrow{M_1M_2}|}{|[\\vec{u_1},\\vec{u_2}]|}$.',
    ],
    keyMethods:
      'Tham số hóa điểm $M \\in d$ theo $t$: $M(x_0+at; y_0+bt; z_0+ct)$ là chìa khóa cho mọi bài toán hình chiếu vuông góc, đường vuông góc chung, giao điểm, khoảng cách cực trị.',
    commonTraps:
      'Lỗi kinh điển: viết $\\cos(d,(P)) = \\frac{|\\vec{u}\\cdot\\vec{n}|}{|\\vec{u}||\\vec{n}|}$ (SAI! Giữa VTCP và VTPT phải là $\\sin(d,(P))$!). Lỗi nữa: đọc PT chính tắc có dạng $\\frac{1-x}{2}$ phải sửa thành $\\frac{x-1}{-2}$ mới lấy VTCP.',
    workedExample:
      'Góc giữa $d$ có VTCP $\\vec{u}=(1;0;1)$ và $(P)$ có VTPT $\\vec{n}=(0;1;1)$: $\\sin\\varphi = \\frac{|1| }{\\sqrt{2}\\cdot\\sqrt{2}} = \\frac{1}{2} \\Rightarrow \\varphi = 30^\\circ$.',
  },
  {
    id: 'bai-39-phuong-trinh-mat-cau',
    lessonNumber: 39,
    title: 'Bài 39: Phương trình mặt cầu trong không gian Oxyz',
    chapter: 'Hình học tọa độ Oxy/Oxyz',
    keywords: [
      'mat cau', 'tam va ban kinh', 'tiep xuc mat phang', 'duong tron giao tuyen', 'mat cau ngoai tiep'
    ],
    coreFormulas: [
      'Dạng chính tắc: $(x-a)^2+(y-b)^2+(z-c)^2 = R^2$, tâm $I(a;b;c)$, bán kính $R$.',
      'Dạng khai triển: $x^2+y^2+z^2-2ax-2by-2cz+d=0$ là mặt cầu $\\iff a^2+b^2+c^2-d > 0$, tâm $I(a;b;c)$ và $R = \\sqrt{a^2+b^2+c^2-d}$.',
      'Mặt phẳng $(P)$ tiếp xúc mặt cầu $(S)$ $\\iff d(I,(P)) = R$.',
      'Mặt phẳng $(P)$ cắt $(S)$ theo đường tròn bán kính $r$ ($d=d(I,(P))<R$): $R^2 = r^2 + d^2$. Đường thẳng cắt $(S)$ tại $A,B$: $R^2 = \\left(\\frac{AB}{2}\\right)^2 + d(I,\\Delta)^2$.',
    ],
    keyMethods:
      'Từ PT khai triển, chia hệ số trước $x, y, z$ cho $-2$ để lấy ngay tâm $I(a;b;c)$. Bài toán $(P)$ cắt mặt cầu luôn vẽ tam giác vuông $R^2 = r^2 + d^2$ hoặc $R^2 = (AB/2)^2 + d^2$.',
    commonTraps:
      'Quên chia cho $-2$ khi đọc tâm $I$ từ dạng khai triển, hoặc quên kiểm tra điều kiện $a^2+b^2+c^2-d > 0$ khi tìm tham số $m$.',
    workedExample:
      'Mặt cầu tâm $I(1;-2;3)$ tiếp xúc $(P): 2x-y+2z-3=0$ có $R = d(I,(P)) = \\frac{|2(1)-(-2)+2(3)-3|}{\\sqrt{4+1+4}} = \\frac{7}{3}$.',
  },
  {
    id: 'bai-40-41-42-quan-he-song-song',
    lessonNumber: 40,
    title: 'Bài 40–42: Quan hệ song song trong không gian, Thiết diện, Lăng trụ & Hình hộp',
    chapter: 'Hình học không gian & Vectơ',
    keywords: [
      'song song khong gian', 'giao tuyen', 'ba giao tuyen', 'thiet dien', 'lang tru', 'hinh hop', 'thales khong gian'
    ],
    coreFormulas: [
      'Định lý 3 giao tuyến: Ba mặt phẳng đôi một cắt nhau theo 3 giao tuyến phân biệt thì 3 giao tuyến đó hoặc đồng quy hoặc đôi một song song.',
      'Hai mặt phẳng chứa 2 đường thẳng song song giao nhau theo giao tuyến song song (hoặc trùng) với 2 đường thẳng ấy.',
      '$d \\parallel (P) \\iff d \\not\\subset (P)$ và tồn tại $d\' \\subset (P)$ sao cho $d \\parallel d\'$.',
      'Định lý Thales trong không gian: Ba mặt phẳng đôi một song song chắn trên hai cát tuyến những đoạn thẳng tương ứng tỉ lệ.',
    ],
    keyMethods:
      'Tìm giao tuyến $(P)\\cap(Q)$: tìm 2 điểm chung hoặc 1 điểm chung + 1 phương song song. Tìm giao điểm $d\\cap(P)$: chọn mặt phụ $(Q)\\supset d$, tìm giao tuyến $a=(P)\\cap(Q)$, giao điểm là $d\\cap a$. Tìm thiết diện: mở rộng mặt cắt bằng cách dùng điểm chung và đường song song lần lượt cắt các mặt của hình chóp/lăng trụ.',
    commonTraps:
      'Cho hai đường thẳng cắt nhau dù chúng không cùng nằm trong một mặt phẳng (chéo nhau)! Luôn phải kiểm tra đồng phẳng trước khi nối cắt nhau.',
    workedExample:
      'Lăng trụ tam giác $ABC.A\'B\'C\'$ có hai đáy là tam giác bằng nhau và nằm trên hai mặt phẳng song song; các mặt bên đều là hình bình hành.',
  },
  {
    id: 'bai-43-44-45-quan-he-vuong-goc',
    lessonNumber: 43,
    title: 'Bài 43–45: Quan hệ vuông góc trong không gian (Đường – Mặt – Hai mặt phẳng)',
    chapter: 'Hình học không gian & Vectơ',
    keywords: [
      'vuong goc khong gian', 'duong vuong goc mat', 'ba duong vuong goc', 'chop deu', 'chop co canh ben vuong day',
      'lang tru dung', 'goc giua hai duong thang', 'goc giua hai mat phang'
    ],
    coreFormulas: [
      'Chứng minh $d \\perp (P)$: chứng minh $d$ vuông góc với 2 đường thẳng cắt nhau nằm trong $(P)$.',
      'Định lý 3 đường vuông góc: $a \\subset (P)$ không đi qua hình chiếu vuông góc $a\'$ của $b$ trên $(P)$, thì $a \\perp b \\iff a \\perp a\'$.',
      'Nếu hai mặt phẳng vuông góc nhau $(P)\\perp(Q)$ theo giao tuyến $\\Delta$, đường thẳng nào nằm trong $(P)$ và vuông góc với $\\Delta$ thì vuông góc với $(Q)$.',
      'Góc giữa 2 đường thẳng $\\in [0^\\circ; 90^\\circ]$; Góc giữa 2 mặt phẳng $\\in [0^\\circ; 90^\\circ]$.',
    ],
    keyMethods:
      'Gặp mô hình chóp có $SA\\perp(ABC)$ $\\to$ mọi đường trong đáy đều $\\perp SA$, suy ra muốn chứng minh đường $BC\\perp (SAB)$ chỉ cần $BC\\perp AB$. Chóp đều $S.ABC$ hoặc $S.ABCD$: chân đường cao $SO$ trùng với tâm đường tròn ngoại tiếp (trọng tâm/giao 2 đường chéo) của đáy.',
    commonTraps:
      'Quên điều kiện "hai đường thẳng CẮT NHAU" trong $(P)$ khi chứng minh $d \\perp (P)$; nhầm hình chiếu của đỉnh chóp trên đáy.',
    workedExample:
      'Chóp $S.ABC$ có $SA\\perp(ABC)$, $\\triangle ABC$ vuông tại $B$: vì $BC\\perp AB$ và $BC\\perp SA \\Rightarrow BC\\perp (SAB) \\Rightarrow BC\\perp SB$ ($\\triangle SBC$ vuông tại $B$).',
  },
  {
    id: 'bai-46-khoang-cach-the-tich',
    lessonNumber: 46,
    title: 'Bài 46: Khoảng cách và Thể tích khối đa diện',
    chapter: 'Hình học không gian & Vectơ',
    keywords: [
      'khoang cach', 'khoang cach diem den mat phang', 'khoang cach hai duong cheo nhau', 'the tich khoi chop',
      'the tich lang tru', 'ti so the tich', 'simpson', 'chop cut deu'
    ],
    coreFormulas: [
      'Thể tích khối chóp: $V = \\frac{1}{3} S_{\\text{đáy}} \\cdot h$; Khối lăng trụ: $V = S_{\\text{đáy}} \\cdot h$; Chóp cụt: $V = \\frac{h}{3}(B + B\' + \\sqrt{BB\'})$.',
      'Diện tích tam giác đều cạnh $a$: $S = \\frac{a^2\\sqrt{3}}{4}$, đường cao $\\frac{a\\sqrt{3}}{2}$. Tứ diện đều cạnh $a$: $V = \\frac{a^3\\sqrt{2}}{12}$.',
      'Tỉ số thể tích (Simson) cho chóp tam giác $S.ABC$: $\\frac{V_{S.A\'B\'C\'}}{V_{S.ABC}} = \\frac{SA\'}{SA}\\cdot\\frac{SB\'}{SB}\\cdot\\frac{SC\'}{SC}$.',
      'Đổi điểm tính khoảng cách: nếu $MN \\parallel (P)$ thì $d(M,(P)) = d(N,(P))$; nếu $MN \\cap (P) = I$ thì $\\frac{d(M,(P))}{d(N,(P))} = \\frac{IM}{IN}$.',
    ],
    keyMethods:
      'Khoảng cách từ chân đường cao $A$ tới mặt bên $(SBC)$: (1) từ $A$ kẻ $AK \\perp BC$, (2) nối $SK$, (3) từ $A$ kẻ $AH \\perp SK$, khi đó $d(A,(SBC)) = AH$ tính theo $\\frac{1}{AH^2} = \\frac{1}{SA^2} + \\frac{1}{AK^2}$. Nếu cần $d(M,(SBC))$, quy về chân đường cao $A$ bằng tỉ số đoạn thẳng! Khoảng cách 2 đường chéo nhau: dựng mặt phẳng chứa đường này và song song đường kia, hoặc dùng đoạn vuông góc chung.',
    commonTraps:
      'Áp dụng công thức Simson $\\frac{SA\'}{SA}\\frac{SB\'}{SB}\\frac{SC\'}{SC}$ cho chóp tứ giác $S.ABCD$ (SAI! Chóp tứ giác phải tách đôi thành hai chóp tam giác hoặc dùng công thức đồng phẳng đặc biệt); quên nhân $\\frac{1}{3}$ trong $V_{\\text{chóp}}$.',
    workedExample:
      'Chóp $S.ABC$ có $SA\\perp(ABC)$, $SA=a$, $\\triangle ABC$ vuông cân tại $B$ có $AB=a$: $d(A,(SBC)) = AH$ với $AH\\perp SB \\Rightarrow \\frac{1}{AH^2}=\\frac{1}{a^2}+\\frac{1}{a^2} \\Rightarrow d=\\frac{a\\sqrt{2}}{2}$.',
  },
  {
    id: 'bai-47-goc-duong-mat-nhi-dien',
    lessonNumber: 47,
    title: 'Bài 47: Góc giữa đường thẳng và mặt phẳng. Góc nhị diện',
    chapter: 'Hình học không gian & Vectơ',
    keywords: [
      'goc duong thang va mat phang', 'goc nhi dien', 'goc phang nhi dien', 'hinh chieu', 'chan duong cao'
    ],
    coreFormulas: [
      'Góc giữa đường thẳng $d$ và mặt phẳng $(P)$ bằng góc giữa $d$ và hình chiếu vuông góc $d\'$ của nó trên $(P)$ ($0^\\circ \\le \\varphi \\le 90^\\circ$); $\\sin\\varphi = \\frac{d(M,(P))}{IM}$ (với $I=d\\cap(P)$).',
      'Góc nhị diện $[P, d, Q]$ (cạnh $d = (P)\\cap(Q)$): xác định góc phẳng nhị diện $\\widehat{xOy} \\in [0^\\circ; 180^\\circ]$ với $O\\in d, Ox\\subset(P), Oy\\subset(Q)$ và $Ox\\perp d, Oy\\perp d$.',
      'Phân biệt: góc giữa hai mặt phẳng $\\in [0^\\circ; 90^\\circ]$, còn góc nhị diện có thể tù $\\in [0^\\circ; 180^\\circ]$ (nhưng với mặt bên – đáy chóp lồi thường nhọn).',
    ],
    keyMethods:
      'Xác định góc giữa cạnh bên $SB$ và đáy $(ABC)$ khi $SA\\perp(ABC)$: điểm chung là $B$, hình chiếu của $S$ là $A$ $\\Rightarrow$ góc là $\\widehat{SBA}$. Xác định góc nhị diện $[S, BC, A]$ khi $SA\\perp(ABC)$: (1) từ chân đường cao $A$ kẻ $AH \\perp BC$, (2) nối $SH$ (theo định lý 3 đường vuông góc $SH \\perp BC$), (3) góc phẳng nhị diện là $\\widehat{SHA}$.',
    commonTraps:
      'Xác định sai đỉnh góc (đỉnh góc giữa $SB$ và $(ABC)$ phải là giao điểm $B$, không phải $A$); kẻ nhầm đường không vuông góc với giao tuyến cạnh nhị diện $d$.',
    workedExample:
      'Chóp $S.ABCD$ đáy vuông cạnh $a$, $SA=a\\sqrt{3}$, $SA\\perp(ABCD)$: góc giữa $SC$ và $(ABCD)$ là $\\widehat{SCA}$ với $\\tan\\widehat{SCA} = \\frac{SA}{AC} = \\frac{a\\sqrt{3}}{a\\sqrt{2}} = \\frac{\\sqrt{6}}{2}$; góc nhị diện $[S,CD,A]$ là $\\widehat{SDA}$ có $\\tan\\widehat{SDA}=\\frac{SA}{AD}=\\sqrt{3} \\Rightarrow 60^\\circ$.',
  },
];

export interface TutorRetrievalHit {
  lesson: TutorLessonDoc;
  score: number;
  matchedTerms: string[];
}

export function searchTutorKnowledgeBase(
  query: string,
  topicHint?: string,
  topK = 3
): TutorRetrievalHit[] {
  const combined = normalizeVi(`${query || ''} ${topicHint || ''}`);
  if (!combined) return TUTOR_KB_LESSONS.slice(0, topK).map((lesson) => ({ lesson, score: 1, matchedTerms: [] }));

  const stopwords = new Set([
    'bai', 'em', 'co', 'khong', 'hay', 'lan', 'truoc', 'thi', 'va', 'cua', 'cho', 'voi',
    'nhu', 'la', 'de', 'bi', 'sao', 'qua', 'phan', 'may', 'nhieu', 'diem', 'hoc', 'lam',
    'nho', 'quen', 'met', 'tu', 'ti', 'on', 'tap', 'chao', 'gia', 'su', 'trong', 'ngoai',
    'tren', 'duoi', 'mot', 'hai', 'ba', 'cac', 'nhung', 'nay', 'kia', 'khi', 'neu', 'vay',
    'dgnl', 'thpt', 'dhqg', 'tphcm', 'thay', 'giup', 'giai', 'tinh', 'tim', 'biet', 'hoi',
    'duoc', 'chua', 'phai', 'can', 'muon', 'so', 'kem', 'thap', 'cao', 'hon', 'nhat'
  ]);

  const tokens = Array.from(
    new Set(
      combined
        .split(/[^a-z0-9]+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 2 && !stopwords.has(t))
    )
  );

  // Explicit lesson number boost if user writes "bài 12" or "bai 38"
  const lessonNumMatch = combined.match(/\bbai\s*(\d{1,2})\b/);
  const explicitLessonNum = lessonNumMatch ? parseInt(lessonNumMatch[1], 10) : null;
  const paddedQuery = ` ${combined.replace(/[^a-z0-9]+/g, ' ')} `;

  const scored: TutorRetrievalHit[] = TUTOR_KB_LESSONS.map((lesson) => {
    let score = 0;
    const matchedTerms: string[] = [];

    if (explicitLessonNum !== null && lesson.lessonNumber === explicitLessonNum) {
      score += 20;
      matchedTerms.push(`Bài ${lesson.lessonNumber}`);
    }

    const normTitle = normalizeVi(lesson.title);
    const normChapter = normalizeVi(lesson.chapter);
    const normBlob = normalizeVi(
      `${lesson.title} ${lesson.chapter} ${lesson.coreFormulas.join(' ')} ${lesson.keyMethods} ${lesson.commonTraps}`
    );
    const titleWords = new Set(normTitle.split(/[^a-z0-9]+/).filter(Boolean));
    const chapterWords = new Set(normChapter.split(/[^a-z0-9]+/).filter(Boolean));
    const blobWords = new Set(normBlob.split(/[^a-z0-9]+/).filter(Boolean));

    for (const kw of lesson.keywords) {
      const nkw = normalizeVi(kw).replace(/[^a-z0-9]+/g, ' ').trim();
      if (nkw && paddedQuery.includes(` ${nkw} `)) {
        score += nkw.includes(' ') ? 6.0 : 3.5;
        matchedTerms.push(kw);
      }
    }

    for (const tok of tokens) {
      if (titleWords.has(tok)) {
        score += 2.6;
        if (!matchedTerms.includes(tok)) matchedTerms.push(tok);
      } else if (chapterWords.has(tok)) {
        score += 1.2;
      } else if (blobWords.has(tok)) {
        score += 1.0;
      }
    }

    return { lesson, score, matchedTerms: matchedTerms.slice(0, 5) };
  });

  scored.sort((a, b) => b.score - a.score || a.lesson.lessonNumber - b.lesson.lessonNumber);
  return scored.filter((s) => s.score >= 3.0).slice(0, topK);
}

export function formatTutorRetrievalForLLM(hits: TutorRetrievalHit[]): string {
  if (!hits || hits.length === 0) {
    return '(Không tìm thấy bài học chuyên đề khớp trực tiếp trong tài liệu ĐGNL Toán.)';
  }
  return hits
    .map((h, idx) => {
      const l = h.lesson;
      return [
        `### Nguồn ${idx + 1}: ${l.title} [${l.chapter}]`,
        `- **Công thức cốt lõi**:\n  ${l.coreFormulas.map((f) => `* ${f}`).join('\n  ')}`,
        `- **Phương pháp tư duy logic**: ${l.keyMethods}`,
        `- **Lỗi sai & bẫy thường gặp**: ${l.commonTraps}`,
        `- **Ví dụ chuẩn ĐGNL**: ${l.workedExample}`,
      ].join('\n');
    })
    .join('\n\n');
}
