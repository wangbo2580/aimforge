import NativeAdSlot from '@/components/ads/NativeAdSlot';

export default function CommandsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <div className="px-4 pb-12">
        <NativeAdSlot />
      </div>
    </>
  );
}
