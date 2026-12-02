require('dotenv').config();
const createClient = require('./client');
const bcrypt = require('bcryptjs');
const prisma = createClient();

const CONSENT_TEXT = `INFORMED CONSENT FORM

1. Study Title:
Knowledge, Attitude and Practices on the use of Cosmetics among young adults — A Cross-Sectional App Based Study in Mandya

2. Name & Phone of Guide & Student:
Dr. Manjushri K.R. - 7624944664
Dr. Harish M.R. - 9448323157

3. Purpose of this study:
To evaluate the Knowledge, Attitude and Practices on the use of cosmetics and its association with Acne vulgaris.

4. If I participate in this study, I will be 1 among 1160 study participants.

5. If I participate in this study, what should I do and what will they do to me:
- Answer questions regarding my general and medical details
- Allow access to my details through an app

6. I can ask any doubts regarding the study.

7. My participation in the study will be for about 1 hour.

8. This research is beneficial to me and other people.

9. My participation is voluntary.

10. I can withdraw from the study at any time without giving any reason.

11. I will not pay any money and will not receive any money for participating in this study.

12. My acceptance / refusal to participate will not affect my treatment in any way.

13. My personal information will be maintained confidential.

14. I can complain to Institution Ethics Committee, MIMS, Mandya.

15. I voluntarily give informed consent to participate in this study.`;

const S = (label) => label;

const QUESTIONS = [
  // ═══════════════════════════════════════════════════
  //  SECTION A — About You (6 questions)
  // ═══════════════════════════════════════════════════
  { sectionLabel: S('About You'), orderIndex: 0, questionText: 'What is your age?', questionType: 'single_choice',
    options: [{label:'18–19 years',value:'18-19'},{label:'20–22 years',value:'20-22'},{label:'22–24 years',value:'22-24'}], isRequired: true },
  { sectionLabel: S('About You'), orderIndex: 1, questionText: 'What is your gender?', questionType: 'single_choice',
    options: [{label:'Male',value:'male'},{label:'Female',value:'female'},{label:'Prefer not to say',value:'prefer_not_say'}], isRequired: true },
  { sectionLabel: S('About You'), orderIndex: 2, questionText: 'What is your present academic year level?', questionType: 'single_choice',
    options: [{label:'Pre-University',value:'pre_university'},{label:'University',value:'university'},{label:'Job',value:'job'}], isRequired: true },
  { sectionLabel: S('About You'), orderIndex: 3, questionText: 'What is your skin type?', questionType: 'single_choice',
    options: [{label:'Oily',value:'oily'},{label:'Dry',value:'dry'},{label:'Combination',value:'combination'},{label:'Normal',value:'normal'},{label:'Sensitive',value:'sensitive'},{label:'Not sure',value:'not_sure'}], isRequired: true },
  { sectionLabel: S('About You'), orderIndex: 4, questionText: 'Have you ever had acne vulgaris (pimples/breakouts)?', questionType: 'single_choice',
    options: [{label:'Yes, currently',value:'yes_currently'},{label:'Yes, in the past',value:'yes_past'},{label:'No, never',value:'no_never'}], isRequired: true },
  { sectionLabel: S('About You'), orderIndex: 5, questionText: 'If so, please describe the severity of your acne?', questionType: 'single_choice',
    options: [{label:'Mild (few pimples)',value:'mild'},{label:'Moderate (several pimples)',value:'moderate'},{label:'Severe (many pimples/cysts)',value:'severe'},{label:'Not applicable',value:'na'}], isRequired: true },

  // ═══════════════════════════════════════════════════
  //  SECTION B — Knowledge on Cosmetics and Acne (9 questions)
  // ═══════════════════════════════════════════════════
  { sectionLabel: S('Knowledge'), orderIndex: 6, questionText: 'Cosmetics are products used on the skin, hair, or nails.', questionType: 'single_choice',
    options: [{label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'}], isRequired: true },
  { sectionLabel: S('Knowledge'), orderIndex: 7, questionText: 'Acne vulgaris is a long standing skin condition involving the hair follicles.', questionType: 'single_choice',
    options: [{label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'}], isRequired: true },
  { sectionLabel: S('Knowledge'), orderIndex: 8, questionText: 'Few cosmetic products (e.g., comedogenic substances) can clog pores and cause acne.', questionType: 'single_choice',
    options: [{label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'}], isRequired: true },
  { sectionLabel: S('Knowledge'), orderIndex: 9, questionText: 'Oil-free and non-comedogenic cosmetic products are always safer for acne-prone skin.', questionType: 'single_choice',
    options: [{label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'}], isRequired: true },
  { sectionLabel: S('Knowledge'), orderIndex: 10, questionText: 'Cosmetics like foundation and concealer can increase the worsening of existing acne.', questionType: 'single_choice',
    options: [{label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'}], isRequired: true },
  { sectionLabel: S('Knowledge'), orderIndex: 11, questionText: 'Sharing cosmetics among others can spread bacteria and aggravate acne.', questionType: 'single_choice',
    options: [{label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'}], isRequired: true },
  { sectionLabel: S('Knowledge'), orderIndex: 12, questionText: 'Sleeping with makeup on can cause acne breakouts.', questionType: 'single_choice',
    options: [{label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'}], isRequired: true },
  { sectionLabel: S('Knowledge'), orderIndex: 13, questionText: "Products labeled 'natural' or 'organic' are always safe options for acne-prone skin.", questionType: 'single_choice',
    options: [{label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'}], isRequired: true },
  { sectionLabel: S('Knowledge'), orderIndex: 14, questionText: 'Repeated washing of the face with harsh soaps can worsen acne.', questionType: 'single_choice',
    options: [{label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'}], isRequired: true },

  // ═══════════════════════════════════════════════════
  //  SECTION C — Attitude Toward Cosmetics and Acne (10 questions)
  // ═══════════════════════════════════════════════════
  { sectionLabel: S('Attitude'), orderIndex: 15, questionText: 'I believe cosmetics play an essential role in my daily physical appearance.', questionType: 'likert',
    options: [{label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5}], isRequired: true },
  { sectionLabel: S('Attitude'), orderIndex: 16, questionText: 'I get influenced by social media content to use cosmetics regularly.', questionType: 'likert',
    options: [{label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5}], isRequired: true },
  { sectionLabel: S('Attitude'), orderIndex: 17, questionText: 'I know my skin type and always choose cosmetics based on that.', questionType: 'likert',
    options: [{label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5}], isRequired: true },
  { sectionLabel: S('Attitude'), orderIndex: 18, questionText: 'I believe frequent usage of cosmetics can harm my skin.', questionType: 'likert',
    options: [{label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5}], isRequired: true },
  { sectionLabel: S('Attitude'), orderIndex: 19, questionText: 'I would always stop using a particular cosmetic product if I know that it caused my acne.', questionType: 'likert',
    options: [{label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5}], isRequired: true },
  { sectionLabel: S('Attitude'), orderIndex: 20, questionText: 'I think consulting a dermatologist is necessary before using new cosmetics.', questionType: 'likert',
    options: [{label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5}], isRequired: true },
  { sectionLabel: S('Attitude'), orderIndex: 21, questionText: 'I feel embarrassed about my acne and use cosmetics to cover it up.', questionType: 'likert',
    options: [{label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5}], isRequired: true },
  { sectionLabel: S('Attitude'), orderIndex: 22, questionText: 'I believe in advertisements showed on television or social media.', questionType: 'likert',
    options: [{label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5}], isRequired: true },
  { sectionLabel: S('Attitude'), orderIndex: 23, questionText: 'I think reading product labels before using cosmetics is important.', questionType: 'likert',
    options: [{label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5}], isRequired: true },
  { sectionLabel: S('Attitude'), orderIndex: 24, questionText: 'I am willing to pay more for cosmetics that are safe for acne-prone skin.', questionType: 'likert',
    options: [{label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5}], isRequired: true },

  // ═══════════════════════════════════════════════════
  //  SECTION D — Practices in the Use of Cosmetics (10 questions)
  // ═══════════════════════════════════════════════════
  { sectionLabel: S('Practices'), orderIndex: 25, questionText: 'How often do you use cosmetic products?', questionType: 'single_choice',
    options: [{label:'Daily',value:'daily'},{label:'3–5 times a week',value:'3-5_week'},{label:'1–2 times a week',value:'1-2_week'},{label:'Occasionally',value:'occasionally'},{label:'Never',value:'never'}], isRequired: true },
  { sectionLabel: S('Practices'), orderIndex: 26, questionText: 'What cosmetic products do you regularly use? (Select all that apply)', questionType: 'multi_select',
    options: [{label:'Foundation/Concealer',value:'foundation'},{label:'Powder/Blush/Bronzer',value:'powder'},{label:'Lip products (lipstick, gloss)',value:'lip'},{label:'Eye makeup (mascara, eyeliner, eyeshadow)',value:'eye'},{label:'Moisturizer/Lotion',value:'moisturizer'},{label:'Sunscreen',value:'sunscreen'},{label:'Toner/Serum',value:'toner'},{label:'Facial wash/Cleanser',value:'cleanser'},{label:'None',value:'none'}], isRequired: true },
  { sectionLabel: S('Practices'), orderIndex: 27, questionText: 'Where do you usually get information about cosmetic products?', questionType: 'single_choice',
    options: [{label:'Social media (TikTok, Instagram, YouTube)',value:'social_media'},{label:'Friends/Peers',value:'friends'},{label:'Family members',value:'family'},{label:'Dermatologist/Doctor',value:'dermatologist'},{label:'Television/Magazines',value:'tv'},{label:'Product packaging/Labels',value:'packaging'}], isRequired: true },
  { sectionLabel: S('Practices'), orderIndex: 28, questionText: 'Do you read the ingredients/labels before purchasing cosmetic products?', questionType: 'single_choice',
    options: [{label:'Always',value:'always'},{label:'Sometimes',value:'sometimes'},{label:'Rarely',value:'rarely'},{label:'Never',value:'never'}], isRequired: true },
  { sectionLabel: S('Practices'), orderIndex: 29, questionText: 'Do you remove your makeup/cosmetics before sleeping?', questionType: 'single_choice',
    options: [{label:'Always',value:'always'},{label:'Sometimes',value:'sometimes'},{label:'Rarely',value:'rarely'},{label:'Never',value:'never'},{label:'I do not wear makeup',value:'no_makeup'}], isRequired: true },
  { sectionLabel: S('Practices'), orderIndex: 30, questionText: 'Do you share cosmetic products with others (friends, family)?', questionType: 'single_choice',
    options: [{label:'Always',value:'always'},{label:'Sometimes',value:'sometimes'},{label:'Rarely',value:'rarely'},{label:'Never',value:'never'}], isRequired: true },
  { sectionLabel: S('Practices'), orderIndex: 31, questionText: 'How often do you clean your makeup brushes/applicators?', questionType: 'single_choice',
    options: [{label:'After every use',value:'every_use'},{label:'Weekly',value:'weekly'},{label:'Monthly',value:'monthly'},{label:'Rarely/Never',value:'rarely'},{label:'I do not use brushes',value:'no_brushes'}], isRequired: true },
  { sectionLabel: S('Practices'), orderIndex: 32, questionText: 'Do you use expired cosmetic products?', questionType: 'single_choice',
    options: [{label:'Yes, regularly',value:'yes_regularly'},{label:'Yes, occasionally',value:'yes_occasionally'},{label:'No, never',value:'no_never'},{label:"I don't check expiry dates",value:'dont_check'}], isRequired: true },
  { sectionLabel: S('Practices'), orderIndex: 33, questionText: 'Do you conduct a patch test before using a new cosmetic product?', questionType: 'single_choice',
    options: [{label:'Always',value:'always'},{label:'Sometimes',value:'sometimes'},{label:'Rarely',value:'rarely'},{label:'Never',value:'never'}], isRequired: true },
  { sectionLabel: S('Practices'), orderIndex: 34, questionText: 'When you experience acne breakouts, what do you usually do?', questionType: 'single_choice',
    options: [{label:'Apply more makeup to cover it',value:'more_makeup'},{label:'Seek advice from a dermatologist',value:'dermatologist'},{label:'Stop using cosmetics temporarily',value:'stop_cosmetics'},{label:'Pop/squeeze the pimples',value:'pop_pimples'},{label:'Apply home remedies',value:'home_remedies'},{label:'Do nothing',value:'nothing'}], isRequired: true },
  { sectionLabel: S('Practices'), orderIndex: 35, questionText: 'Have you ever changed or stopped using a cosmetic product due to acne breakouts?', questionType: 'single_choice',
    options: [{label:'Yes',value:'yes'},{label:'No',value:'no'},{label:'Not sure',value:'not_sure'}], isRequired: true },

  // ═══════════════════════════════════════════════════
  //  SECTION E — Learned Correlation Between Cosmetics and Acne (5 questions)
  // ═══════════════════════════════════════════════════
  { sectionLabel: S('Correlation'), orderIndex: 36, questionText: 'I believe the cosmetics I use have contributed to my acne breakouts.', questionType: 'likert',
    options: [{label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5}], isRequired: true },
  { sectionLabel: S('Correlation'), orderIndex: 37, questionText: 'I have noticed a relationship between specific cosmetic products and worsening of my acne.', questionType: 'likert',
    options: [{label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5}], isRequired: true },
  { sectionLabel: S('Correlation'), orderIndex: 38, questionText: 'I think the frequency of cosmetic use is related to the severity of my acne.', questionType: 'likert',
    options: [{label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5}], isRequired: true },
  { sectionLabel: S('Correlation'), orderIndex: 39, questionText: 'I have developed acne in areas where I apply cosmetics most often.', questionType: 'likert',
    options: [{label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5}], isRequired: true },
  { sectionLabel: S('Correlation'), orderIndex: 40, questionText: 'I believe switching to non-comedogenic cosmetics helped reduce my acne.', questionType: 'likert',
    options: [{label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5}], isRequired: true },
];

async function seedDatabase() {
  const { getDatabaseConfig } = require('./client');
  if (getDatabaseConfig().kind === 'postgres') {
    const { SEED_DOCTOR_EMAIL, SEED_ADMIN_EMAIL, SEED_DOCTOR_PASSWORD, SEED_ADMIN_PASSWORD } = process.env;
    if (!SEED_DOCTOR_EMAIL || !SEED_ADMIN_EMAIL || SEED_DOCTOR_EMAIL.toLowerCase() === SEED_ADMIN_EMAIL.toLowerCase() ||
        (SEED_DOCTOR_PASSWORD?.length ?? 0) < 8 || (SEED_ADMIN_PASSWORD?.length ?? 0) < 8) {
      throw new Error('Set distinct SEED_DOCTOR_EMAIL / SEED_ADMIN_EMAIL and passwords of at least 8 characters before seeding the hosted database.');
    }
  }
  const doctorEmail = (process.env.SEED_DOCTOR_EMAIL || 'manjushree').trim().toLowerCase();
  const doctorPass = process.env.SEED_DOCTOR_PASSWORD || 'manju@664';
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'manjushree').trim().toLowerCase();
  const adminPass = process.env.SEED_ADMIN_PASSWORD || 'manju@664';

  // Always sync password + role from env so a changed credential actually works.
  const doctorHash = await bcrypt.hash(doctorPass, 10);
  const adminHash = await bcrypt.hash(adminPass, 10);
  await prisma.adminUser.upsert({
    where: { email: doctorEmail },
    update: { passwordHash: doctorHash, role: 'doctor' },
    create: { email: doctorEmail, passwordHash: doctorHash, role: 'doctor' },
  });
  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { passwordHash: adminHash, role: 'super_admin' },
    create: { email: adminEmail, passwordHash: adminHash, role: 'super_admin' },
  });

  // Extra super-admin account (used on the live site).
  const extraEmail = (process.env.SEED_EXTRA_EMAIL || 'Dermat@119').trim().toLowerCase();
  const extraPass = process.env.SEED_EXTRA_PASSWORD || 'manju@116';
  if (extraEmail && extraEmail !== doctorEmail && extraEmail !== adminEmail) {
    const extraHash = await bcrypt.hash(extraPass, 10);
    await prisma.adminUser.upsert({
      where: { email: extraEmail },
      update: { passwordHash: extraHash, role: 'super_admin' },
      create: { email: extraEmail, passwordHash: extraHash, role: 'super_admin' },
    });
  }

  const existing = await prisma.consentText.findFirst({ where: { isActive: true } });
  if (!existing) {
    await prisma.consentText.create({ data: { version: 1, content: CONSENT_TEXT, isActive: true } });
  }

  const count = await prisma.question.count();
  if (count === 0) {
    for (const q of QUESTIONS) {
      await prisma.question.create({ data: { ...q, options: q.options ? JSON.stringify(q.options) : null, setVersion: 1 } });
    }
    console.log(`Seeded ${QUESTIONS.length} questions`);
  } else {
    console.log(`Questions already seeded (${count}), skipping`);
  }
  return { doctorEmail, adminEmail, extraEmail, questions: Math.max(count, QUESTIONS.length) };
}

if (require.main === module) {
  seedDatabase()
    .then((info) => console.log('Seed done:', info))
    .catch((e) => { console.error(e); process.exitCode = 1; })
    .finally(() => prisma.$disconnect());
}

module.exports = { seedDatabase };



