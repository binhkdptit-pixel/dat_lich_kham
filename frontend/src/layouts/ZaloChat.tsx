// Nút chat Zalo: bấm mở cuộc trò chuyện với phòng khám trên Zalo.
const ZALO_URL = "https://zalo.me/0961578323";

export default function ZaloChat() {
  return (
    <a
      className="zalo-chat"
      href={ZALO_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat với phòng khám qua Zalo"
    >
      <span className="zalo-chat-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="20" height="20">
          <path
            fill="currentColor"
            d="M12 3C6.48 3 2 6.92 2 11.75c0 2.64 1.36 5 3.5 6.6V22l3.2-1.76c1.04.28 2.14.43 3.3.43 5.52 0 10-3.92 10-8.75S17.52 3 12 3z"
          />
        </svg>
      </span>
      <span className="zalo-chat-text">Chat Zalo</span>
    </a>
  );
}