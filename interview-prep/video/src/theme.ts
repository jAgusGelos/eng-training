export const theme = {
  bg: '#080B11',
  bgPanel: '#0F141E',
  bgPanelSoft: '#121824',
  border: '#1E2836',
  text: '#EEF2F8',
  textSoft: '#A9B4C4',
  textDim: '#697588',
  code: {
    plain: '#D7DDE8',
    comment: '#5A6678',
    string: '#9FE07A',
    number: '#E5A96B',
    keyword: '#C792EA',
    type: '#F0C674',
    func: '#69B4F5',
    punct: '#8896A8',
  },
} as const;

export const W = 1920;
export const H = 1080;
export const FPS = 30;

/** Rough fit: shrink type when a question has a lot of copy. */
export const fitSize = (len: number, base: number, min: number, per = 90) =>
  Math.max(min, base - Math.floor(len / per) * 2);
