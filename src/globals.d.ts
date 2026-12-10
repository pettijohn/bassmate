/* Ambient augmentations for browser globals used by the app. */

interface Window {
  webkitAudioContext?: typeof AudioContext;
  __bmMetroBound?: boolean;
  __bmTransportBound?: boolean;
  __bmAfterPrint?: boolean;
}