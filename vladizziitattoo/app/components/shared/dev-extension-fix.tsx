import Script from "next/script";

// Some browser extensions (e.g. Bitdefender) add `bis_skin_checked` to every
// <div> before React hydrates, which floods dev with hydration-mismatch errors.
// Strip it as soon as it appears. Dev only; production is unaffected.
export function DevExtensionFix() {
  if (process.env.NODE_ENV !== "development") return null;
  return (
    <Script
      id="strip-extension-attrs"
      strategy="beforeInteractive"
      dangerouslySetInnerHTML={{
        __html: `(function(){var A=["bis_skin_checked","bis_register"];function c(n){if(n.nodeType!==1)return;for(var i=0;i<A.length;i++){if(n.hasAttribute&&n.hasAttribute(A[i]))n.removeAttribute(A[i]);}var q=n.querySelectorAll?n.querySelectorAll("[bis_skin_checked],[bis_register]"):[];for(var j=0;j<q.length;j++){q[j].removeAttribute("bis_skin_checked");q[j].removeAttribute("bis_register");}}new MutationObserver(function(m){for(var k=0;k<m.length;k++){var r=m[k];if(r.type==="attributes")c(r.target);else for(var l=0;l<r.addedNodes.length;l++)c(r.addedNodes[l]);}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:A});c(document.documentElement);})();`,
      }}
    />
  );
}
