import { four } from './canteen.js';

export const memories = {
  ai: four('宣传图 · AI 生成|宣傳圖 · AI 生成|Ảnh giới thiệu · tạo bằng AI|Preview · AI-generated'),
  licensed: four('宣传图 · 获准转载|宣傳圖 · 已獲授權|Ảnh giới thiệu · có phép|Preview · licensed'),
  real: four('本餐实拍|本餐實拍|Ảnh thực tế bữa ăn|Photo from the meal'),
  enlarge: four('看大图|放大照片|Xem ảnh lớn|Enlarge photo'),
  unavailablePhoto: four('照片暂时无法显示，请刷新。|照片暫時無法顯示，請重新整理。|Tạm thời không xem được ảnh. Hãy tải lại.|Photo unavailable. Try refreshing.'),
  likes: four('人点赞|人按讚|lượt thích|likes'),
  feedback: four('餐后建议|餐後建議|Góp ý sau bữa ăn|Meal feedback'),
  date: four('用餐日期|用餐日期|Ngày dùng bữa|Meal date'),
  browse: four('按日期回顾|依日期回顧|Xem lại theo ngày|Browse past meals'),
  findDate: four('查看这天|查看當天|Xem ngày này|View date'),
  weekendOnly: four('请选择今天或以前的周六、周日。|請選今天或之前的週六、週日。|Chọn thứ Bảy hoặc Chủ nhật không muộn hơn hôm nay.|Choose a Saturday or Sunday up to today.'),
};

export const archiveLabels = {
  recap: four('用餐回顾|用餐回顧|Bữa ăn đã qua|Past meals'),
  recorded: four('实际菜名|實際菜色|Món đã phục vụ|Dishes served'),
  emptyRecap: four('这天还没有确认过的餐食。|當天尚無確認的餐點。|Ngày này chưa có bữa ăn được xác nhận.|No confirmed meals on this date yet.'),
  copyDay: four('复制这天的链接|複製當天連結|Sao chép liên kết ngày này|Copy day link'),
  copiedDay: four('已复制链接|已複製連結|Đã sao chép|Link copied'),
  like: four('点赞|按讚|Thích|Like'),
  unlike: four('取消点赞|收回讚|Bỏ thích|Unlike'),
  review: four('写建议|寫建議|Gửi góp ý|Leave feedback'),
  revise: four('修改建议|修改建議|Sửa góp ý|Edit feedback'),
  prompt: four('哪道菜好吃？下次想怎么改？|哪道菜好吃？下次希望怎麼調整？|Bạn thích món nào? Lần sau nên thay đổi gì?|Which dish did you enjoy? What could we change next time?'),
  forCook: four('只有你和组织者能看。清空后保存可撤回建议。|只有你和主辦人看得到。清空後儲存即可撤回建議。|Chỉ bạn và người tổ chức thấy. Xóa nội dung và lưu để rút góp ý.|Only you and the organizer can read this. Clear and save to remove it.'),
};

export const photoLabels = {
  photos: four('管理当天照片|管理當天照片|Quản lý ảnh trong ngày|Manage day’s photos'),
  choose: four('选照片|選擇照片|Chọn ảnh|Choose photo'),
  replace: four('换照片|更換照片|Thay ảnh|Replace photo'),
  upload: four('确认公开所选照片|確認公開選取的照片|Công khai ảnh đã chọn|Publish selected photos'),
  removePhoto: four('撤下照片|移除照片|Gỡ ảnh|Remove photo'),
  removeWarning: four('确认撤下？站内原图及其链接将失效。|確定移除？站內原圖與連結會失效。|Gỡ ảnh? Ảnh trên trang và liên kết sẽ không còn hiệu lực.|Remove this photo and invalidate its link?'),
  how: four('每餐一张，可一次选好当天几餐。用餐时段结束后可传实拍。保存成功会替换这餐原图，其他餐不变。|每餐一張，可一次選好當天多餐。用餐時段結束後可上傳實拍。儲存成功會取代這餐的原圖，其他餐不受影響。|Mỗi bữa một ảnh. Có thể chọn cho nhiều bữa cùng ngày. Hết giờ ăn mới đăng ảnh thực tế. Lưu thành công sẽ thay ảnh cũ của riêng bữa đó.|Choose one photo per meal, for one or several meals today. Upload real photos after each meal ends. A successful upload replaces only that meal’s picture.'),
  small: four('手机会先压缩并去除拍摄信息，上传每张不超过 300 KB。|手機會先壓縮並移除拍攝資訊，每張上傳不超過 300 KB。|Điện thoại nén ảnh và xóa dữ liệu máy ảnh trước khi tải lên. Tối đa 300 KB mỗi ảnh.|Your device compresses photos and removes camera metadata before uploading. Up to 300 KB each.'),
  before: four('宣传图来源|宣傳圖來源|Nguồn ảnh giới thiệu|Preview source'),
  credit: four('公开署名和授权来源|公開署名及授權來源|Ghi công và nguồn cấp phép công khai|Public credit and license source'),
  after: four('实拍请核对上方实际菜名，有变动先改菜单。|上傳實拍前，請先核對並更新實際菜色。|Trước khi đăng ảnh thực tế, hãy kiểm tra và sửa tên món nếu cần.|Check the dishes above and correct the menu before posting a real photo.'),
  rights: four('我确认这张图可以公开，无可识别的人脸、地址、票据或群码。|我確認這張照片可公開，沒有可辨識的臉孔、地址、單據或群組邀請碼。|Tôi có quyền công khai ảnh này. Không lộ mặt, địa chỉ, hóa đơn hay mã mời.|I can publish this image. It shows no identifiable faces, addresses, receipts or group codes.'),
  fileError: four('无法处理这张图，请选 24 MB 内的 JPEG、PNG 或 WebP。|無法處理這張圖，請選 24 MB 以內的 JPEG、PNG 或 WebP。|Không xử lý được. Chọn JPEG, PNG hoặc WebP dưới 24 MB.|Could not process this file. Choose a JPEG, PNG or WebP up to 24 MB.'),
  badPhoto: four('图片格式或大小不合适，原图未替换。|圖片格式或大小不符，未取代原圖。|Định dạng hoặc kích thước không hợp lệ. Ảnh cũ còn nguyên.|Invalid image or size. The previous photo is unchanged.'),
  storage: four('照片空间不足，原图未替换。|照片空間不足，未取代原圖。|Không đủ chỗ lưu, ảnh cũ còn nguyên.|Photo storage is full. The previous photo is unchanged.'),
  preparing: four('正在处理照片…|正在處理照片…|Đang xử lý ảnh…|Processing photo…'),
  uploading: four('正在上传…|正在上傳…|Đang tải lên…|Uploading…'),
  expiredPhoto: four('宣传已结束，仅后台可见|宣傳已結束，僅後台可見|Hết quảng bá, chỉ quản trị viên thấy|Preview ended, visible to organizer only'),
};
