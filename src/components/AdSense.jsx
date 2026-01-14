import React from 'react';

/**
 * AdSense Placeholder Component
 * This component marks where AdSense ads will be placed after approval.
 * Replace the placeholder content with actual AdSense code once approved.
 * 
 * AdSense Best Practices:
 * - Place ads above the fold, in sidebar, between content
 * - Use responsive ad units
 * - Don't place ads on pages with little/no content
 * - Maintain good user experience
 */

const AdSense = ({ slot = 'auto', format = 'auto', responsive = true, style = {} }) => {
  // After AdSense approval, replace this with:
  // <ins className="adsbygoogle"
  //      style={{display:'block', ...style}}
  //      data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
  //      data-ad-slot={slot}
  //      data-ad-format={format}
  //      data-full-width-responsive={responsive ? "true" : "false"}>
  // </ins>
  
  return (
    <aside 
      className="bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-xl p-6 my-4" 
      style={style}
      aria-label="Advertisement"
    >
      <div className="text-center space-y-2">
        <p className="text-xs text-zinc-600 uppercase tracking-widest font-bold">Advertisement</p>
        <div className="text-zinc-700 text-sm">
          Ad Space - Insert AdSense code here after approval
        </div>
      </div>
    </aside>
  );
};

export default AdSense;
