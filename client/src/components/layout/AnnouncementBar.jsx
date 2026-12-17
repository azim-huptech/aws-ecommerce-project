export default function AnnouncementBar() {
  return (
    <div className="bg-brand-leaf text-white text-xs sm:text-sm">
      <div className="container-x py-2 flex items-center justify-center gap-6 text-center">
        <span>Free shipping on orders above ₹499</span>
        <span className="hidden sm:inline">·</span>
        <span className="hidden sm:inline">Use code <b>WELCOME10</b> for 10% off</span>
      </div>
    </div>
  );
}
