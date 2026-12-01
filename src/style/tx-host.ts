import txHostCss from "./tx-host.css?inline"

/**
 * inherited typography of a component, see tx-host.css
 */
export const txHost = new CSSStyleSheet()
txHost.replaceSync(txHostCss)
