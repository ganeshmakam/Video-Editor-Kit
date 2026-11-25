/* TEMPLATE (higgsfield-motion skill). The values below are the worked Higgsfield example so the film renders out of the box;
   for a new product replace every string, the brand files in film/brand/, and the shot times if the story changes.
   Every word, name, colour and cut time in the film. Edit here, re-render; scene code reads only from CFG.
   Times are absolute seconds on the 24 fps timeline and match the reference ad's cuts (Reference-Videos/…Dd66aLqCbO6.mp4),
   except the close-up / typing cut, moved 15.17 -> 15.52 so "client." is not clipped. */
window.CFG = {
  fps: 24, dur: 75.5,
  col: {
    lime: '#D1FE17', pink1: '#DB5085', pink2: '#EA719F', pink3: '#F383AD', pinkDeep: '#C9407A',
    panel: '#272428', panel2: '#1F1D21', deep: '#141216', chat: '#1C1B20', line: 'rgba(255,255,255,.08)',
    text: '#F4F2F5', mute: '#9B979E', agent: '#2F7BFF', agent2: '#62B6FF', pill: '#1E6BFF', white: '#FFFFFF',
  },
  brand: { name: 'Higgsfield', icon: 'brand/higgsfield-icon.svg', glyph: 'brand/higgsfield-glyph-black.svg' },
  // stand-in mark for the chat app: swap brand/chat-mark.svg for an official asset only with the right to use it
  chat: { name: 'ChatGPT', mark: 'brand/chat-mark.svg', markWhite: 'brand/chat-mark-white.svg', model: 'GPT-6.1 Sol' },

  title: { line1a: 'Higgsfield', line1b: 'Extension', line2a: 'in', line2b: 'ChatGPT' },
  sidebar: ['New chat', 'Pull requests', 'Scheduled', 'Plugins', 'Explore'],
  plugins: { title: 'Plugins', sub: 'Work with ChatGPT across your favorite tools', placeholder: 'Search plugins', query: 'Higgsfield',
             result: 'Higgsfield', resultSub: 'Every best image and video model', open: 'Open plugin' },
  app: { hero: 'CREATE AND EDIT IMAGES AND VIDEOS\nRIGHT INSIDE CHATGPT', all: 'ALL GENERATIONS', explore: 'EXPLORE USECASES',
         card: 'Create images and videos directly', cardSub: 'Use plugins to create videos, design websites' },
  prompt: { text: 'Edit the commercial. fix it if needed', chips: ['paid-ads', 'Marketing', 'Computer use'] },
  agent: { locating: 'Locating footage...' },
  finder: { folder: 'CAR_FOOTAGE', fav: ['Recents', 'Applications', 'Desktop', 'Documents', 'Downloads'], loc: ['Disk 96', 'CAR_FOOTAGE'],
            tags: ['Red', 'Orange', 'Green'] },
  editor: { app: 'STILL', menu: ['File', 'Edit', 'Timeline', 'View'], project: 'Car Commercial', tc: '01:00:18:12', seq: 'Film edit v03',
            folders: ['01_tracking_shots', '02_close_ups', '03_gimbal', '04_interior', '05_cockpit', '06_b-roll', '07_clean_plates'],
            tracks: [['V3', 'Titles'], ['V2', 'B-roll'], ['V1', 'Picture'], ['A1', 'Dialogue'], ['A2', 'Music']],
            markers: ['01  OPENING', '02  THE ROAD', '03  DETAILS', '04  FINALE'] },
  chatBeats: {
    err: 'Found a continuity error.', patch: "Let's patch it with some aerial footage.", patchHi: 'with some aerial footage.',
    generating: 'Generating', file: 'Aerial_1.mp4', newFolder: '08_aerial',
    clean: 'Some shots need cleanup.', genjutsu: 'Using Higgsfield Genjutsu for a hybrid production workflow',
    genjutsuHi: 'for a hybrid production workflow',
  },
  export: { button: 'Export', fit: 'Fit', size: '1920 × 1080', master: 'Master', file: 'Car_commercial_\nfinal.mp4', done: 'Done.' },
  usage: { user: 'Rin96', plan: 'Pro', usage: 'Usage', weekly: 'Weekly limit', from: 100, to: 91, settings: 'Settings', help: 'Help', logout: 'Log out' },
  endCaption: 'HIGGSFIELD EXTENSION IS AVAILABLE NOW IN CHATGPT',

  // the edit: code shots are scenes in film/scenes; live shots are clips laid in by scripts/assemble.py (see ../edl.json)
  shots: [
    ['s01', 0.00, 2.75], ['s02', 2.75, 5.10], ['s03', 5.10, 7.17], ['s04', 7.17, 8.25], ['s05', 8.25, 10.71],
    ['L06', 10.71, 11.96], ['L07', 11.96, 12.67], ['L08', 12.67, 15.52], ['L09', 15.52, 18.17],
    ['s10', 18.17, 20.12], ['s11', 20.12, 21.17], ['s12', 21.17, 24.96], ['s13', 24.96, 27.58], ['s14', 27.58, 29.96],
    ['L15', 29.96, 33.62], ['s16', 33.62, 35.04], ['s17', 35.04, 39.21], ['s18', 39.21, 44.00], ['s19', 44.00, 45.79],
    ['s20', 45.79, 47.25], ['L21', 47.25, 49.21], ['s22', 49.21, 55.83], ['s23', 55.83, 59.92], ['s24', 59.92, 61.67],
    ['s25', 61.67, 65.00], ['L26', 65.00, 70.46], ['s27', 70.46, 73.00], ['L28', 73.00, 75.50],
  ],
  // captions on live shots, word timings from the clips' own audio (faster-whisper + level check), absolute seconds
  captions: [
    { shot: 'L07', words: [['Please', 12.16, 12.67]] },
    { shot: 'L08', words: [['edit', 12.67], ['the', 13.33], ['commercial', 13.55], ['video', 13.97], ['for', 14.49], ['my', 14.87], ['client', 15.05, 15.52]] },
    { shot: 'L09', words: [['And', 15.52], ['fix', 15.62], ['all', 15.90], ['possible', 16.26], ['issues', 16.64, 18.17]] },
    { shot: 'L26', caps: true, words: [['OH', 68.20, 69.55]] },
    { shot: 'L26', caps: true, words: [['MY', 69.60], ['CREDITS', 69.80, 70.46]] },
  ],
};
