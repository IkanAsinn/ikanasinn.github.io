/* ==========================================================================
   projects.js: what the project window shows.
   shots: file in assets/work/, size, alt text, caption. film: assets/film/v1/.
   ========================================================================== */
(function () {
  'use strict';

  var wide = [1440, 900], tall = [1236, 2745], land = [2745, 1236];
  function shot(src, size, alt, caption) {
    return { src: 'assets/work/' + src + '.webp', w: size[0], h: size[1], alt: alt, caption: caption };
  }

  window.PROJECTS = {
    waypost: {
      title: 'Waypost',
      kind: 'Guard patrols and field records',
      film: 'waypost',
      summary: [
        'Waypost has two halves. Guards carry the field app: they check in, walk a route, scan each checkpoint and photograph what they find. Supervisors watch the same day arrive on a dashboard.',
        'The hard part is that guards often have no signal. Every action is saved on the phone first and sent later, in order, so a dead zone never costs anyone a record. Names, sites and photos shown here are sample data.'
      ],
      features: [
        'Each field action writes its new state, its outbox entry and its history in one IndexedDB transaction, before any network call.',
        'Sync sends the oldest record first and backs off from 5 seconds to 5 minutes. A rejected record only holds up its own session.',
        'QR scanning works offline, with the browser’s own detector or a WebAssembly reader kept in the service worker cache.',
        'Evidence photos get the time, position, name and subject burnt in before they are saved.',
        'The dashboard refreshes itself over server-sent events and reconnects when the line drops.',
        'Records export to Excel for up to 93 days, in English or Indonesian.'
      ],
      stack: ['React 19', 'TypeScript', 'TanStack Query', 'Zustand', 'IndexedDB', 'Leaflet', 'PWA'],
      shots: [
        shot('waypost-dashboard', [2880, 1800], 'Admin dashboard with on-duty, check-in, patrol and asset totals above a live feed and a list of patrol issues', 'The day at a glance. New field records arrive in the feed without a refresh.'),
        shot('waypost-patrol', [2880, 1800], 'Patrol scan detail with an evidence photo of a fuel tank beside a map of the checkpoint radius, and the scan’s time, distance and severity', 'Every scan carries its proof: photo, position, distance and what the guard found.'),
        shot('waypost-rounds', [2880, 1800], 'Detail of a completed patrol round listing seven checkpoints with scan time, distance and one typed-code flag', 'A round, checkpoint by checkpoint. Codes typed by hand get flagged.'),
        shot('waypost-sites', [2880, 1800], 'Site editor with a street map and a 150 metre check-in radius around a building', 'Drag the handle to set how close counts as on site.'),
        shot('waypost-field-home', [1236, 2676], 'Field app home screen showing an on-duty timer, the current shift and the next patrol checkpoint', 'The guard’s home screen: time on duty, the shift and the next checkpoint.'),
        shot('waypost-field-patrol', [1236, 2676], 'Field app patrol screen in offline mode with five of seven checkpoints scanned and the sixth highlighted', 'No signal, and the round carries on. Scans wait on the phone.'),
        shot('waypost-field-history', [1236, 2676], 'Field app history with records waiting to send marked Saved on phone above a record marked Sent', 'Each record says where it is: still on the phone, or sent.')
      ]
    },

    xpense: {
      title: 'Xpense',
      film: 'xpense',
      kind: 'Expense tracker for Rupiah',
      summary: [
        'Send the Telegram bot a photo of a receipt and it answers with an itemised draft. One tap saves it. Xpense also splits bills, watches budgets and answers questions about the month, all without opening the app.',
        'Behind it sit a Nuxt front end, a .NET 10 API and PostgreSQL.'
      ],
      features: [
        'The Telegram assistant is a tool-calling agent. It can propose an expense, a split or a budget, but only a button press writes anything.',
        'When a receipt’s items don’t add up to the recorded amount, the draft names the gap and leaves the numbers alone.',
        'Split a receipt line by line, equally or by fixed amounts, and share it through a read-only link that needs no account.',
        'Bitcoin, gold and dollars are tracked at market price, apart from spending.',
        'Whether a recurring bill is paid comes from the expenses themselves, so fixing a payment fixes the bill.',
        'PDF reports render in a background queue and tell the browser when they are ready.'
      ],
      stack: ['Nuxt 4', 'Vue 3', '.NET 10', 'PostgreSQL', 'Dapper', 'Hangfire', 'OIDC'],
      live: 'https://xpense.apps.ikanasinn.com',
      shots: [
        shot('xpense-dashboard', wide, 'Xpense dashboard showing the monthly total, income and expense summary, and category and funding-source breakdowns', 'The month in one page, by category and by where the money came from.'),
        shot('xpense-telegram', [2400, 1500], 'Telegram chat with the Xpense bot: a receipt photo answered by an itemised confirm card with Save and Cancel buttons', 'A receipt photo in, a draft to confirm out.'),
        shot('xpense-telegram-split', [2400, 1500], 'Xpense bot split summary in Telegram: three people, each with their items, subtotal, share of the tax and total, above Confirm split and Cancel buttons', 'Splitting a bill three ways, with tax shared by what each person ordered.'),
        shot('xpense-drafts', wide, 'Xpense pending draft from a Telegram receipt, open for review with category, funding source, amount, date and itemised lines', 'Review a scanned receipt before it counts.'),
        shot('xpense-expenses', wide, 'Xpense expenses ledger for the month with totals and split amounts', 'The ledger. Split expenses show only your own share.'),
        shot('xpense-investments', [1905, 891], 'Xpense investments page with a Bitcoin market price chart in Rupiah over three months and toggles for Ethereum, US dollar and gold', 'Money set aside, valued at today’s market price.'),
        shot('xpense-recurring', wide, 'Xpense recurring bills list showing due dates and paid status', 'Bills that come back every month, and which ones are still due.'),
        shot('xpense-reports', wide, 'Xpense report page with a date range, summary totals and generated PDF jobs', 'Reports for any range, exported to PDF.')
      ]
    },

    specforge: {
      title: 'SpecForge',
      film: 'specforge',
      kind: 'From one-line idea to a spec an agent can build',
      summary: [
        'Coding agents do poor work with vague instructions. SpecForge interviews you first, one question at a time, and won’t accept “fast” or “scalable” as a requirement.',
        'When the answers are solid it writes a numbered PRD, cuts it into tasks and hands them to an agent, then tracks what the agent claims and finishes.'
      ],
      features: [
        'The interviewer covers users, scope, data and failure cases, and only closes once each one is settled.',
        'The planner turns the PRD into tasks with acceptance criteria, dependencies and estimates.',
        'An agent pulls the next task with a project token, claims it and reports back as it goes.',
        'People sign in with encrypted session cookies. Machines use separate tokens that can be revoked per project.',
        'It ships with an MCP server, so an agent can use tools in place of raw HTTP.'
      ],
      stack: ['Next.js 15', 'React 19', 'TypeScript', 'PostgreSQL', 'Drizzle', 'Tailwind', 'OIDC'],
      live: 'https://specforge.apps.ikanasinn.com',
      shots: [
        shot('specforge-interview', wide, 'SpecForge interview tab showing the interviewer asking one question at a time with suggested answers', 'The interview. One question at a time, with answers you can pick.'),
        shot('specforge-prd', wide, 'SpecForge PRD tab showing a numbered product requirements document', 'The PRD it writes, numbered so tasks can point at it.'),
        shot('specforge-tasks', wide, 'SpecForge tasks board listing planned tasks with statuses, priorities and acceptance criteria', 'Tasks an agent can claim, in dependency order.'),
        shot('specforge-harness', wide, 'SpecForge harness tab with token creation and a copyable agent prompt block', 'A token and a prompt, ready to paste into an agent.'),
        shot('specforge-landing', wide, 'SpecForge landing page with the headline your idea survives the interview, or it gets fixed first', 'The front page.')
      ]
    },

    removebg: {
      title: 'RemoveBG',
      film: 'removebg',
      kind: 'Background remover that never uploads your photo',
      summary: [
        'Most background removers send your photo to a server. This one runs the model in your browser, so the photo stays on your device. It’s free, with no account and no watermark.',
        'A small model gives you a cutout quickly, then a larger one replaces it if your device can run it. A test checks that no request the app makes ever carries a body.'
      ],
      features: [
        'A 4.6 MB U²-Net model answers first. The 179 MB IS-Net model takes over when the device passes a capability check.',
        'The model runs in a Web Worker on WebGPU, or on WebAssembly where WebGPU is missing.',
        'Erase and restore brushes, edge softness, crop, and full undo and redo.',
        'Batches of up to 20 photos download as one ZIP.',
        'It opens iPhone HEIC photos and exports PNG or WebP at full resolution.'
      ],
      stack: ['React 19', 'TypeScript', 'ONNX Runtime Web', 'Web Workers', 'Playwright'],
      live: 'https://removebg.apps.ikanasinn.com',
      code: 'https://github.com/IkanAsinn/RemoveBG-UI',
      shots: [
        shot('removebg-cutout', wide, 'RemoveBG editor with a beagle cut out onto a transparent checkerboard, and brush, edge, crop, background and export tools in a side panel', 'The cutout, with brushes for the bits the model missed.'),
        shot('removebg-templates', wide, 'RemoveBG editor placing a red sneaker on a soft beige studio template, with template thumbnails in the background panel', 'Put the subject on a colour, a gradient or a ready-made scene.'),
        shot('removebg-batch', wide, 'RemoveBG batch screen listing four photos, each marked Done, with a Download ZIP button', 'Up to 20 photos in one go.'),
        shot('removebg-start', wide, 'RemoveBG start screen with an upload button, a drop zone, a paste option and a note that photos are processed on the device', 'Upload, drop or paste to start.')
      ]
    },

    whiteboard: {
      title: 'Whiteboard',
      film: 'whiteboard',
      kind: 'Infinite canvas for diagrams',
      summary: [
        'A board for brainstorming and architecture diagrams that keeps your files on your own disk. Draw a rough circle and it becomes a clean one, at the size and angle you drew it.',
        'The server never sees a board. Work saves itself in the browser, and saved boards are ordinary files.'
      ],
      features: [
        'Hand-drawn circles, boxes, triangles, diamonds and lines snap to clean shapes. Handwriting stays as ink.',
        'Nearly 3,000 icons are built in: 644 from Azure, 270 from SAP and 2,066 tech logos.',
        'The pen follows stylus pressure, and the eraser end of a stylus works too.',
        'The laser pointer leaves a fading trail for presenting.',
        'On Chromium browsers, Ctrl+S writes straight back to the same file.'
      ],
      stack: ['React 19', 'TypeScript', 'Canvas 2D', 'Zustand', 'perfect-freehand'],
      live: 'https://whiteboard.apps.ikanasinn.com',
      code: 'https://github.com/IkanAsinn/Whiteboard-UI',
      shots: [
        shot('whiteboard-board', wide, 'Whiteboard canvas with an order-pipeline sketch: Azure icons linked by arrows inside a frame, a hand-drawn red circle with a note, a highlighted title and coloured sticky notes', 'Icons, arrows, ink and sticky notes on one board.'),
        shot('whiteboard-icons', wide, 'Whiteboard icon library panel open over the board, searching Azure icons for database and showing Cosmos DB, SQL and Redis icons', 'Search the icon library and drag one in.'),
        shot('whiteboard-laser', wide, 'Whiteboard with the laser pointer selected, a fading red trail circling a sticky note', 'Pointing at things without drawing on them.')
      ]
    },

    retrocam: {
      title: 'RetroCam',
      kind: 'Film camera app for Android',
      film: 'retrocam',
      summary: [
        'RetroCam has 40 cameras in it. Pick one and the whole screen turns into that camera, from a yellow disposable to a tape camcorder, and the photo you see in the finder is the photo you get.',
        'That holds because one shader draws both the live preview and the saved picture.'
      ],
      features: [
        'Each camera has its own profile and its own 33-step 3D colour table.',
        'Full-size photos render off-screen in 1024-pixel tiles, so large sensors don’t run out of memory.',
        'The film flash estimates how a real one would have lit the scene and relights the photo, using faces to find the subject.',
        'Instant cards, square crops, half-frame pairs and date stamps are drawn at print proportions.',
        'The app never asks for network permission.'
      ],
      stack: ['Kotlin', 'Jetpack Compose', 'CameraX', 'OpenGL ES 3', 'GLSL'],
      code: 'https://github.com/IkanAsinn/RetroCam',
      shots: [
        shot('retrocam-1', tall, 'RetroCam main screen dressed as a yellow and red disposable camera, with a beach scene in the viewfinder and an orange date stamp', 'Gold Snap, a disposable.'),
        shot('retrocam-2', tall, 'RetroCam as a dark tape camcorder with a glowing display, filming a birthday cake with lit candles', 'Tape 88. Same screen, different machine.'),
        shot('retrocam-3', tall, 'Wooden camera shelf listing RetroCam’s camera types by family, with instant and black-and-white cameras on the boards', 'Forty cameras on one shelf.'),
        shot('retrocam-5', tall, 'An instant print of a fruit bowl resting over the viewfinder after sliding out of a cream instant camera', 'Instant cameras hand you the print.'),
        shot('retrocam-7', tall, 'RetroCam as a blue SLR with a rainy neon alley in the viewfinder', 'Night 800T, made for neon.'),
        shot('retrocam-4', tall, 'Finished instant photo of palms at sunset, with a white card frame and orange date stamp, open in the RetroCam gallery', 'The saved photo keeps its card and its date.'),
        shot('retrocam-6', tall, 'RetroCam gallery laid out as strips of film with perforations, showing photos in many looks', 'The gallery is a roll of negatives.')
      ]
    },

    retrotape: {
      title: 'RetroTape',
      kind: 'Old video formats for Android',
      film: 'retrotape',
      summary: [
        'RetroTape records video the way it looked on VHS, Hi8, MiniDV, Super 8, CCTV, a 2004 camera phone and an early digicam. Each format keeps its own resolution, frame rate and sound.',
        'It copies the cause of each flaw along with the look. The phone format, for example, compresses the picture in 8×8 blocks the way those phones did, and skipped blocks keep the previous frame.'
      ],
      features: [
        'Two shader passes per format, with past frames kept for interlacing and ghosting.',
        'Formats run from 176×144 at 15 frames a second up to 720×540.',
        'Zoom behaves like a motor: it ramps up, coasts when you let go and eases into the stops.',
        'Sound gets its own bandwidth, hiss, wow and flutter per format.',
        'Videos you already have can go through the same tape.'
      ],
      stack: ['Kotlin', 'Camera2', 'OpenGL ES', 'MediaCodec', 'GLSL'],
      code: 'https://github.com/IkanAsinn/RetroTape-Application',
      shots: [
        shot('retrotape-wide-1', land, 'RetroTape VHS camcorder in landscape, recording a birthday cake with smeared colour, tracking noise and a 1988 date', 'VHS, with the date burnt into the tape.'),
        shot('retrotape-wide-2', land, 'RetroTape Super 8 body in leather and chrome, zooming in on a sunny beach with film grain and rounded gate edges', 'Super 8 at 18 frames a second.'),
        shot('retrotape-wide-3', land, 'RetroTape MiniDV body in silver, recording a neon alley at night', 'MiniDV, early digital with hard edges.'),
        shot('retrotape-1', tall, 'RetroTape as a 2004 candybar phone with keypad, recording a sunny beach in blocky 176 by 144 video', 'The camera phone, keypad included.'),
        shot('retrotape-2', tall, 'RetroTape on-screen menu with block sliders for tape wear, brightness, contrast and colour over the phone body', 'Wear the tape down until it looks right.'),
        shot('retrotape-3', tall, 'Format shelf listing VHS, Hi8, MiniDV, 3GP Phone, CCD Digicam, Super 8 and CCTV with their media', 'Seven formats, 1974 to 2004.'),
        shot('retrotape-4', tall, 'My Tapes gallery with clips in VHS, Super 8, MiniDV, Hi8, CCTV and phone looks', 'Finished tapes, each in its own format.')
      ]
    },

    stikerin: {
      title: 'Stikerin',
      kind: 'WhatsApp sticker maker for Android',
      film: 'stikerin',
      summary: [
        'Stikerin turns a photo, GIF or video into a WhatsApp sticker and adds it to WhatsApp as a pack. It’s free and has no ads.',
        'Cutting out the background, the effects and the WebP encoding all happen on the phone. The original, the mask and the layers are kept apart, so any sticker can be opened and edited again.'
      ],
      features: [
        'The background comes off with on-device ML Kit, and a brush fixes what it missed.',
        'Text supports outlines, shadows, curves, Google Fonts and your own font files.',
        'Animated stickers are trimmed on a frame strip and shrunk until they fit WhatsApp’s 500 KB limit.',
        'The “burik” effect wrecks a picture on purpose, for memes.'
      ],
      stack: ['Kotlin', 'Jetpack Compose', 'ML Kit', 'libwebp'],
      code: 'https://github.com/IkanAsinn/StikerIn-Application',
      shots: [
        shot('stikerin-4', tall, 'Stikerin pack detail with eleven orange cat stickers and a green button that adds the pack to WhatsApp', 'Eleven of thirty slots filled, one tap away from WhatsApp.'),
        shot('stikerin-2', tall, 'Stikerin editor erasing the table behind a plate of fried rice, with brush size, edge softness and smart edge controls', 'Smart edge keeps the brush on the background and off the food.'),
        shot('stikerin-3', tall, 'Stikerin effects tab with the Burik preset turning a shiba sticker into chunky pixels under sharp text', 'Burik, on purpose. The text can stay sharp.'),
        shot('stikerin-1', tall, 'Stikerin home screen with three sticker packs: an orange cat, Indonesian snacks and a shiba', 'Every pack in one list, with a badge on the ones already in WhatsApp.')
      ]
    },

    dogscan: {
      title: 'DogScan',
      kind: 'Document viewer and scanner for Android',
      film: 'dogscan',
      summary: [
        'DogScan opens Word, Excel, PowerPoint and PDF files and lays them out the way they look on a PC. It also turns a photo of a page into a flat, evenly lit scan.',
        'The app has no internet permission, so a contract or an ID card can’t leave the phone through it.'
      ],
      features: [
        'Office files are laid out by LibreOffice, in a process of its own. A file that crashes it doesn’t take the app down.',
        'The scanner finds the page, corrects the angle, flattens curved paper and removes shadows.',
        'There are modes for batches, books, ID cards, slides and whiteboards.',
        'Export a PDF with searchable text, separate images or a ZIP.',
        'Sign, merge, reorder, compress and lock pages on the phone.'
      ],
      stack: ['Kotlin', 'Jetpack Compose', 'OpenCV', 'ONNX Runtime', 'LibreOffice'],
      code: 'https://github.com/IkanAsinn/DogScan-Application',
      shots: [
        shot('dogscan-2', tall, 'DogScan camera with a yellow outline around a delivery note on a wooden desk and a shadow warning', 'It finds the page live, and spots the shadow before you shoot.'),
        shot('dogscan-3', tall, 'DogScan filter screen comparing a shadowed photo with the cleaned page, with Off, Clean, True color, Gray and B&W choices', 'The shadow goes. The stamp keeps its colour.'),
        shot('dogscan-4', tall, 'DogScan showing an Excel sales report with a formula bar, data bars, a chart and sheet tabs', 'A real spreadsheet, with formulas, frozen rows and charts.'),
        shot('dogscan-1', tall, 'DogScan home screen with recent PDF, Excel, Word and PowerPoint files and a yellow scan button', 'Office files, PDFs and scans in one list. Search looks inside them.')
      ]
    }
  };
})();
