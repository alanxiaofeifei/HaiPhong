import { coachTitle } from '../src/data/gym.js';
import { manager } from '../src/data/participation.js';

const labels = {
  'zh-CN': {
    title: '管理留言', copy: '复制本周留言', help: '复制最近 7 天未处理的留言。省略昵称，电话和邮箱已打码。分享前请再检查个人信息。',
    suggestion: '建议', correction: '纠错', new: '推荐新店', praise: '夸一下',
    handle: '标记已处理', handled: '已处理', remove: '删除', confirm: '确认删除这条留言？删除后无法恢复。',
    empty: '还没有留言。', noWeek: '最近 7 天没有待处理的留言。', copied: '已复制', manual: '请手动复制下方内容。',
    loading: '读取中…', failed: '操作未完成，请刷新并检查登录状态。', more: '查看更多',
  },
  'zh-TW': {
    title: '管理留言', copy: '複製本週留言', help: '複製最近 7 天尚未處理的留言。省略暱稱，電話和電子郵件已遮蔽。分享前請再確認有無個資。',
    suggestion: '建議', correction: '回報錯誤', new: '推薦新店', praise: '給個讚',
    handle: '標示為已處理', handled: '已處理', remove: '刪除', confirm: '確定要刪除這則留言嗎？刪除後無法復原。',
    empty: '目前沒有留言。', noWeek: '最近 7 天沒有待處理的留言。', copied: '已複製', manual: '請手動複製下方內容。',
    loading: '讀取中…', failed: '操作未完成，請重新整理並確認登入狀態。', more: '查看更多',
  },
  vi: {
    title: 'Quản lý góp ý', copy: 'Sao chép góp ý trong tuần', help: 'Sao chép góp ý chưa xử lý trong 7 ngày qua, bỏ biệt danh và ẩn số điện thoại, email. Hãy kiểm tra lại thông tin cá nhân trước khi chia sẻ.',
    suggestion: 'Góp ý', correction: 'Báo lỗi', new: 'Gợi ý quán mới', praise: 'Khen ngợi',
    handle: 'Đánh dấu đã xử lý', handled: 'Đã xử lý', remove: 'Xóa', confirm: 'Xóa góp ý này? Bạn không thể khôi phục sau khi xóa.',
    empty: 'Chưa có góp ý nào.', noWeek: 'Không còn góp ý nào cần xử lý trong 7 ngày qua.', copied: 'Đã sao chép', manual: 'Vui lòng sao chép nội dung bên dưới.',
    loading: 'Đang tải…', failed: 'Chưa hoàn tất. Hãy tải lại và kiểm tra đăng nhập.', more: 'Xem thêm',
  },
  en: {
    title: 'Manage feedback', copy: 'Copy this week’s feedback', help: 'Copies open feedback from the last 7 days. Nicknames are omitted and phone numbers and email addresses are masked. Check for personal details before sharing.',
    suggestion: 'Suggestion', correction: 'Correction', new: 'New place', praise: 'Compliment',
    handle: 'Mark as handled', handled: 'Handled', remove: 'Delete', confirm: 'Permanently delete this message?',
    empty: 'No feedback yet.', noWeek: 'No open feedback from the last 7 days.', copied: 'Copied', manual: 'Copy the text below.',
    loading: 'Loading…', failed: 'Could not complete this action. Refresh and check your sign-in.', more: 'Load more',
  },
};

export function adminPage(language) {
  // 页面只插入固定翻译。访客内容由受保护的接口返回，浏览器只以文字呈现。
  const lang = Object.hasOwn(labels, language) ? language : 'zh-CN';
  const t = labels[lang];
  const nonce = crypto.randomUUID();
  return new Response(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${t.title}</title>
    <style nonce="${nonce}">
      :root{color-scheme:light dark;--paper:light-dark(#fcfdfb,#1d2922);--accent:light-dark(#34614c,#a7d4b5);--line:light-dark(#d9dfda,#3a4a40)}
      body{font:1rem/1.6 system-ui;color:light-dark(#212b28,#e2e9e4);background:light-dark(#f6f7f4,#151d19);max-width:46rem;margin:auto;padding:1.5rem 1rem}
      h1{font:600 1.65rem/1.4 serif}
      a,small{color:var(--accent)}
      nav,footer{display:flex;gap:.75rem;flex-wrap:wrap;align-items:center}
      button,article,textarea{padding:1rem;border-radius:.8rem;background:var(--paper);color:inherit;border:1px solid var(--line);font:inherit}
      article{margin:1rem 0;overflow-wrap:anywhere}
      article p{white-space:pre-wrap}
      button{cursor:pointer;padding:.55rem .9rem}
      #copy,button:hover{background:var(--accent);color:var(--paper)}
      button:disabled{opacity:.5;cursor:wait}
      textarea{width:100%;box-sizing:border-box}
    </style>
  </head><body>
    <nav><a href="?lang=zh-CN">简体</a><a href="?lang=zh-TW">繁體</a><a href="?lang=vi">VN</a><a href="?lang=en">EN</a></nav>
    <nav>
      <a href="/admin/canteen/?lang=${lang}">${manager.title[lang]} →</a>
      <a href="/admin/gym/?lang=${lang}">${coachTitle[lang]} →</a>
    </nav>
    <h1>${t.title}</h1>
    <button id="copy">${t.copy}</button>
    <p>${t.help}</p>
    <p role="status">${t.loading}</p>
    <textarea readonly hidden rows="6" aria-label="${t.manual}"></textarea>
    <main></main><button id="more" hidden>${t.more}</button>
    <script nonce="${nonce}" type="application/json" id="labels">${JSON.stringify(t)}</script>
    <script defer src="/admin/client.js"></script>
  </body></html>`, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'Content-Security-Policy': `default-src 'none'; script-src 'self' 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`,
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
      'Referrer-Policy': 'no-referrer',
    },
  });
}
