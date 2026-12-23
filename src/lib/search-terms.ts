/**
 * Extra words people use when they search, so "speakers" finds PA gear and "booth" finds the CDJ bundles.
 * Product names, categories and summaries are indexed automatically; these only add vocabulary.
 */
import type { CollectionId } from '../data/site';

export const COLLECTION_TERMS: Record<CollectionId, string> = {
  'dj-equipment': 'dj gear decks booth club setup',
  'pro-audio': 'sound audio pro audio',
  'lighting-and-effects': 'lights lighting effects fx atmosphere',
  accessories: 'accessories extras add-ons',
};

export const PRODUCT_TERMS: Record<string, string> = {
  'pioneer-cdj-3000-djm-a9-bundle': 'booth full setup club standard rider two decks 2 cdjs package combo',
  'pioneer-cdj-3000-x4-djm-a9-bundle': 'booth full setup club standard rider four decks 4 cdjs b2b back to back package combo',
  'pioneer-cdj-3000-djm-v10-bundle': 'booth full setup club rider two decks 2 cdjs package combo six channel',
  'cdj-3000': 'cdj player deck decks media player usb rekordbox',
  'pioneer-djm-a9': 'mixer dj mixer four channel',
  'pioneer-djm-v10-mixer': 'mixer dj mixer six channel',
  'pioneer-xdj-az': 'all in one standalone controller system',
  'pioneer-xdj-rx3': 'all in one standalone controller system',
  'pioneer-ddj-flx4': 'controller beginner serato rekordbox laptop',
  'pioneer-plx1000': 'turntable turntables vinyl record player scratch',
  'pioneer-dj-750': 'mixer dj mixer four channel',
  'akai-apc-40': 'ableton controller midi live performance',
  'evolve-50m-portable-speaker-system': 'speaker speakers column array portable pa sound system',
  'jbl-eon710-pair': 'speakers speaker pair pa sound system tops',
  'jbl-eon710-10-powered-speaker': 'speaker pa sound system top',
  'jbl-eon712-12-powered-speaker': 'speaker pa sound system top',
  'k8-speaker': 'speaker pa sound system top qsc',
  'electro-voice-elx-200': 'subwoofer sub bass ev',
  'm-audio-bx8': 'monitors booth monitor studio monitors speakers',
  'behringer-flow-8-mixer': 'mixer audio mixer sound board mic mixer',
  'phoenix-pro-2-channel-wireless-mic-package': 'wireless mic mics microphone microphones phenyx speech toast',
  'shure-sm58-microphone': 'mic mics microphone wired vocal speech toast',
  'radial-engineering-lx-2-line-spliter-direct-box': 'di box splitter direct box line splitter',
  'shehds-3w-ilda-laser': 'laser lasers lights lighting show',
  'rockville-rockhaze-700-hazer': 'haze hazer fog smoke machine atmosphere',
  '6-standard-dj-tabe': 'table dj table booth table eight foot 8x4 stage deck professional riser',
  'liquid-stands-dj-table': 'table dj table facade booth stand',
  'pa-speaker-stand': 'stand stands tripod speaker stand pole',
  'xlr-cable': 'cable cables xlr mic cable lead',
  'pioneer-cdj-3000-x4-djm-v10-bundle': 'booth full setup club rider four decks 4 cdjs b2b back to back package combo six channel',
  'mackie-profx12v3-mixer': 'mixer audio mixer sound board band mixer mic mixer 12 channel usb',
  'alphatheta-rmx-ignite': 'effects fx remix station sampler effector rmx ignite rmx1000 successor',
  'pioneer-rmx1000': 'effects fx remix station rmx 1000',
  'pioneer-djs-1000': 'sampler drum machine pads sequencer',
  'rockville-rtbl4-60-table': 'table dj table folding table portable five foot 60 inch',
  'prox-dj-portable-z-table-mk2': 'table dj table stand z table portable workstation',
  'gator-frameworks-lift-assisted-speaker-poles-pair': 'pole poles speaker pole sub pole lift',
  'electro-voice-nd76-mic': 'mic mics microphone wired vocal speech toast ev',
  'netgear-m4250-10g2xf-poe-network-switch': 'switch network switch pro dj link ethernet hub link',
  'electro-voice-elx-200-12-powered-speaker-pair': 'speakers speaker pair pa sound system tops ev',
  'electro-voice-elx-200-18-powered-sub-speaker-pair': 'subwoofers subs sub pair bass ev',
  '1-4-trs-cable': 'cable cables quarter inch trs jack lead',
};

/** Shown when someone opens search before typing. */
export const POPULAR = [
  'pioneer-cdj-3000-djm-a9-bundle',
  'cdj-3000',
  'pioneer-djm-a9',
  'jbl-eon712-12-powered-speaker',
  'phoenix-pro-2-channel-wireless-mic-package',
];
