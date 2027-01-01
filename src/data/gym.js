import { four } from './canteen.js';

export const gymTitle = four('健身搭子|運動夥伴|Bạn tập gym|Gym buddies');
export const coachTitle = four('约练管理|揪團管理|Quản lý buổi tập|Manage workouts');

export const gymPage = {
  slogan: four('一起出发，各练各的。|一起出發，各自享受運動。|Cùng đến phòng tập, mỗi người một nhịp.|Show up together. Train at your own pace.'),
  lead: four('在 Gym Anh Tú CS2 找个伴。新手也欢迎，想去就约一场。|一起去 Gym Anh Tú CS2，新手也歡迎。想運動就揪一場。|Hẹn nhau tại Gym Anh Tú CS2. Người mới cũng được chào đón.|Meet up at Gym Anh Tú CS2. Beginners are welcome.'),
  caption: four('动一动，睡个好觉。明天再走几步。|動一動，好好睡一覺。明天再多走幾步。|Vận động một chút, ngủ thật ngon. Ngày mai đi thêm vài bước.|Move a little, sleep well. Take a few more steps tomorrow.'),
  meet: four('三楼健身房门口见。自愿参加，入场费自理。|3 樓健身房門口見。自由參加，入場費自付。|Gặp ở cửa phòng tập tầng 3. Tự nguyện tham gia, tự trả phí vào cửa.|Meet at the gym entrance on floor 3. Join when you like and pay your own entry fee.'),
  walk: four('从俊鲜步行约 {m} 分钟|從俊鮮步行約 {m} 分鐘|Đi bộ khoảng {m} phút từ Tuân Tươi|About {m} min on foot from Tuân Tươi'),
  days: four('周一至周六|週一到週六|Thứ Hai đến thứ Bảy|Mon–Sat'),
  rest: four('周日休息|週日公休|Nghỉ Chủ nhật|Closed Sunday'),
  check: four('时间和价格以场馆当日公告为准。|時間與費用以場館當天公告為準。|Giờ mở cửa và giá theo thông báo tại phòng tập.|Check current hours and fees at the gym.'),
  details: four('场馆与实拍价目表|場館與價目表實拍|Phòng tập và ảnh bảng giá|Gym details and price board'),
  nearby: four('练完顺路去|運動後順道逛逛|Ghé qua sau buổi tập|After your workout'),
  estimate: four('从健身房出发，步行时间按地图位置估算。|從健身房出發，依地圖位置估算步行時間。|Thời gian đi bộ ước tính từ vị trí phòng tập trên bản đồ.|Walking times are estimates from the gym, based on map locations.'),
  public: four('打开健身搭子|開啟運動夥伴|Mở trang bạn tập|Open gym buddies'),
  groupCode: four('在食堂管理里生成或更换共用群码|到食堂管理產生或更換共用邀請碼|Tạo hoặc đổi mã nhóm dùng chung ở trang quản lý bếp|Manage the shared group code in the kitchen'),
};

export const gymStops = [
  { id: 'khoi-bep', icon: 'bowl',
    reason: four('晨练后吃碗热粉|晨運後吃碗熱河粉|Ăn bát phở nóng sau buổi tập sáng|A hot bowl of noodles after a morning session') },
  { id: 'happy-house-cafe', icon: 'cup',
    reason: four('和搭子坐下喝杯咖啡|和夥伴坐下來喝杯咖啡|Ngồi uống cà phê cùng bạn tập|Catch up over coffee') },
  { id: 'bach-hoa-xanh-nui-deo', icon: 'bag',
    reason: four('顺路买水果和酸奶|順路買水果和優格|Mua trái cây và sữa chua trên đường về|Pick up fruit and yogurt for later') },
];

export const gymLabels = {
  loading: four('正在查看约练…|正在讀取揪團資訊…|Đang tải lịch tập…|Checking workouts…'),
  heading: four('一起去健身|相約去運動|Cùng đi tập|Train together'),
  private: four('约练时间仅群内可见。和周末食堂共用邀请码和昵称。|揪團時間限群組成員查看。和週末食堂共用邀請碼與暱稱。|Chỉ thành viên xem được lịch. Dùng cùng mã mời và biệt danh với bếp cuối tuần.|Only group members can see times. Use your weekend kitchen code and nickname.'),
  privacy: four('报名后，组织者和同场伙伴能看到你的昵称。请用原浏览器管理报名。|報名後，主辦人和同場夥伴可看到你的暱稱。請用原瀏覽器管理報名。|Sau khi tham gia, người tổ chức và bạn cùng buổi thấy biệt danh của bạn. Dùng trình duyệt này để quản lý đăng ký.|The organizer and others in your session can see your nickname. Manage bookings in this browser.'),
  empty: four('暂时没有约练。下次发布后，来这里挑时间。|目前沒有揪團。下次公告後再來挑時段。|Chưa có buổi tập nào. Quay lại khi có lịch mới nhé.|No meetups yet. Check back when the next one is posted.'),
  join: four('我也去|我也要去|Tôi tham gia|Count me in'),
  withdraw: four('退出这场|取消這場報名|Rút khỏi buổi này|Leave session'),
  withdrawConfirm: four('确定退出这场约练？|確定取消這場報名？|Rút khỏi buổi tập này?|Leave this workout?'),
  joined: four('已参加|已參加|Đã tham gia|You’re in'),
  count: four('报名人数|報名人數|Số người đăng ký|Signed up'),
  started: four('进行中|進行中|Đang tập|In progress'),
  teammates: four('同场搭子|同場夥伴|Bạn cùng buổi|Training together'),
  past: four('请选择还没开始的时间。|請選擇尚未開始的時段。|Chọn giờ bắt đầu trong tương lai.|Choose a future start time.'),
  sunday: four('场馆周日休息，请换一天。|場館週日公休，請改選其他日期。|Phòng tập nghỉ Chủ nhật. Chọn ngày khác nhé.|The gym closes on Sundays. Choose another day.'),
  hoursError: four('请把整场约练安排在上午或下午的开放时段内。|請將整場活動排在上午或下午的開放時段內。|Chọn trọn buổi tập trong một khung giờ mở cửa.|Choose a session entirely within one opening period.'),
  overlap: four('这个时段已有约练。请刷新查看或换个时段。|此時段已有揪團。請重新整理或換個時段。|Đã có buổi tập trùng giờ. Tải lại hoặc chọn giờ khác.|There’s already a workout at this time. Refresh or choose another slot.'),
  invalid: four('请核对日期，结束时间要晚于开始时间。|請核對日期，結束時間需晚於開始時間。|Kiểm tra ngày và chọn giờ kết thúc sau giờ bắt đầu.|Check the date. End time must be later than start time.'),
  preview: four('这是预览页。约练和报名只在正式站开放。|這是預覽頁。揪團和報名僅在正式網站開放。|Đây là bản xem trước. Chỉ xem lịch và đăng ký trên trang chính thức.|This is a preview. View and join workouts on the live site.'),
  unavailable: four('暂时无法读取约练，稍后再试。|暫時無法讀取揪團資訊，請稍後再試。|Chưa tải được lịch tập. Hãy thử lại sau.|Workouts are unavailable right now. Try again later.'),
};

export const gymAdmin = {
  create: four('发布约练|發起揪團|Tạo buổi tập|Post a workout'),
  date: four('日期|日期|Ngày tập|Date'),
  start: four('开始|開始|Bắt đầu|Start'),
  end: four('结束|結束|Kết thúc|End'),
  upcoming: four('已发布的约练|已發布的揪團|Lịch đã đăng|Posted workouts'),
  cancel: four('取消这场|取消這場活動|Hủy buổi này|Cancel session'),
  confirm: four('向群内发布这场约练？|要在群組內公布這場活動嗎？|Đăng buổi tập này cho nhóm?|Post this workout for the group?'),
  warn: four('取消后不能恢复，群内会看到已取消。请先通知已报名的人。|取消後無法復原，群組會看到已取消。請先通知已報名的夥伴。|Không thể hoàn tác. Nhóm sẽ thấy trạng thái đã hủy. Hãy báo trước cho những người đã đăng ký.|This can’t be undone. The group will see the cancellation. Please notify those who joined first.'),
  empty: four('还没有约练，选好时间再发布。|尚無揪團，選好時段再發布。|Chưa có lịch. Chọn giờ rồi đăng buổi tập.|No meetups yet. Pick a time to post one.'),
  explain: four('只向群内发布，报名人数不含发起人。改时间请先取消原场次。|僅在群組內公布，人數不含發起人。改時間請先取消原場次。|Chỉ nhóm thấy lịch. Số đăng ký không tính người tổ chức. Hủy lịch cũ trước khi đổi giờ.|Visible only to the group. Counts exclude the organizer. To reschedule, cancel the original first.'),
};
