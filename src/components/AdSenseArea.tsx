import {useEffect} from "react";
import GlassCard from "./GlassCard.tsx";

function AdSenseArea() {
  useEffect(() => {
    // @ts-expect-error ignore adsense error
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }, []);

  return (
    <GlassCard>
      <h2 className="text-center text-gray-600 text-lg font-bold">-&nbsp;スポンサーリンク&nbsp;-</h2>
      <ins className="adsbygoogle"
           style={{display: 'block'}}
           data-ad-client={import.meta.env.VITE_ADSENSE_CLIENT_ID}
           data-ad-slot={import.meta.env.VITE_ADSENSE_SLOT_ID}
           data-ad-format="rectangle"
           data-full-width-responsive="false"></ins>
    </GlassCard>
  )
}

export default AdSenseArea;
