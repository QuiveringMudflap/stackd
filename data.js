/* =========================================================
   STACKD — Data (exercises, plan templates, coach responses)
   ========================================================= */

window.EXERCISES = [
  // CHEST
  { id: 'bench', name: 'Barbell Bench Press', muscle: 'Chest', equip: 'Barbell', difficulty: 'Intermediate', video: 'rT7DgCr-3pg',
    tips: ['Retract your shoulder blades and plant feet flat','Lower the bar to mid-chest under control','Elbows at ~45° from body, not flared out','Push feet through the floor as you press'] },
  { id: 'db-bench', name: 'Dumbbell Bench Press', muscle: 'Chest', equip: 'Dumbbells', difficulty: 'Beginner', video: 'VmB1G1K7v94',
    tips: ['Start with dumbbells at chest, palms forward','Press up and slightly together','Control the descent — 2 seconds down','Keep wrists stacked over elbows'] },
  { id: 'pushup', name: 'Push-Up', muscle: 'Chest', equip: 'Bodyweight', difficulty: 'Beginner', video: 'IODxDxX7oi4',
    tips: ['Body in a straight line from head to heels','Hands slightly wider than shoulders','Lower chest to the floor, elbows at 45°','Squeeze glutes and brace core the whole time'] },
  { id: 'incline-db', name: 'Incline DB Press', muscle: 'Chest', equip: 'Dumbbells', difficulty: 'Beginner', video: '8iPEnn-ltC8',
    tips: ['Set bench to 30–45°','Drive dumbbells up and slightly in','Stretch at the bottom without losing tension'] },

  // BACK
  { id: 'pullup', name: 'Pull-Up', muscle: 'Back', equip: 'Bar', difficulty: 'Intermediate', video: 'eGo4IYlbE5g',
    tips: ['Grip shoulder-width, palms facing away','Pull chest toward the bar, not chin','Drive elbows down and back','Full extension at the bottom'] },
  { id: 'row', name: 'Barbell Row', muscle: 'Back', equip: 'Barbell', difficulty: 'Intermediate', video: 'FWJR5Ve8bnQ',
    tips: ['Hinge at hips, back flat','Pull bar to lower chest / upper abs','Squeeze shoulder blades together at the top','Control the lowering phase'] },
  { id: 'lat-pull', name: 'Lat Pulldown', muscle: 'Back', equip: 'Cable', difficulty: 'Beginner', video: 'CAwf7n6Luuc',
    tips: ['Lean back slightly, chest up','Pull bar to upper chest','Drive elbows down, not back'] },
  { id: 'db-row', name: 'Single-Arm DB Row', muscle: 'Back', equip: 'Dumbbell', difficulty: 'Beginner', video: 'pYcpY20QaE8',
    tips: ['Flat back, one knee and hand on bench','Row dumbbell to hip, not armpit','Don\'t rotate torso'] },

  // LEGS
  { id: 'squat', name: 'Barbell Back Squat', muscle: 'Legs', equip: 'Barbell', difficulty: 'Intermediate', video: 'ultWZbUMPL8',
    tips: ['Bar sits on upper traps, feet shoulder-width','Break at hips and knees together','Knees track over toes','Depth at or below parallel if mobility allows'] },
  { id: 'db-squat', name: 'Goblet Squat', muscle: 'Legs', equip: 'Dumbbell', difficulty: 'Beginner', video: 'MeIiIdhvXT4',
    tips: ['Hold a dumbbell at chest, elbows tucked','Sit between your hips, chest tall','Drive through mid-foot as you stand'] },
  { id: 'rdl', name: 'Romanian Deadlift', muscle: 'Legs', equip: 'Barbell', difficulty: 'Intermediate', video: 'jEy_czb3RKA',
    tips: ['Slight knee bend, push hips back','Bar stays close to legs','Feel the stretch in your hamstrings','Stand by squeezing glutes forward'] },
  { id: 'lunge', name: 'Dumbbell Lunge', muscle: 'Legs', equip: 'Dumbbells', difficulty: 'Beginner', video: 'D7KaRcUTQeE',
    tips: ['Long step forward','Drop back knee toward floor','Front shin stays vertical','Drive through front heel to return'] },

  // SHOULDERS
  { id: 'ohp', name: 'Overhead Press', muscle: 'Shoulders', equip: 'Barbell', difficulty: 'Intermediate', video: '2yjwXTZQDDI',
    tips: ['Bar at collarbone, elbows slightly in front','Squeeze glutes and brace core','Press up and slightly back — bar stays over mid-foot','Lock out with biceps near ears'] },
  { id: 'db-press', name: 'Seated DB Shoulder Press', muscle: 'Shoulders', equip: 'Dumbbells', difficulty: 'Beginner', video: 'B-aVuyhvLHU',
    tips: ['Dumbbells at shoulder height, palms forward','Press up until arms nearly locked out','Don\'t bang dumbbells at the top'] },
  { id: 'lat-raise', name: 'Lateral Raise', muscle: 'Shoulders', equip: 'Dumbbells', difficulty: 'Beginner', video: '3VcKaXpzqRo',
    tips: ['Slight bend in elbows, lead with elbows','Lift to shoulder height only','Pause briefly at top, control down'] },

  // ARMS
  { id: 'curl', name: 'DB Bicep Curl', muscle: 'Arms', equip: 'Dumbbells', difficulty: 'Beginner', video: 'ykJmrZ5v0Oo',
    tips: ['Elbows pinned at sides','Curl with bicep, no swinging','Lower all the way down, fully extend'] },
  { id: 'tri-push', name: 'Tricep Pushdown', muscle: 'Arms', equip: 'Cable', difficulty: 'Beginner', video: '2-LAMcpzODU',
    tips: ['Elbows locked at sides','Push down until full lockout','Control the way back up'] },
  { id: 'hammer', name: 'Hammer Curl', muscle: 'Arms', equip: 'Dumbbells', difficulty: 'Beginner', video: 'zC3nLlEvin4',
    tips: ['Neutral grip, palms facing each other','Keep elbows locked to sides','Squeeze at the top'] },

  // CORE
  { id: 'plank', name: 'Plank', muscle: 'Core', equip: 'Bodyweight', difficulty: 'Beginner', video: 'ASdvN_XEl_c',
    tips: ['Forearms on ground, elbows under shoulders','Straight line from head to heels','Brace abs, squeeze glutes','Don\'t let hips sag or pike'] },
  { id: 'hang-leg', name: 'Hanging Leg Raise', muscle: 'Core', equip: 'Bar', difficulty: 'Intermediate', video: 'Pr1ieGZ5atk',
    tips: ['Hang with straight arms, no swinging','Raise legs to 90° using abs','Lower slowly — no momentum'] },

  // ========== BODYWEIGHT-ONLY (no equipment) ==========
  { id: 'bw-squat', name: 'Bodyweight Squat', muscle: 'Legs', equip: 'Bodyweight', difficulty: 'Beginner', video: 'aclHkVaku9U',
    tips: ['Feet shoulder-width, toes slightly out','Sit back like reaching for a chair','Chest up, knees track over toes','Full depth if you can'] },
  { id: 'bw-lunge', name: 'Walking Lunge', muscle: 'Legs', equip: 'Bodyweight', difficulty: 'Beginner', video: 'eFWCn5iEbTU',
    tips: ['Long step forward, drop back knee','Don\'t let front knee cave in','Alternate legs each step'] },
  { id: 'bw-split-sq', name: 'Bulgarian Split Squat', muscle: 'Legs', equip: 'Bodyweight', difficulty: 'Intermediate', video: '2C-uNgKwPLE',
    tips: ['Back foot elevated on chair/couch','Drop straight down, front knee over ankle','Drive through front heel'] },
  { id: 'bw-glute', name: 'Glute Bridge', muscle: 'Legs', equip: 'Bodyweight', difficulty: 'Beginner', video: 'wPM8icPu6H8',
    tips: ['Feet flat, knees bent 90°','Drive hips to ceiling, squeeze glutes','Don\'t arch lower back — squeeze glutes harder'] },
  { id: 'bw-pistol', name: 'Pistol Squat (assisted ok)', muscle: 'Legs', equip: 'Bodyweight', difficulty: 'Advanced', video: 'vq5-vdgJc0I',
    tips: ['Hold a wall or chair if needed','One leg out, squat down on the other','Control the descent, explode up'] },
  { id: 'bw-diamond', name: 'Diamond Push-Up', muscle: 'Arms', equip: 'Bodyweight', difficulty: 'Intermediate', video: 'J0DnG1_S92I',
    tips: ['Hands close, thumbs + index touching','Lower chest to hands, elbows tight','Great for triceps'] },
  { id: 'bw-pike', name: 'Pike Push-Up', muscle: 'Shoulders', equip: 'Bodyweight', difficulty: 'Intermediate', video: 'sposDXWEB0A',
    tips: ['Hips high, body in inverted V','Lower top of head toward floor','Press back up — hits shoulders hard'] },
  { id: 'bw-decline', name: 'Decline Push-Up', muscle: 'Chest', equip: 'Bodyweight', difficulty: 'Intermediate', video: 'SKPab2YC8BE',
    tips: ['Feet elevated on chair / stairs','Body in a straight line','Hits upper chest more'] },
  { id: 'bw-row', name: 'Inverted Row (under table)', muscle: 'Back', equip: 'Bodyweight', difficulty: 'Beginner', video: 'KCFAh2ZYXS0',
    tips: ['Lie under a sturdy table, grip the edge','Pull chest up to table','Keep body rigid, like a reverse push-up','Straighten legs for harder'] },
  { id: 'bw-superman', name: 'Superman Hold', muscle: 'Back', equip: 'Bodyweight', difficulty: 'Beginner', video: 'z6PJMT2y8GQ',
    tips: ['Face down, arms and legs extended','Lift chest, arms, and legs off ground','Squeeze your whole back'] },
  { id: 'bw-dips', name: 'Chair / Bench Dips', muscle: 'Arms', equip: 'Bodyweight', difficulty: 'Beginner', video: '0326dy_-CzM',
    tips: ['Hands on edge of chair behind you','Lower hips, elbows bent 90°','Press back up — hits triceps'] },
  { id: 'bw-mc', name: 'Mountain Climbers', muscle: 'Core', equip: 'Bodyweight', difficulty: 'Beginner', video: 'nmwgirgXLYM',
    tips: ['Plank position, hands under shoulders','Drive knees to chest alternating fast','Hips stay low, core tight'] },
  { id: 'bw-burpee', name: 'Burpee', muscle: 'Full Body', equip: 'Bodyweight', difficulty: 'Intermediate', video: 'dZgVxmf6jkA',
    tips: ['Squat down, hands on floor','Jump feet back to plank, push-up','Jump feet forward, jump up','All one motion'] },
  { id: 'bw-hol-knee', name: 'Hollow Body Hold', muscle: 'Core', equip: 'Bodyweight', difficulty: 'Intermediate', video: 'LlDNef_Ztsc',
    tips: ['On back, lower back pressed down','Arms + legs off floor, banana shape','Don\'t let back arch — core tight'] },
  { id: 'bw-side', name: 'Side Plank', muscle: 'Core', equip: 'Bodyweight', difficulty: 'Beginner', video: 'K2VljzCC16g',
    tips: ['Forearm under shoulder','Hips stacked, straight line','Both sides, 30s–60s each'] },
  { id: 'bw-jump-sq', name: 'Jump Squat', muscle: 'Legs', equip: 'Bodyweight', difficulty: 'Beginner', video: 'CVaEhXotL7M',
    tips: ['Normal squat down','Explode up, feet leave the floor','Land soft, straight into the next rep'] },
];

// ---------- Plan templates ----------
window.PLAN_TEMPLATES = {
  'beginner-full-3': {
    name: 'Full Body Starter',
    desc: '3 days/week. Perfect for new lifters.',
    days: [
      { name: 'Day A — Full Body', exercises: ['db-squat', 'pushup', 'db-row', 'db-press', 'plank'] },
      { name: 'Day B — Full Body', exercises: ['rdl', 'incline-db', 'lat-pull', 'lat-raise', 'curl'] },
      { name: 'Day C — Full Body', exercises: ['lunge', 'db-bench', 'pullup', 'hammer', 'plank'] },
    ],
  },
  'ppl-6': {
    name: 'Push / Pull / Legs',
    desc: '6 days/week. Classic split for serious growth.',
    days: [
      { name: 'Push Day', exercises: ['bench', 'ohp', 'incline-db', 'lat-raise', 'tri-push'] },
      { name: 'Pull Day', exercises: ['pullup', 'row', 'lat-pull', 'db-row', 'curl', 'hammer'] },
      { name: 'Leg Day', exercises: ['squat', 'rdl', 'lunge', 'hang-leg'] },
      { name: 'Push Day', exercises: ['db-bench', 'db-press', 'incline-db', 'lat-raise', 'tri-push'] },
      { name: 'Pull Day', exercises: ['pullup', 'lat-pull', 'db-row', 'curl', 'hammer'] },
      { name: 'Leg Day', exercises: ['squat', 'rdl', 'lunge', 'plank'] },
    ],
  },
  'upper-lower-4': {
    name: 'Upper / Lower',
    desc: '4 days/week. Balanced strength + size.',
    days: [
      { name: 'Upper A', exercises: ['bench', 'row', 'ohp', 'curl', 'tri-push'] },
      { name: 'Lower A', exercises: ['squat', 'rdl', 'lunge', 'plank'] },
      { name: 'Upper B', exercises: ['db-bench', 'pullup', 'db-press', 'lat-raise', 'hammer'] },
      { name: 'Lower B', exercises: ['rdl', 'db-squat', 'lunge', 'hang-leg'] },
    ],
  },
  'home-nogym-3': {
    name: 'Home with Dumbbells',
    desc: '3 days/week. Bodyweight + your dumbbells.',
    days: [
      { name: 'Upper', exercises: ['pushup', 'db-row', 'db-press', 'curl'] },
      { name: 'Lower', exercises: ['db-squat', 'rdl', 'lunge', 'plank'] },
      { name: 'Full Body', exercises: ['pushup', 'db-row', 'db-squat', 'lat-raise', 'hang-leg'] },
    ],
  },
  'bodyweight-only-3': {
    name: 'Bodyweight Only',
    desc: '3 days/week. Zero equipment — pure bodyweight.',
    days: [
      { name: 'Push Day', exercises: ['pushup', 'bw-decline', 'bw-pike', 'bw-diamond', 'bw-dips', 'plank'] },
      { name: 'Pull + Legs', exercises: ['bw-row', 'bw-superman', 'bw-squat', 'bw-split-sq', 'bw-glute'] },
      { name: 'Full Body Burn', exercises: ['bw-burpee', 'bw-jump-sq', 'pushup', 'bw-mc', 'bw-hol-knee', 'bw-side'] },
    ],
  },
  'bodyweight-only-5': {
    name: 'Bodyweight Intense',
    desc: '5 days/week bodyweight — for sport / conditioning.',
    days: [
      { name: 'Push', exercises: ['pushup', 'bw-decline', 'bw-pike', 'bw-diamond', 'bw-dips'] },
      { name: 'Pull', exercises: ['bw-row', 'bw-superman', 'pullup', 'bw-row', 'bw-hol-knee'] },
      { name: 'Legs', exercises: ['bw-squat', 'bw-jump-sq', 'bw-split-sq', 'bw-lunge', 'bw-glute'] },
      { name: 'Core + Cardio', exercises: ['bw-mc', 'bw-hol-knee', 'bw-side', 'plank', 'bw-burpee'] },
      { name: 'Full Body', exercises: ['bw-burpee', 'pushup', 'bw-squat', 'bw-row', 'plank'] },
    ],
  },
};

// ---------- Sports (for athlete-specific tuning) ----------
window.SPORTS = [
  { v: 'lifting',    l: 'Just Lifting',   d: 'Build muscle & strength',         i: 'dumbbell' },
  { v: 'basketball', l: 'Basketball',     d: 'Explosive power + vertical',      i: 'target' },
  { v: 'football',   l: 'Football',       d: 'Size, speed, power',              i: 'zap' },
  { v: 'soccer',     l: 'Soccer',         d: 'Endurance + lower-body power',    i: 'flame' },
  { v: 'track',      l: 'Track & Field',  d: 'Sprint speed + explosive legs',   i: 'flame' },
  { v: 'swim',       l: 'Swimming',       d: 'Shoulder + core endurance',       i: 'heart' },
  { v: 'combat',     l: 'Combat / Boxing',d: 'Power + conditioning',            i: 'flame' },
  { v: 'volleyball', l: 'Volleyball',     d: 'Vertical + shoulder health',      i: 'target' },
  { v: 'baseball',   l: 'Baseball / Bat', d: 'Rotational power + throwing arm', i: 'zap' },
  { v: 'tennis',     l: 'Tennis / Racket',d: 'Rotation + lateral quickness',    i: 'zap' },
  { v: 'rugby',      l: 'Rugby / Hockey', d: 'Contact strength + conditioning', i: 'flame' },
  { v: 'other',      l: 'Other / General',d: 'All-around athletic fitness',     i: 'circle' },
];

// ---------- Sport-specific coaching tips (used by AI coach) ----------
window.SPORT_TIPS = {
  basketball: {
    focus: 'vertical jump, explosive first-step, shoulder health for shooting',
    extraLifts: ['Box jumps', 'Depth jumps', 'Single-leg RDLs', 'Calf raises', 'Face pulls for shoulders'],
    cardio: 'Sprint intervals 2x/week — 30s on, 90s off × 8. Matches the stop-and-go of a game.',
  },
  football: {
    focus: 'raw power, thick neck/traps, explosive hip drive',
    extraLifts: ['Power cleans', 'Heavy trap shrugs', 'Neck rolls', 'Sled pushes', 'Tire flips'],
    cardio: 'Short sprints (10–40 yd) with full rest. Build explosive recovery.',
  },
  soccer: {
    focus: 'aerobic base, single-leg strength, ankle/hip mobility',
    extraLifts: ['Bulgarian split squats', 'Single-leg RDL', 'Copenhagen planks (adductors)', 'Nordic hamstring curls'],
    cardio: 'Long-run 1x/week + 2x interval sessions (4min hard / 2min easy × 5).',
  },
  track: {
    focus: 'posterior chain power, spring reactivity, stride frequency',
    extraLifts: ['Trap-bar deadlift', 'Hip thrusts', 'Single-leg hops', 'Broad jumps', 'Calf raises'],
    cardio: 'Event-specific — sprinters: short fast work. Distance: tempo runs.',
  },
  swim: {
    focus: 'shoulder endurance, lat power, core rotation',
    extraLifts: ['Straight-arm pulldowns', 'Pull-ups (volume)', 'Face pulls', 'Pallof press', 'Dead bugs'],
    cardio: 'Pool already handles most. Optional: row ergometer 20min easy.',
  },
  combat: {
    focus: 'rotational power, grip, conditioning rounds',
    extraLifts: ['Landmine rotations', 'Farmer carries', 'Medicine ball slams', 'Turkish get-ups'],
    cardio: '3-min rounds with 1-min rest × 5. Heart-rate training matches a real fight.',
  },
  volleyball: {
    focus: 'vertical jump + shoulder health (overhead durability)',
    extraLifts: ['Depth jumps', 'Face pulls (high volume)', 'External rotations', 'Bulgarian split squats'],
    cardio: 'Short plyometric sessions, not long cardio.',
  },
  baseball: {
    focus: 'rotational power (hips + core), throwing arm health',
    extraLifts: ['Medicine ball rotational throws', 'Pallof press', 'Face pulls', 'Hip thrusts'],
    cardio: 'Sprint work — 60ft simulations. No long distance.',
  },
  tennis: {
    focus: 'lateral quickness, rotation, shoulder durability',
    extraLifts: ['Lateral lunges', 'Pallof press', 'Face pulls', 'Single-leg RDL'],
    cardio: 'On-court drills are usually enough. Add 1 interval day.',
  },
  rugby: {
    focus: 'raw full-body strength + gas tank',
    extraLifts: ['Heavy squats/deadlifts', 'Farmer carries', 'Power cleans', 'Neck rolls'],
    cardio: 'Bronco test / 300-yd shuttles 1x/week.',
  },
  lifting: {
    focus: 'progressive overload on the main lifts',
    extraLifts: ['Compounds are already in your plan — focus on form + adding weight'],
    cardio: '2× zone-2 walks (30 min) a week for heart health. Don\'t overdo cardio while bulking.',
  },
  other: {
    focus: 'balanced strength + general conditioning',
    extraLifts: ['Mix compound lifts with 1 explosive move per session'],
    cardio: '2–3× easy cardio (walk, bike, swim) + 1 interval day.',
  },
};

// ---------- Mock friends ----------
window.MOCK_FRIENDS = [
  { name: 'Jordan', initial: 'J', streak: 14, stat: 'Hit PR: 185lb bench', color: '#c8ff00' },
  { name: 'Maya', initial: 'M', streak: 8, stat: '3 workouts this week', color: '#4b9cff' },
  { name: 'Dev', initial: 'D', streak: 21, stat: 'New progress photo', color: '#b179ff' },
  { name: 'Riley', initial: 'R', streak: 5, stat: 'Squat: 225lb x5', color: '#ff7a00' },
];

// ---------- Coach responses (mock AI, Claude-ready) ----------
window.COACH_RESPONSES = {
  'bulk|gain|mass|bigger|size': {
    text: "To bulk up effectively:\n\n• Eat 300–500 calories above maintenance\n• Hit 0.8–1g of protein per lb of bodyweight\n• Focus on compound lifts (squat, bench, row, overhead press)\n• Train each muscle 2x/week\n• Sleep 8+ hours — this is when you actually grow\n\nSlow and steady beats crash bulking. Aim for ~0.5 lb/week.",
  },
  'cut|lean|lose|fat|shred': {
    text: "Smart cutting plan:\n\n• 300–500 cal deficit (not more — you'll lose muscle)\n• Keep protein HIGH: 1g per lb of bodyweight\n• Keep lifting heavy — don't switch to \"toning\" reps\n• Add 2–3 cardio sessions/week (walks count!)\n• Don't weigh yourself daily — weekly averages only\n\nMuscle keeps your metabolism high. Don't lose it.",
  },
  'protein|diet|eat|food|nutrition|calorie': {
    text: "Nutrition basics that actually matter:\n\n1. **Protein** — 0.8–1g per lb bodyweight. Eggs, chicken, greek yogurt, whey, tuna, milk.\n2. **Calories** — eat enough for your goal. Track with Cal AI if you want it easy.\n3. **Carbs** fuel workouts — don't fear them.\n4. **Fats** — don't drop below 0.3g/lb, they help hormones.\n\nDon't overthink it. Whole foods, hit protein, sleep.",
  },
  'sore|rest|recovery|recover|tired': {
    text: "Soreness is normal early on — but pushing through pain isn't smart:\n\n• Dull muscle soreness = okay to train (do lighter or different muscles)\n• Sharp joint pain = rest or see a doctor\n• Getting 7–9 hours of sleep matters more than any supplement\n• Hot showers + light walks help blood flow\n• Deload every 6–8 weeks — cut weight 50% for a week\n\nRest days are when you actually grow.",
  },
  'form|technique|correct|right way': {
    text: "Form beats weight every time. Fix these first:\n\n• **Squat** — knees track over toes, chest up, depth\n• **Bench** — feet planted, shoulder blades retracted, arched back, bar touches chest\n• **Deadlift** — bar close to shins, flat back, push floor away\n• **Overhead press** — bar over mid-foot, don't lean back\n\nUpload a video to the Form Checker — I'll rate it and give you specific fixes.",
  },
  'schedule|plan|routine|split|how many days': {
    text: "Best schedule depends on your life:\n\n• **3 days** — Full body. Best for beginners or busy people.\n• **4 days** — Upper/Lower split. Balanced and efficient.\n• **5 days** — Push/Pull/Legs + 2. For intermediate+.\n• **6 days** — PPL x2. Only if you're dedicated.\n\nConsistency > perfection. 3 days for 6 months crushes 6 days for 3 weeks.",
  },
  'chest|pec|bench': {
    text: "To build chest:\n\n• **Flat bench** (barbell or dumbbell) — 3–4 sets of 6–10\n• **Incline press** — hits upper chest, 3 sets of 8–12\n• **Dips** or close-grip push-ups — 3 sets\n• **Cable fly or pec deck** — finisher, 3 sets of 12–15\n\nFull range of motion. Touch the chest. Don't ego-lift.",
  },
  'back|lat|row|pull': {
    text: "Build a thick, wide back:\n\n• **Pull-ups** (band-assisted if needed) — 3–4 sets\n• **Barbell or DB rows** — 3 sets of 8–10 (thickness)\n• **Lat pulldown** — 3 sets of 10–12 (width)\n• **Face pulls** — 3 sets of 15 (rear delts, posture)\n\nBack is 2x the volume of chest for a balanced look.",
  },
  'leg|squat|quad|hamstring|glute': {
    text: "Don't skip leg day:\n\n• **Squats** — the king. 3–4 sets of 5–8\n• **Romanian deadlifts** — hamstrings + glutes, 3 sets of 8–10\n• **Lunges or split squats** — 3 sets of 10 per side\n• **Calf raises** — 3–4 sets of 15–20\n\nLegs are huge muscles — they drive hormones and overall growth.",
  },
  'arm|bicep|tricep|curl': {
    text: "Bigger arms (the honest truth):\n\n• Arms grow from all pulling AND pressing, not just curls\n• Triceps are 2/3 of your arm — don't neglect them\n• **Biceps**: curls (heavy, 8–10) + hammer curls (12–15)\n• **Triceps**: close-grip bench, skull crushers, pushdowns\n• 6–10 sets per week for each is plenty\n\nAim for full stretch at the bottom + hard squeeze at the top.",
  },
  'teen|young|grow|stunt|height': {
    text: "Lifting myths for teens — cleared up:\n\n• Lifting is SAFE for teens — studies prove it\n• Lifting does NOT stunt your height — that's a myth\n• Use proper form, don't ego-lift with weights you can't control\n• Sleep 8+ hours (you need it more than adults)\n• Eat enough — you're still growing\n\nStart with the basics, focus on technique. You have years ahead to get huge.",
  },
  'motivation|lazy|skip|give up|hate': {
    text: "Real talk:\n\nMotivation fades. Habits don't. The hardest part is walking through the gym door.\n\nRules that work:\n• Show up even if you don't feel like it — 30 min is better than 0\n• Track progress — seeing numbers go up is the BEST motivation\n• Find a workout buddy or join a group\n• Don't compare to people on Instagram — compare to last week's you\n• Rest days are not skip days. Plan them.\n\nYou don't need to love every workout. You just need to show up.",
  },
};

// Expanded intent bank — handles common teen-lifter questions
window.COACH_INTENTS = [
  { patterns: ['warm\\s*up', 'warmup', 'before.*(lift|workout|gym)'],
    text: "Warm-up that actually works (5 min total):\n\n1. **2 min light cardio** — jog in place, jumping jacks, or bike\n2. **Dynamic stretches** — leg swings, arm circles, hip openers\n3. **Ramp sets** — for your first big lift, do 2–3 sets with 50% and 75% of working weight\n\nSkip static stretching (hold stretches) before lifting — save those for after. Static stretches pre-lift can temporarily weaken you." },
  { patterns: ['cool\\s*down', 'after.*(workout|gym|lift)', 'post.*workout'],
    text: "Post-workout stuff that matters:\n\n• **Eat within 2 hours** — 30g protein + carbs (chicken + rice, shake + fruit)\n• **5 min of easy stretching** — hold each one 30s\n• **Hydrate** — replace every lb lost with 16–20oz water\n• **Sleep 8+ hrs** — growth actually happens now\n\nForget ice baths unless you're competing tomorrow — they blunt muscle growth." },
  { patterns: ['sleep', 'tired', 'insomnia', 'rest.*(hours|night)'],
    text: "Sleep is the #1 cheat code for gains:\n\n• **8–9 hours** — teens need more than adults\n• **Same bedtime daily** (even weekends)\n• **No phone 30 min before bed** — blue light kills melatonin\n• **Cool + dark room** — 65–68°F is ideal\n• **Cut caffeine after 2pm**\n\nOne night of bad sleep = 20% less strength the next day. No amount of creatine fixes that." },
  { patterns: ['creatine', 'supplement', 'protein\\s*powder', 'pre\\s*workout', 'should.*take'],
    text: "What actually works (rest is marketing):\n\n• **Creatine monohydrate** — 3–5g daily, anytime. #1 legal supplement. Proven safe.\n• **Whey/casein protein** — only if you can't hit protein from food\n• **Caffeine** — 100–200mg pre-workout helps. Plain coffee works fine.\n• **Vitamin D + fish oil** — if diet is weak\n\nSkip: pre-workouts with 15 ingredients, BCAAs (useless if you eat protein), testosterone boosters, fat burners." },
  { patterns: ['stretching', 'flexibility', 'mobility', 'tight', 'stiff'],
    text: "Mobility > flexibility for lifting:\n\n• **Daily 5 min** — hip openers, shoulder rolls, ankle circles\n• **After workouts** — static stretch the muscles you just worked\n• **Foam roll** — 30s per muscle, daily if possible\n• **Deep squat hold** — 1 min in the bottom of a squat, daily\n\nTight hips = bad squat. Tight shoulders = bad bench + overhead. Fix these first." },
  { patterns: ['cardio', 'run', 'running', 'treadmill', 'hiit', 'kill.*gains'],
    text: "Cardio doesn't kill gains — too much does:\n\n• **Bulking**: 2× 20-min zone-2 (walk, easy bike) per week. Done.\n• **Cutting**: 3–4 sessions. Mix zone-2 + HIIT.\n• **Athletes**: sport-specific conditioning, not random jogging\n\nOne steady-state run won't touch your gains. Doing 5 hours a week while eating 1800 cal will." },
  { patterns: ['plateau', 'stuck', 'not.*gain', 'not.*grow', 'no progress'],
    text: "Plateaus fix with these, in order:\n\n1. **Are you eating enough?** Track for 3 days honestly.\n2. **Are you sleeping enough?** 8+ hours.\n3. **Are you progressing the lift?** Add 2.5lb or 1 rep weekly on main lifts.\n4. **Deload week** — drop everything 50% for 1 week.\n5. **Program change** — if 6+ weeks stuck, switch splits.\n\n80% of plateaus are eat/sleep, not the program." },
  { patterns: ['body\\s*fat', 'bf\\s?%', 'how.*lean', 'abs'],
    text: "About body fat and abs:\n\n• **Abs are made in the kitchen.** You can't crunch your way to a six-pack.\n• **Visible abs** = ~12% BF for guys, ~20% for women\n• **Healthy** range: 10–18% men, 18–28% women\n• **Track waist** not scale. Scale lies.\n\nBuild muscle first, reveal later. A lean 160 > a skinny 150." },
  { patterns: ['injur', 'pain', 'hurt.*(back|knee|shoulder|elbow)', 'pulled'],
    text: "Pain ≠ gain. Here's the rule:\n\n• **Sharp, stabbing pain** — STOP. Rest. See a doctor if it doesn't resolve in a week.\n• **Dull muscle soreness** — fine, work around it.\n• **Joint pain** (knee, shoulder, elbow) — lower weight, check form.\n• **Lower back pain from lifting** — usually form. Film yourself.\n\nEgo lifting with bad form is how teens wreck their backs for life. Don't." },
  { patterns: ['deload', 'deload week', 'break.*training'],
    text: "Deload = planned easy week. You need one every 6–8 weeks:\n\n• **Drop weight 50%**, keep same reps/sets\n• OR keep weight, cut volume in half\n• Don't skip the gym — still go, just go easy\n\nAfter a deload you come back STRONGER. Trust the process." },
  { patterns: ['rep.*range', 'how many reps', 'sets.*reps', 'volume'],
    text: "Rep ranges for different goals:\n\n• **Strength** — 3–6 reps, 3–5 sets, heavy (75–90% 1RM)\n• **Size (hypertrophy)** — 6–12 reps, 3–4 sets, moderate (60–75%)\n• **Endurance** — 15+ reps, 2–3 sets, lighter\n\nFor a teen starting out: mostly 6–12 reps. Change weights so the last 1–2 reps feel hard." },
  { patterns: ['bulk.*cut', 'cut.*bulk', 'recomp', 'both.*same time', 'lean.*bulk'],
    text: "Recomp (build + lose fat at same time) works if:\n\n• You're a **beginner** (first 1–2 yrs lifting)\n• You're returning from a break\n• You're overfat with untrained muscle\n\nHow: eat at maintenance, hit protein (1g/lb), train hard. Slow but steady.\n\nIf you've lifted 2+ years, pick one goal at a time. Bulk → cut → repeat." },
  { patterns: ['age.*start', 'too young', 'too old', 'when.*start'],
    text: "There's no \"too young\" or \"too old\":\n\n• **13–15**: lift light, focus on form. Bodyweight is perfect.\n• **16+**: you can train like an adult, just eat enough\n• **Any age**: start with the basics (squat, push-up, row, plank) and build\n\nThe ONLY mistake is waiting. Start today with whatever you've got." },
  { patterns: ['partner', 'buddy', 'alone', 'gym\\s*alone', 'friends'],
    text: "Gym buddy = great, but don't use \"no partner\" as an excuse:\n\n• Solo can be more focused (no talking between sets)\n• Track your lifts in the app — that's your accountability\n• Add friends in the Crew tab — they see your progress\n• Most people at the gym are too focused on themselves to notice you\n\nShow up. The partner can come later." },
  { patterns: ['gym.*anxiety', 'scared.*gym', 'nervous', 'embarrass', 'judge'],
    text: "Gym anxiety is real — here's the fix:\n\n• **Everyone was a beginner once.** The big guys remember.\n• **Have a plan.** Walk in knowing exactly what you're doing. Coach screen has one.\n• **Headphones on.** Instant focus.\n• **Off-peak hours** (10am–3pm, 9pm+) = less busy\n• **No one is watching.** They're worried about themselves.\n\nOne session kills the anxiety. Just go." },
];

window.COACH_DEFAULT_REPLIES = [
  "Good question — I want to give you the best answer. Are you focused on building muscle, cutting fat, getting stronger for a sport, or general fitness?",
  "Give me a bit more to work with. What's your current level — total beginner, a few months in, or experienced? And what's your main goal?",
  "I can help with that. Tell me: training at a gym or home? How many days a week? What do you want to improve most?",
  "Let me know what you're trying to fix or improve specifically — form on a lift, a plateau, nutrition, sleep, something else? I've got you.",
];

window.COACH_SUGGESTIONS = [
  "How do I build chest?",
  "What should I eat to bulk?",
  "I'm sore — should I rest?",
  "Best 4-day split?",
  "How do I fix my squat form?",
  "Does lifting stunt growth?",
  "What supplements actually work?",
  "How do I warm up?",
  "I'm stuck at the same weight",
  "Do I need cardio while bulking?",
];
