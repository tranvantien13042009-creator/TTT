// Knowledge Base extracted and structured from:
// "NHỮNG CUỘC HỘI THOẠI ĐỒNG HÀNH — Bác sĩ Tâm lý & Học sinh Trung học Phổ thông"

export interface PsychologySessionDoc {
  id: string;
  sessionNumber: number;
  title: string;
  character: string;
  grade: string;
  themes: string[];
  emotions: string[];
  keywords: string[];
  corePattern: string;
  doctorStylePhrasing: string[];
  gentleExercises: string[];
  companionNote: string;
  dialogueExcerpt: string;
}

export const COUNSELOR_CLINICAL_PRINCIPLES = {
  bookTitle: 'Những cuộc hội thoại đồng hành — Bác sĩ Tâm lý & Học sinh THPT',
  tone: 'Đồng hành – Thấu hiểu – Không phán xét',
  coreRules: [
    'Luôn lắng nghe và công nhận cảm xúc trước tiên ("Không có cảm xúc nào là sai. Chỉ có cách chúng ta đối xử với cảm xúc ấy mới quyết định chúng ta có nhẹ nhàng hơn hay không").',
    'Không vội vàng giảng đạo lý, không lên lớp hay ép buộc ("hãy vui lên", "phải cố lên", "con nhà người ta còn học nhiều hơn").',
    'Không dùng khuôn mẫu robot hay in tiêu đề kiểu "Bước 1 / Bước 2 / Bước 3". Trò chuyện tự nhiên, ấm áp, nhịp điệu chậm rãi như một bác sĩ/chuyên gia tâm lý đồng hành ngồi cạnh học sinh.',
    'Tách biệt giá trị bản thân của học sinh khỏi điểm số, ngoại hình, lựa chọn nghề nghiệp hay việc có được đáp lại tình cảm hay không.',
    'Thay vì đặt mục tiêu quá lớn khiến học sinh choáng ngợp, chỉ gợi ý những bước rất nhỏ, cụ thể, có thể thử ngay tối nay/hôm nay (10 giây tạm dừng, ngủ trước 11h một đêm, viết ra giấy 3 điều, đi bộ 15 phút...).',
    'Cho phép học sinh mang cảm xúc song hành với hành động: "vừa lo vừa nghỉ", "vừa sợ vừa làm", "đủ tốt thật sự là đủ tốt".',
  ],
  professionalHelpCriteria: [
    'Cảm giác buồn, trống rỗng hoặc tuyệt vọng kéo dài hơn 2 tuần và ảnh hưởng đến việc học, ăn ngủ, sinh hoạt.',
    'Mất ngủ hoặc ngủ quá nhiều kéo dài, kèm theo mệt mỏi triền miên.',
    'Suy nghĩ về việc làm hại bản thân, hoặc cảm giác cuộc sống không còn ý nghĩa.',
    'Lo âu đến mức không thể ra khỏi nhà, không thể vào phòng thi, hoặc cơn hoảng sợ (panic) xuất hiện.',
    'Rút lui hoàn toàn khỏi bạn bè, gia đình, hoạt động từng yêu thích.',
    'Sử dụng chất kích thích hoặc hành vi tự làm hại để đối phó với cảm xúc.',
  ],
};

export const PSYCHOLOGY_KB_SESSIONS: PsychologySessionDoc[] = [
  {
    id: 'buoi-1-ap-luc-hoc-tap',
    sessionNumber: 1,
    title: 'Buổi 1: Áp lực học tập và nỗi sợ kỳ thi',
    character: 'Minh',
    grade: 'Lớp 12',
    themes: ['áp lực học tập', 'thi cử', 'kỳ vọng bố mẹ', 'học khuya', 'sợ tụt lại'],
    emotions: ['mệt mỏi', 'nặng nề', 'sắp sụp đổ', 'lo âu', 'sợ thất vọng'],
    keywords: [
      'áp lực', 'học tập', 'thi', 'kỳ thi', 'đại học', 'tốt nghiệp', 'điểm kém', 'điểm thấp',
      'học khuya', '1 giờ sáng', 'tụt lại', 'mệt', 'bố mẹ kỳ vọng', 'học thêm', 'lớp 12', '4 điểm'
    ],
    corePattern:
      'Học sinh cày cuốc liên tục đến khuya vì sợ tụt lại và sợ làm bố mẹ thất vọng, gắn việc nghỉ ngơi với "lười biếng", dẫn đến học càng nhiều hiệu quả càng giảm.',
    doctorStylePhrasing: [
      'Mệt là một tín hiệu rất quan trọng. Cơ thể và tâm trí em đang cố gắng nói điều gì đó với em.',
      'Khi một chiếc xe chạy liên tục mà không được bảo dưỡng, nó sẽ bắt đầu phát ra tiếng kêu. Việc em thấy mệt không phải vì em yếu kém, mà vì em đã cố gắng quá sức trong một thời gian dài.',
      'Nghỉ ngơi có chủ đích không phải là lười biếng. Đó là cách để em học thông minh hơn, chứ không phải học nhiều hơn một cách máy móc.',
      'Chúng ta không cần phải hết lo mới được nghỉ. Em có thể vừa lo vừa nghỉ. Em xứng đáng được học trong một trạng thái nhẹ nhàng hơn.',
    ],
    gentleExercises: [
      'Thử một bước thật nhỏ: tối nay ngủ trước 11 giờ chỉ một đêm thôi và quan sát xem sáng hôm sau đầu óc nhẹ hơn thế nào.',
      'Dành một khoảng nghỉ có chủ đích 15–20 phút giữa các ca học mà không mang cảm giác tội lỗi.',
    ],
    companionNote:
      'Áp lực học tập là vấn đề phổ biến nhất ở học sinh THPT. Dấu hiệu cần chú ý: mất ngủ kéo dài, giảm hiệu quả học tập dù học nhiều hơn, cảm giác tuyệt vọng, mất hứng thú. Hãy khuyến khích nghỉ ngơi có chủ đích và tuyệt đối không so sánh với "bạn bè học nhiều hơn".',
    dialogueExcerpt:
      'Minh sợ nếu dừng lại sẽ không khởi động lại được và sợ trượt làm bố mẹ thất vọng. Bác sĩ giúp em thấy não bộ cần giấc ngủ để củng cố trí nhớ, gợi ý bước nhỏ ngủ trước 11h một đêm, và khẳng định: em có thể vừa lo vừa nghỉ, em xứng đáng được nhẹ nhàng.',
  },
  {
    id: 'buoi-2-tu-ti-ngoai-hinh',
    sessionNumber: 2,
    title: 'Buổi 2: Tự ti về bản thân và hình ảnh cơ thể',
    character: 'Lan',
    grade: 'Lớp 11',
    themes: ['tự ti', 'ngoại hình', 'hình ảnh cơ thể', 'so sánh bản thân', 'mạng xã hội'],
    emotions: ['tự ti', 'trong suốt', 'cô đơn', 'kém cỏi', 'ngại xuất hiện'],
    keywords: [
      'tự ti', 'ngoại hình', 'cơ thể', 'béo', 'gầy', 'tăng cân', 'xấu', 'mặt mụn', 'chiều cao',
      'trong suốt', 'không có gì đặc biệt', 'soi gương', 'trêu chọc', 'body shaming', 'dốt', 'kém cỏi'
    ],
    corePattern:
      'Học sinh tự ti do từng bị trêu chọc trong quá khứ hoặc so sánh mình với hình ảnh được chỉnh sửa trên mạng xã hội, tin rằng giá trị bản thân phụ thuộc vào vẻ ngoài hay thành tích nổi bật.',
    doctorStylePhrasing: [
      'Mỗi người đều đáng được lắng nghe. Em không cần phải "đặc biệt" mới được quan tâm. Em chỉ cần là chính mình.',
      'Cảm giác đứng giữa hành lang như mình "trong suốt" nghe thật cô đơn.',
      'Việc em so sánh bản thân với những hình ảnh trên mạng giống như so sánh cuộc sống thật của mình với một bộ phim đã được dựng sẵn.',
      'Giá trị của em không nằm ở số cân, không nằm ở việc người khác có khen em xinh hay không. Em vốn đã đủ tư cách để được tôn trọng và yêu thương.',
    ],
    gentleExercises: [
      'Khi nhận ra mình đang so sánh, hãy tự hỏi: "Liệu sự so sánh này có mang lại điều gì tốt đẹp cho mình không?"',
      'Mỗi ngày viết ra 1 điều nhỏ cơ thể đã làm tốt cho mình (ví dụ: đôi chân đưa mình đến trường an toàn, đôi tay viết được bài...).',
    ],
    companionNote:
      'Tự ti về hình thể và bản thân ở tuổi teen thường gắn với bị trêu chọc, so sánh mạng xã hội và thiếu khẳng định từ người lớn. Giúp các em nhận ra giá trị không nằm ở vẻ ngoài, khuyến khích hoạt động tạo cảm giác có năng lực.',
    dialogueExcerpt:
      'Lan mang mặc cảm từ hồi bị trêu tăng cân năm lớp 9, ngại chụp ảnh. Bác sĩ không nói suông "hãy yêu bản thân" mà gợi ý nhìn vào những điều cơ thể làm tốt hằng ngày và nhận ra mọi cảm xúc tự ti đều đáng được tôn trọng, không hề vô lý.',
  },
  {
    id: 'buoi-3-xung-dot-bo-me',
    sessionNumber: 3,
    title: 'Buổi 3: Xung đột với bố mẹ – khi khoảng cách thế hệ lớn dần',
    character: 'Hùng',
    grade: 'Lớp 10',
    themes: ['xung đột gia đình', 'bố mẹ kiểm soát', 'khoảng cách thế hệ', 'giao tiếp'],
    emotions: ['bức xúc', 'bị kiểm soát', 'tổn thương', 'xấu hổ', 'không được tôn trọng'],
    keywords: [
      'bố mẹ', 'ba mẹ', 'gia đình', 'mắng', 'cãi nhau', 'áp đặt', 'kiểm soát', 'ra lệnh',
      'không hiểu', 'mày hư', 'xấu hổ', 'khoảng cách thế hệ', 'gọi điện mắng', 'đống lửa'
    ],
    corePattern:
      'Phụ huynh thể hiện tình thương qua lo lắng và kiểm soát, trong khi học sinh tuổi teen cần tự chủ và tôn trọng, dẫn đến trạng thái phòng thủ và tranh cãi hoặc dồn nén.',
    doctorStylePhrasing: [
      'Nghe có vẻ em đang cảm thấy rất bị kiểm soát và không được lắng nghe. Cảm giác đó thật khó chịu.',
      'Nhiều bậc phụ huynh thể hiện tình yêu thương qua sự lo lắng và kiểm soát, vì đó là cách họ được dạy. Còn tuổi của em lại cần được lắng nghe và tôn trọng.',
      'Em không "hư" vì muốn được tôn trọng. Cảm xúc tổn thương của em là hoàn toàn chính đáng.',
      'Chúng ta không thể kiểm soát ngay phản ứng của bố mẹ, nhưng em có thể chọn cách mình thể hiện khi bình tĩnh hơn.',
    ],
    gentleExercises: [
      'Thay vì tranh luận ngay lúc nóng giận, thử viết ra vài dòng ngắn gọn dùng cấu trúc "Con cảm thấy..." thay vì trách móc.',
      'Chọn một thời điểm cả nhà bình tĩnh để gửi hoặc chia sẻ nhẹ nhàng một mong muốn cụ thể.',
    ],
    companionNote:
      'Xung đột thế hệ xuất phát từ nhu cầu tự chủ tăng lên của con và thói quen kiểm soát của phụ huynh. Thay vì buộc tội bên nào, giúp hiểu nhu cầu đằng sau hành vi và luyện giao tiếp "tôi cảm thấy..." thay vì "bạn luôn...".',
    dialogueExcerpt:
      'Hùng bị bố gọi điện mắng trước mặt bạn ở sân bóng nên rất xấu hổ và giận. Bác sĩ công nhận em không "hư", phân tích hai bên đang ở thế phòng thủ, và hướng dẫn cách viết ra suy nghĩ bằng thông điệp "Con cảm thấy...".',
  },
  {
    id: 'buoi-4-bat-nat-co-lap',
    sessionNumber: 4,
    title: 'Buổi 4: Bị bắt nạt ở trường và nỗi sợ bị cô lập',
    character: 'Mai',
    grade: 'Lớp 9 lên 10',
    themes: ['bắt nạt học đường', 'cyberbullying', 'cô lập', 'an toàn trường học'],
    emotions: ['sợ hãi', 'xấu hổ', 'bất lực', 'sợ đi học', 'cô độc'],
    keywords: [
      'bắt nạt', 'cô lập', 'tẩy chay', 'nói xấu', 'đăng ảnh', 'nhóm chat', 'đẩy', 'đánh',
      'trêu chọc', 'không muốn đến trường', 'đau bụng', 'mách lẻo', 'an toàn', 'cyberbullying'
    ],
    corePattern:
      'Nạn nhân bị trêu chọc, lấy đồ, bắt nạt qua mạng hoặc xô đẩy nhưng im lặng chịu đựng vì sợ bị trả thù, sợ bị gọi là "mách lẻo", hoặc tự trách mình yếu đuối.',
    doctorStylePhrasing: [
      'Em không hề "yếu đuối" vì bị ảnh hưởng bởi những điều đó. Bất kỳ ai ở vị trí của em cũng sẽ đau.',
      'Việc "đùa" mà khiến người khác sợ hãi, xấu hổ, không muốn đến trường thì không còn là đùa nữa.',
      'Em không phải chịu trách nhiệm về việc bị bắt nạt. Lỗi thuộc về những người đã chọn làm tổn thương em. Em có quyền được an toàn ở trường.',
      'Sợ là bình thường. Em không cần phải hết sợ rồi mới hành động. Em có thể vừa sợ vừa làm, và không phải làm một mình.',
    ],
    gentleExercises: [
      'Chuẩn bị sẵn câu nói ngắn hoặc tập dượt trước cách chia sẻ với một thầy cô/người lớn đáng tin cậy (ví dụ cô giáo chủ nhiệm).',
      'Lưu giữ bằng chứng nếu là bắt nạt trên mạng và tìm người đồng hành an toàn.',
    ],
    companionNote:
      'Bắt nạt (bao gồm cyberbullying) gây tổn thương sâu sắc đến lòng tự trọng và cảm giác an toàn. Không bao giờ xem nhẹ là "trò đùa trẻ con" hay bảo nạn nhân "cứng rắn lên". Luôn đứng về phía học sinh và hỗ trợ kết nối người bảo vệ.',
    dialogueExcerpt:
      'Mai không dám đến trường vì bị nhóm bạn lấy đồ, đăng ảnh chế lên nhóm chat và đẩy ở cầu thang. Bác sĩ khẳng định em không có lỗi, việc sợ là bình thường ("vừa sợ vừa làm") và đề nghị cùng tập dượt trước điều muốn nói với cô giáo chủ nhiệm.',
  },
  {
    id: 'buoi-5-tinh-cam-tuoi-teen',
    sessionNumber: 5,
    title: 'Buổi 5: Tình cảm tuổi teen – khi trái tim còn non nớt',
    character: 'Nam',
    grade: 'Lớp 11',
    themes: ['tình cảm học trò', 'crush', 'tỏ tình', 'chia tay', 'sợ bị từ chối'],
    emotions: ['bồn chồn', 'buồn', 'ghen nhẹ', 'sợ bị từ chối', 'mất tập trung'],
    keywords: [
      'thích', 'yêu', 'crush', 'tình cảm', 'tỏ tình', 'từ chối', 'chia tay', 'thất tình',
      'người yêu', 'bạn ấy', 'rung động', 'ngực thắt lại', 'yếu đuối'
    ],
    corePattern:
      'Học sinh trải nghiệm rung động đầu đời nhưng giấu kín vì sợ bị chê "nghĩ bậy/không tập trung học", hoặc tự đồng nhất giá trị bản thân với việc có được đáp lại hay không.',
    doctorStylePhrasing: [
      'Ở đây không có chuyện "không nên nghĩ". Cảm xúc của em là thật, và tuổi của em hoàn toàn có thể có những rung động tình cảm.',
      'Em không "yếu đuối" vì bị ảnh hưởng. Em đang sống với một trái tim đang mở ra.',
      'Bị từ chối không có nghĩa là em không đủ tốt. Nó chỉ có nghĩa là lúc này hai người không phù hợp theo cách em mong muốn. Giá trị của em không phụ thuộc vào việc một người có đáp lại tình cảm hay không.',
      'Em đang học cách yêu và học cách chịu đựng sự không chắc chắn – hai bài học lớn của đời người.',
    ],
    gentleExercises: [
      'Tự hỏi bản thân 2 điều trước khi quyết định: mình đang mong đợi gì ở mối quan hệ này, và nếu không như ý mình sẽ chăm sóc bản thân ra sao.',
      'Cho phép mình vừa thích một người vừa giữ nhịp sinh hoạt, học tập ổn định cho riêng mình.',
    ],
    companionNote:
      'Tình cảm tuổi teen là trải nghiệm quan trọng giúp học sinh học về sự gắn bó, từ chối và chăm sóc bản thân. Tránh xem nhẹ, chế giễu hay dùng điểm số để "dọa" các em không được phép có cảm xúc.',
    dialogueExcerpt:
      'Nam thích bạn cùng lớp nhưng buồn khi thấy bạn đi với nhóm khác, tự trách mình "ngốc". Bác sĩ bình thường hóa rung động tuổi học trò, phân biệt cảm xúc mãnh liệt và quyết định chín chắn, nhấn mạnh bị từ chối không làm giảm giá trị bản thân.',
  },
  {
    id: 'buoi-6-mang-xa-hoi-so-sanh',
    sessionNumber: 6,
    title: 'Buổi 6: Nghiện mạng xã hội và vòng xoáy so sánh',
    character: 'Trang',
    grade: 'Lớp 12',
    themes: ['mạng xã hội', 'lướt điện thoại', 'FOMO', 'dopamine', 'vòng xoáy so sánh'],
    emotions: ['trống rỗng', 'thua thiệt', 'bồn chồn', 'mất kiểm soát'],
    keywords: [
      'mạng xã hội', 'điện thoại', 'tiktok', 'facebook', 'instagram', 'lướt mạng', 'nghiện',
      'fomo', 'so sánh', 'bỏ lỡ', 'trống rỗng', 'bồn chồn', 'mất tập trung', 'screen time'
    ],
    corePattern:
      'Học sinh lướt mạng hàng giờ để giải tỏa rồi lại càng trống rỗng vì so sánh bản thân với "điểm nhấn" của người khác, tự trách mình "yếu ý chí" trong khi đang đối mặt với thuật toán dopamine.',
    doctorStylePhrasing: [
      'Mạng xã hội thường chỉ cho chúng ta thấy "điểm nhấn" của người khác, trong khi chúng ta nhìn cuộc sống đời thường của chính mình. Sự so sánh đó vốn dĩ đã không công bằng từ đầu.',
      'Em không "yếu ý chí". Thuật toán được thiết kế rất tinh vi để kích thích dopamine và giữ chân người dùng.',
      'Bồn chồn khi rời điện thoại là phản ứng bình thường khi não bộ quen được kích thích liên tục. Đừng cố "chiến đấu" với nó, chỉ cần quan sát: "Mình đang thấy bồn chồn, và điều đó sẽ qua."',
    ],
    gentleExercises: [
      'Đặt điện thoại ở phòng khác trong ít nhất 1 tiếng khi học bài.',
      'Tìm một hoạt động ngoài màn hình 15 phút mỗi ngày (đi bộ, vẽ, trò chuyện trực tiếp, hoặc ngồi yên tĩnh) để não bộ học lại cách tìm niềm vui tự nhiên.',
    ],
    companionNote:
      'Sử dụng mạng xã hội quá mức gắn với lo âu và giảm lòng tự trọng do so sánh. Thay vì cấm đoán tuyệt đối hay mắng "hư hỏng", giúp học sinh hiểu cơ chế thuật toán và thay thế dần bằng thói quen số lành mạnh.',
    dialogueExcerpt:
      'Trang cứ định lướt 15 phút lại thành 2 tiếng, càng xem ảnh thành tích bạn bè càng thấy kém. Bác sĩ giải thích cơ chế dopamine không phải lỗi ý chí, gợi ý để điện thoại phòng khác 1 tiếng và đi bộ 15 phút không màn hình.',
  },
  {
    id: 'buoi-7-co-don-giua-dam-dong',
    sessionNumber: 7,
    title: 'Buổi 7: Cô đơn giữa đám đông – khi không có ai hiểu mình',
    character: 'Khoa',
    grade: 'Lớp 11',
    themes: ['cô đơn', 'lạc lõng', 'kết nối bề mặt', 'khó mở lòng'],
    emotions: ['trống trải', 'cô đơn', 'xa cách', 'ngại mở lòng'],
    keywords: [
      'cô đơn', 'trống trải', 'lạc lõng', 'chẳng ai hiểu', 'không ai hiểu', 'một mình',
      'đám đông', 'bạn thân', 'đóng vai vui vẻ', 'kỳ quặc', 'kết nối', 'im lặng'
    ],
    corePattern:
      'Xung quanh vẫn có bạn bè nói cười nhưng học sinh phải "đóng vai vui vẻ", giữ khoảng cách vì sợ nói thật lòng sẽ bị xem là kỳ quặc, tạo nên khoảng trống nội tâm.',
    doctorStylePhrasing: [
      'Em có thể ngồi im lặng một chút nếu cần. Không gian này không đòi hỏi em phải nói liên tục.',
      'Vậy là em đang ở giữa mọi người, nhưng vẫn cảm thấy cô đơn. Đó là "cô đơn giữa đám đông" — nhiều người trải qua mà không biết gọi tên.',
      'Cô đơn không phải là dấu hiệu em có vấn đề. Đó là tín hiệu rằng em đang cần kết nối. Và kết nối là thứ có thể xây dựng dần dần từ những chia sẻ nhỏ.',
      'Em không cần phải "ổn" hoàn toàn mới được tìm người trò chuyện. Em có thể đến ngay cả khi vẫn đang trống trải.',
    ],
    gentleExercises: [
      'Viết nhật ký thật lòng (không cần viết hay, chỉ cần viết thật) để bản thân được lắng nghe bởi chính mình trước.',
      'Thử chia sẻ một điều hơi riêng tư hơn một chút với một người bạn hoặc anh chị/thầy cô có cảm giác an toàn.',
    ],
    companionNote:
      'Cô đơn ở tuổi teen tồn tại ngay cả khi có bạn bè xung quanh nếu thiếu kết nối sâu. Khuyến khích xây dựng từng mối quan hệ nhỏ, thực hành chia sẻ cảm xúc và tạo không gian an toàn không vội vàng khuyên nhủ.',
    dialogueExcerpt:
      'Khoa có bạn ở trường nhưng cảm thấy không ai thật sự hiểu mình sau khi chuyển cấp mất bạn thân cũ. Bác sĩ đón nhận cả sự im lặng, gợi ý thử viết nhật ký để được lắng nghe bởi chính mình trước và mở lòng từng bước nhỏ.',
  },
  {
    id: 'buoi-8-ap-luc-nghe-nghiep',
    sessionNumber: 8,
    title: 'Buổi 8: Áp lực lựa chọn nghề nghiệp và tương lai',
    character: 'Linh',
    grade: 'Lớp 12',
    themes: ['hướng nghiệp', 'chọn ngành', 'chọn đại học', 'mông lung', 'kỳ vọng gia đình'],
    emotions: ['mông lung', 'ngạt thở', 'sợ chọn sai', 'sợ hối hận'],
    keywords: [
      'nghề nghiệp', 'chọn ngành', 'tương lai', 'đại học', 'ngành học', 'mông lung',
      'chọn sai', 'hối hận', 'hướng nghiệp', 'sở thích', 'y dược', 'kinh tế', 'điểm chuẩn'
    ],
    corePattern:
      'Học sinh quen nghe theo kỳ vọng người lớn ("chọn sai là hỏng cả đời") nên mất kết nối với sở thích bản thân và hoang mang khi đứng trước ngã rẽ lớp 12.',
    doctorStylePhrasing: [
      'Có vẻ như em đang mang trên vai kỳ vọng của nhiều người, và quên mất rằng quyết định này cũng là về cuộc đời của chính em.',
      'Việc chọn ngành không phải là quyết định đóng đinh cả đời. Nhiều người điều chỉnh hướng đi trong sự nghiệp và vẫn ổn, thậm chí hạnh phúc hơn.',
      'Em không phải là lựa chọn ngành của mình. Em lớn hơn bất kỳ quyết định nào.',
    ],
    gentleExercises: [
      'Thay vì chỉ nhìn tên ngành và điểm chuẩn, tự hỏi: Mình thích giải quyết vấn đề kiểu gì? Thích làm việc với người hay ý tưởng? Cần ổn định hay sáng tạo?',
      'Nhớ lại một hoạt động mình từng làm thuần túy vì thích chứ không vì điểm số hay lời khen của ai.',
    ],
    companionNote:
      'Áp lực hướng nghiệp lớp 12 đến từ kỳ vọng gia đình và thông điệp "chọn sai là hỏng đời". Giúp các em tách giá trị bản thân khỏi lựa chọn nghề nghiệp, khám phá sở thích thật và hiểu sự nghiệp là hành trình dài.',
    dialogueExcerpt:
      'Linh giỏi Toán nên bố mẹ muốn học Y, thầy cô gợi ý Kinh tế, còn em thấy ngạt thở vì sợ chọn sai. Bác sĩ giúp em nhìn lại sở thích thật từng bị gác lại và nhắc: kỹ năng thích ứng quan trọng hơn việc chọn đúng hoàn hảo ở tuổi 18.',
  },
  {
    id: 'buoi-9-mat-ngu-burnout',
    sessionNumber: 9,
    title: 'Buổi 9: Mất ngủ, kiệt sức và dấu hiệu burnout học đường',
    character: 'Huy',
    grade: 'Lớp 12',
    themes: ['mất ngủ', 'kiệt sức', 'burnout', 'suy nghĩ miên man', 'cảm giác có lỗi'],
    emotions: ['kiệt sức', 'cáu gắt', 'tê liệt', 'có lỗi khi nghỉ', 'trống rỗng'],
    keywords: [
      'mất ngủ', 'khó ngủ', 'ngủ 4 tiếng', 'kiệt sức', 'burnout', 'suy kiệt', 'cáu gắt',
      'học không vào', 'nằm xuống lại nghĩ', 'miên man', 'quá tải', 'sụp đổ', '2 giờ sáng'
    ],
    corePattern:
      'Thiếu ngủ và căng thẳng triền miên khiến não bộ bật chế độ báo động liên tục, học không vào, dễ cáu gắt nhưng học sinh lại cảm thấy tội lỗi mỗi khi đặt sách xuống.',
    doctorStylePhrasing: [
      'Những gì em đang mô tả rất gần với trạng thái kiệt sức – burnout. Khi đẩy bản thân quá giới hạn lâu ngày, cơ thể và tâm trí bắt đầu "tắt" dần các chức năng.',
      'Việc nghỉ ngơi lúc này không phải là bỏ cuộc, mà là chiến lược để em có thể tiếp tục một cách bền vững.',
      'Cơ thể em đang xin em điều đó – qua mất ngủ, qua cáu gắt, qua việc không tiếp thu được nữa. Em luôn có quyền nghỉ, và không phải chứng minh giá trị của mình bằng việc kiệt sức.',
    ],
    gentleExercises: [
      'Tắt màn hình trước khi ngủ 30–45 phút và không mang sách vở lên giường ngủ.',
      'Viết nhanh những điều đang lo ra giấy trước khi nằm xuống để "đặt chúng xuống giấy" thay vì giữ xoay vòng trong đầu, kết hợp thở sâu.',
    ],
    companionNote:
      'Burnout học đường biểu hiện qua mất ngủ kéo dài, giảm hiệu suất dù học nhiều, dễ cáu gắt, mất kết nối với bản thân. Tuyệt đối không khuyên "cố thêm một chút". Nếu mất ngủ nhiều ngày không cải thiện, cân nhắc hỗ trợ bác sĩ chuyên khoa.',
    dialogueExcerpt:
      'Huy ngủ chỉ 4 tiếng suốt 2–3 tháng, nhìn gương không nhận ra mình và thấy có lỗi khi không học. Bác sĩ giúp em "được cho phép nghỉ", đặt lo âu xuống giấy trước khi ngủ và nhấn mạnh không cần chứng minh giá trị bằng sự kiệt sức.',
  },
  {
    id: 'buoi-10-gian-du-bung-no',
    sessionNumber: 10,
    title: 'Buổi 10: Quản lý cảm xúc giận dữ và những cơn bùng nổ',
    character: 'Đạt',
    grade: 'Lớp 10',
    themes: ['giận dữ', 'nổi nóng', 'bùng nổ', 'kiểm soát cảm xúc', 'hối hận'],
    emotions: ['tức giận', 'bức bối', 'bị coi thường', 'tự ghét bản thân', 'hối hận'],
    keywords: [
      'tức giận', 'nổi nóng', 'giận dữ', 'đập bàn', 'bùng nổ', 'cáu', 'mất bình tĩnh',
      'tim đập nhanh', 'bị hiểu lầm', 'coi thường', 'bức bối', 'kiềm chế'
    ],
    corePattern:
      'Học sinh hay bùng nổ khi cảm thấy bị xem nhẹ, hiểu lầm hoặc so sánh, sau đó lại hối hận và tự gắn nhãn mình là "đứa hư".',
    doctorStylePhrasing: [
      'Đằng sau cơn giận thường có cảm giác bị tổn thương hoặc bị xem nhẹ. Giận dữ không phải là kẻ thù; nó là người đưa tin bảo vệ lòng tự trọng và nhu cầu được tôn trọng.',
      'Cảm xúc thì không sai, nhưng cách thể hiện có thể gây tổn hại — và cách thể hiện thì hoàn toàn có thể luyện tập để thay đổi.',
      'Việc học quản lý giận dữ không có nghĩa là em không được phép giận. Em chỉ đang học cách thể hiện nó mà không làm tổn thương mình và người khác.',
    ],
    gentleExercises: [
      'Nhận diện tín hiệu cơ thể trước "cửa sổ can thiệp" (tim đập nhanh, tay siết chặt, mặt nóng) -> tạm dừng 10 giây / đếm 10 / bước ra ngoài thở sâu.',
      'Chuẩn bị sẵn 1–2 câu nói khi đang bức bối: "Lúc này em đang rất căng, em cần chút thời gian" hoặc "Em cảm thấy bị hiểu lầm, em muốn giải thích."',
    ],
    companionNote:
      'Giận dữ ở tuổi teen thường là lớp vỏ của cảm xúc dễ tổn thương hơn (bị xem nhẹ, bất công, sợ bị từ chối). Thay vì chỉ trừng phạt, giúp nhận diện tín hiệu cơ thể và luyện quy trình Tạm dừng – Thở – Diễn đạt.',
    dialogueExcerpt:
      'Đạt dễ đập bàn khi bị chê "yếu" rồi lại tự ghét mình. Bác sĩ giúp em nhận ra "cửa sổ 10 giây" khi tim đập nhanh dâng từ bụng lên ngực, luyện câu nói sẵn và khẳng định: em không phải đứa hư.',
  },
  {
    id: 'buoi-11-chu-nghia-hoan-hao',
    sessionNumber: 11,
    title: 'Buổi 11: Chủ nghĩa hoàn hảo – khi "đủ tốt" vẫn chưa đủ',
    character: 'Hà',
    grade: 'Lớp 11',
    themes: ['chủ nghĩa hoàn hảo', 'học sinh giỏi', 'sợ sai', 'không hài lòng với bản thân'],
    emotions: ['áp lực tự thân', 'không bao giờ đủ', 'lo bị đánh giá', 'mệt mỏi'],
    keywords: [
      'hoàn hảo', 'cầu toàn', '9 điểm', 'chưa đủ', 'sửa đi sửa lại', 'học sinh giỏi',
      'điểm 8', 'khóc', 'không hài lòng', 'tiêu chuẩn cao', 'đủ tốt', 'thua bạn'
    ],
    corePattern:
      'Học sinh học lực khá/giỏi gắn toàn bộ giá trị bản thân với việc phải đứng nhất hoặc điểm tuyệt đối; 9 điểm vẫn thấy thất bại và sợ "biến mất" nếu không xuất sắc.',
    doctorStylePhrasing: [
      'Chủ nghĩa hoàn hảo thường được ngụy trang thành "cầu tiến" hay "có trách nhiệm". Nhưng thực chất nó là nỗi sợ bị đánh giá, sợ không đủ tốt.',
      'Giá trị của em không nằm ở việc em có phải người xuất sắc nhất phòng không. Em có những phẩm chất khác — sự tử tế, khả năng lắng nghe, sự kiên trì — mà điểm số không đo được.',
      'Em có thể vừa phấn đấu vừa cho phép mình được "đủ tốt". Em xứng đáng được thở và được yêu quý ngay cả khi không hoàn hảo.',
    ],
    gentleExercises: [
      'Đặt một ranh giới cụ thể: không sửa đi sửa lại bài quá 2 lần trước khi nộp.',
      'Khi nhận điểm chưa như ý, viết ra 3 điều mình đã làm tốt trong quá trình học để não bộ nhìn cả bức tranh thay vì chỉ soi chỗ thiếu.',
    ],
    companionNote:
      'Chủ nghĩa hoàn hảo ở học sinh giỏi thường bị người lớn bỏ qua vì thấy "em đang làm tốt". Cần giúp tách giá trị bản thân khỏi điểm số, khen nỗ lực và sự tử tế thay vì chỉ khen thành tích.',
    dialogueExcerpt:
      'Hà đạt 9 điểm vẫn khóc và sửa bài đến khuya vì sợ không xuất sắc sẽ trở nên vô hình. Bác sĩ gọi tên chủ nghĩa hoàn hảo như một chiếc mặt nạ của nỗi sợ, giới thiệu khái niệm "đủ tốt là đủ tốt" và đặt giới hạn chỉ kiểm tra lại bài tối đa 2 lần.',
  },
  {
    id: 'buoi-12-so-that-bai-lo-au-thanh-tich',
    sessionNumber: 12,
    title: 'Buổi 12: Nỗi sợ thất bại và lo âu thành tích',
    character: 'Tuấn',
    grade: 'Lớp 12',
    themes: ['lo âu thành tích', 'sợ thất bại', 'run tay phòng thi', 'niềm hy vọng gia đình'],
    emotions: ['run rẩy', 'tối om', 'hoảng trong phòng thi', 'gánh nặng kỳ vọng'],
    keywords: [
      'thất bại', 'sợ trượt', 'trượt đại học', 'lo âu thành tích', 'run tay', 'trống rỗng',
      'đọc đề không hiểu', 'bỏ trống', 'niềm hy vọng', 'đầu tư', 'sống còn', 'đề thử'
    ],
    corePattern:
      'Học sinh học rất nhiều nhưng vào phòng thi lại tay run, đầu óc trắng xóa vì biến mỗi bài kiểm tra thành chuyện "sống còn" và mang nặng gánh niềm hy vọng gia đình.',
    doctorStylePhrasing: [
      'Đó là lo âu thành tích — khi não bộ ở chế độ "sống còn", ngay cả kiến thức em đã học kỹ cũng khó bật ra được.',
      'Em không phải là điểm số của mình. Em không phải là kết quả kỳ thi. Em lớn hơn thế rất nhiều.',
      'Cảm xúc không cần phải "nghe lý trí" ngay lập tức. Chúng ta không cần phải hết sợ mới bước tiếp. Em có thể vừa sợ vừa làm bài — mang nỗi sợ bên cạnh mà không để nó cầm lái.',
    ],
    gentleExercises: [
      'Khi vào phòng thi bị run tay: dừng lại 10 giây, thở 3 hơi thật sâu và tự nhủ "mình đang lo, và mình vẫn có thể làm từng câu dễ trước."',
      'Nếu sẵn sàng, chuẩn bị cách chia sẻ nhẹ với bố mẹ rằng mình đang cần sự nâng đỡ tinh thần, không phải để đổ lỗi.',
    ],
    companionNote:
      'Lo âu thành tích che khuất năng lực thật của học sinh. Giúp tách biệt bản sắc cá nhân khỏi kết quả thi cử, thực hành kỹ năng vừa mang lo âu vừa làm bài từng bước, và nhắc phụ huynh yêu thương không gắn điều kiện điểm số.',
    dialogueExcerpt:
      'Tuấn ôn rất kỹ nhưng thi thử tay run, đọc đề không hiểu vì nghĩ trượt là hết. Bác sĩ giải thích cơ chế não "sống còn", dạy bài tập thở 3 hơi làm từng câu một và nhấn mạnh: em lớn hơn mọi kết quả thi cử.',
  },
];

// Normalize Vietnamese text (remove diacritics, lowercase, strip punctuation) for resilient search
export function normalizeVi(text: string): string {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface RetrievalHit {
  session: PsychologySessionDoc;
  score: number;
  matchedTerms: string[];
}

export function searchPsychologyKnowledgeBase(
  query: string,
  themeHint?: string,
  topK = 3
): RetrievalHit[] {
  const combinedRaw = [query, themeHint].filter(Boolean).join(' ').trim();
  const normQuery = normalizeVi(combinedRaw);
  const rawLower = combinedRaw.toLowerCase();
  if (!normQuery) {
    return PSYCHOLOGY_KB_SESSIONS.slice(0, topK).map((session, i) => ({
      session,
      score: 1 - i * 0.1,
      matchedTerms: [],
    }));
  }

  const queryTokens = normQuery.split(' ').filter((w) => w.length >= 2);

  const scored: RetrievalHit[] = PSYCHOLOGY_KB_SESSIONS.map((session) => {
    let score = 0;
    const matchedTerms: string[] = [];

    const normTitle = normalizeVi(session.title);
    const normCore = normalizeVi(session.corePattern);
    const normNote = normalizeVi(session.companionNote);

    for (const kw of session.keywords) {
      const nkw = normalizeVi(kw);
      if (rawLower.includes(kw.toLowerCase())) {
        score += 4.5;
        matchedTerms.push(kw);
      } else if (nkw && normQuery.includes(nkw)) {
        score += 3.5;
        matchedTerms.push(kw);
      }
    }

    for (const th of session.themes) {
      const nth = normalizeVi(th);
      if (nth && normQuery.includes(nth)) {
        score += 4;
        matchedTerms.push(th);
      }
    }

    for (const em of session.emotions) {
      const nem = normalizeVi(em);
      if (nem && normQuery.includes(nem)) {
        score += 3;
        matchedTerms.push(em);
      }
    }

    for (const token of queryTokens) {
      if (normTitle.includes(token)) score += 1.2;
      if (normCore.includes(token)) score += 0.8;
      if (normNote.includes(token)) score += 0.6;
    }

    return {
      session,
      score: Math.round(score * 100) / 100,
      matchedTerms: Array.from(new Set(matchedTerms)).slice(0, 6),
    };
  });

  scored.sort((a, b) => b.score - a.score);
  const positive = scored.filter((item) => item.score > 0);
  if (positive.length > 0) {
    return positive.slice(0, topK);
  }

  // Fallback general empathy matches (Buoi 1 & Buoi 7)
  return [scored[0], scored[6] || scored[1]].slice(0, topK);
}

export function formatRetrievalResultForLLM(hits: RetrievalHit[]): string {
  if (!hits.length) {
    return 'Không tìm thấy chuyên đề cụ thể; hãy áp dụng nguyên tắc chung: Lắng nghe – Thấu hiểu – Không phán xét.';
  }
  return hits
    .map((h) => {
      const s = h.session;
      return [
        `### ${s.title} (Nhân vật mẫu: ${s.character}, ${s.grade} | Độ khớp: ${h.score})`,
        `- Tâm lý cốt lõi: ${s.corePattern}`,
        `- Cách bác sĩ diễn đạt đồng cảm trong sách:`,
        ...s.doctorStylePhrasing.map((p) => `  • "${p}"`),
        `- Gợi ý bước nhỏ nhẹ nhàng:`,
        ...s.gentleExercises.map((e) => `  • ${e}`),
        `- Ghi chú đồng hành: ${s.companionNote}`,
      ].join('\n');
    })
    .join('\n\n');
}
