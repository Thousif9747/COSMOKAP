// Offline demo fallback: used only when the backend API is unreachable.
// When the backend is up, the live API is used instead and this is ignored.

// Helper factory — defined first so DEMO_QUESTIONS below can call it.
const q = (id, sectionLabel, orderIndex, questionText, questionType, options, isRequired = true) => ({
  id, sectionLabel, orderIndex, questionText, questionType, options: options || null, isRequired, isActive: true,
});

export const DEMO_QUESTIONS = [
  // ═══════════════════════════════════════════════════
  //  SECTION A — About You (6 questions)
  // ═══════════════════════════════════════════════════
  q('demo-q1', 'About You', 0, 'What is your age?', 'single_choice', [
    {label:'18–19 years',value:'18-19'},{label:'20–22 years',value:'20-22'},{label:'22–24 years',value:'22-24'},
  ]),
  q('demo-q2', 'About You', 1, 'What is your gender?', 'single_choice', [
    {label:'Male',value:'male'},{label:'Female',value:'female'},{label:'Prefer not to say',value:'prefer_not_say'},
  ]),
  q('demo-q3', 'About You', 2, 'What is your present academic year level?', 'single_choice', [
    {label:'Pre-University',value:'pre_university'},{label:'University',value:'university'},{label:'Job',value:'job'},
  ]),
  q('demo-q4', 'About You', 3, 'What is your skin type?', 'single_choice', [
    {label:'Oily',value:'oily'},{label:'Dry',value:'dry'},{label:'Combination',value:'combination'},{label:'Normal',value:'normal'},{label:'Sensitive',value:'sensitive'},{label:'Not sure',value:'not_sure'},
  ]),
  q('demo-q5', 'About You', 4, 'Have you ever had acne vulgaris (pimples/breakouts)?', 'single_choice', [
    {label:'Yes, currently',value:'yes_currently'},{label:'Yes, in the past',value:'yes_past'},{label:'No, never',value:'no_never'},
  ]),
  q('demo-q6', 'About You', 5, 'If so, please describe the severity of your acne?', 'single_choice', [
    {label:'Mild (few pimples)',value:'mild'},{label:'Moderate (several pimples)',value:'moderate'},{label:'Severe (many pimples/cysts)',value:'severe'},{label:'Not applicable',value:'na'},
  ]),

  // ═══════════════════════════════════════════════════
  //  SECTION B — Knowledge on Cosmetics and Acne (9 questions)
  // ═══════════════════════════════════════════════════
  q('demo-q7', 'Knowledge', 6, 'Cosmetics are products used on the skin, hair, or nails.', 'single_choice', [
    {label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'},
  ]),
  q('demo-q8', 'Knowledge', 7, 'Acne vulgaris is a long standing skin condition involving the hair follicles.', 'single_choice', [
    {label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'},
  ]),
  q('demo-q9', 'Knowledge', 8, 'Few cosmetic products (e.g., comedogenic substances) can clog pores and cause acne.', 'single_choice', [
    {label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'},
  ]),
  q('demo-q10', 'Knowledge', 9, 'Oil-free and non-comedogenic cosmetic products are always safer for acne-prone skin.', 'single_choice', [
    {label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'},
  ]),
  q('demo-q11', 'Knowledge', 10, 'Cosmetics like foundation and concealer can increase the worsening of existing acne.', 'single_choice', [
    {label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'},
  ]),
  q('demo-q12', 'Knowledge', 11, 'Sharing cosmetics among others can spread bacteria and aggravate acne.', 'single_choice', [
    {label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'},
  ]),
  q('demo-q13', 'Knowledge', 12, 'Sleeping with makeup on can cause acne breakouts.', 'single_choice', [
    {label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'},
  ]),
  q('demo-q14', 'Knowledge', 13, "Products labeled 'natural' or 'organic' are always safe options for acne-prone skin.", 'single_choice', [
    {label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'},
  ]),
  q('demo-q15', 'Knowledge', 14, 'Repeated washing of the face with harsh soaps can worsen acne.', 'single_choice', [
    {label:'True',value:'true'},{label:'False',value:'false'},{label:'Unsure',value:'unsure'},
  ]),

  // ═══════════════════════════════════════════════════
  //  SECTION C — Attitude Toward Cosmetics and Acne (10 questions)
  // ═══════════════════════════════════════════════════
  q('demo-q16', 'Attitude', 15, 'I believe cosmetics play an essential role in my daily physical appearance.', 'likert', [
    {label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5},
  ]),
  q('demo-q17', 'Attitude', 16, 'I get influenced by social media content to use cosmetics regularly.', 'likert', [
    {label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5},
  ]),
  q('demo-q18', 'Attitude', 17, 'I know my skin type and always choose cosmetics based on that.', 'likert', [
    {label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5},
  ]),
  q('demo-q19', 'Attitude', 18, 'I believe frequent usage of cosmetics can harm my skin.', 'likert', [
    {label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5},
  ]),
  q('demo-q20', 'Attitude', 19, 'I would always stop using a particular cosmetic product if I know that it caused my acne.', 'likert', [
    {label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5},
  ]),
  q('demo-q21', 'Attitude', 20, 'I think consulting a dermatologist is necessary before using new cosmetics.', 'likert', [
    {label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5},
  ]),
  q('demo-q22', 'Attitude', 21, 'I feel embarrassed about my acne and use cosmetics to cover it up.', 'likert', [
    {label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5},
  ]),
  q('demo-q23', 'Attitude', 22, 'I believe in advertisements showed on television or social media.', 'likert', [
    {label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5},
  ]),
  q('demo-q24', 'Attitude', 23, 'I think reading product labels before using cosmetics is important.', 'likert', [
    {label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5},
  ]),
  q('demo-q25', 'Attitude', 24, 'I am willing to pay more for cosmetics that are safe for acne-prone skin.', 'likert', [
    {label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5},
  ]),

  // ═══════════════════════════════════════════════════
  //  SECTION D — Practices in the Use of Cosmetics (10 questions)
  // ═══════════════════════════════════════════════════
  q('demo-q26', 'Practices', 25, 'How often do you use cosmetic products?', 'single_choice', [
    {label:'Daily',value:'daily'},{label:'3–5 times a week',value:'3-5_week'},{label:'1–2 times a week',value:'1-2_week'},{label:'Occasionally',value:'occasionally'},{label:'Never',value:'never'},
  ]),
  q('demo-q27', 'Practices', 26, 'What cosmetic products do you regularly use? (Select all that apply)', 'multi_select', [
    {label:'Foundation/Concealer',value:'foundation'},{label:'Powder/Blush/Bronzer',value:'powder'},{label:'Lip products (lipstick, gloss)',value:'lip'},{label:'Eye makeup (mascara, eyeliner, eyeshadow)',value:'eye'},{label:'Moisturizer/Lotion',value:'moisturizer'},{label:'Sunscreen',value:'sunscreen'},{label:'Toner/Serum',value:'toner'},{label:'Facial wash/Cleanser',value:'cleanser'},{label:'None',value:'none'},
  ]),
  q('demo-q28', 'Practices', 27, 'Where do you usually get information about cosmetic products?', 'single_choice', [
    {label:'Social media (TikTok, Instagram, YouTube)',value:'social_media'},{label:'Friends/Peers',value:'friends'},{label:'Family members',value:'family'},{label:'Dermatologist/Doctor',value:'dermatologist'},{label:'Television/Magazines',value:'tv'},{label:'Product packaging/Labels',value:'packaging'},
  ]),
  q('demo-q29', 'Practices', 28, 'Do you read the ingredients/labels before purchasing cosmetic products?', 'single_choice', [
    {label:'Always',value:'always'},{label:'Sometimes',value:'sometimes'},{label:'Rarely',value:'rarely'},{label:'Never',value:'never'},
  ]),
  q('demo-q30', 'Practices', 29, 'Do you remove your makeup/cosmetics before sleeping?', 'single_choice', [
    {label:'Always',value:'always'},{label:'Sometimes',value:'sometimes'},{label:'Rarely',value:'rarely'},{label:'Never',value:'never'},{label:'I do not wear makeup',value:'no_makeup'},
  ]),
  q('demo-q31', 'Practices', 30, 'Do you share cosmetic products with others (friends, family)?', 'single_choice', [
    {label:'Always',value:'always'},{label:'Sometimes',value:'sometimes'},{label:'Rarely',value:'rarely'},{label:'Never',value:'never'},
  ]),
  q('demo-q32', 'Practices', 31, 'How often do you clean your makeup brushes/applicators?', 'single_choice', [
    {label:'After every use',value:'every_use'},{label:'Weekly',value:'weekly'},{label:'Monthly',value:'monthly'},{label:'Rarely/Never',value:'rarely'},{label:'I do not use brushes',value:'no_brushes'},
  ]),
  q('demo-q33', 'Practices', 32, 'Do you use expired cosmetic products?', 'single_choice', [
    {label:'Yes, regularly',value:'yes_regularly'},{label:'Yes, occasionally',value:'yes_occasionally'},{label:'No, never',value:'no_never'},{label:"I don't check expiry dates",value:'dont_check'},
  ]),
  q('demo-q34', 'Practices', 33, 'Do you conduct a patch test before using a new cosmetic product?', 'single_choice', [
    {label:'Always',value:'always'},{label:'Sometimes',value:'sometimes'},{label:'Rarely',value:'rarely'},{label:'Never',value:'never'},
  ]),
  q('demo-q35', 'Practices', 34, 'When you experience acne breakouts, what do you usually do?', 'single_choice', [
    {label:'Apply more makeup to cover it',value:'more_makeup'},{label:'Seek advice from a dermatologist',value:'dermatologist'},{label:'Stop using cosmetics temporarily',value:'stop_cosmetics'},{label:'Pop/squeeze the pimples',value:'pop_pimples'},{label:'Apply home remedies',value:'home_remedies'},{label:'Do nothing',value:'nothing'},
  ]),
  q('demo-q36', 'Practices', 35, 'Have you ever changed or stopped using a cosmetic product due to acne breakouts?', 'single_choice', [
    {label:'Yes',value:'yes'},{label:'No',value:'no'},{label:'Not sure',value:'not_sure'},
  ]),

  // ═══════════════════════════════════════════════════
  //  SECTION E — Learned Correlation Between Cosmetics and Acne (5 questions)
  // ═══════════════════════════════════════════════════
  q('demo-q37', 'Correlation', 36, 'I believe the cosmetics I use have contributed to my acne breakouts.', 'likert', [
    {label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5},
  ]),
  q('demo-q38', 'Correlation', 37, 'I have noticed a relationship between specific cosmetic products and worsening of my acne.', 'likert', [
    {label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5},
  ]),
  q('demo-q39', 'Correlation', 38, 'I think the frequency of cosmetic use is related to the severity of my acne.', 'likert', [
    {label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5},
  ]),
  q('demo-q40', 'Correlation', 39, 'I have developed acne in areas where I apply cosmetics most often.', 'likert', [
    {label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5},
  ]),
  q('demo-q41', 'Correlation', 40, 'I believe switching to non-comedogenic cosmetics helped reduce my acne.', 'likert', [
    {label:'Strongly Agree',value:1},{label:'Agree',value:2},{label:'Neutral',value:3},{label:'Disagree',value:4},{label:'Strongly Disagree',value:5},
  ]),
];

export const DEMO_CONSENT = {
  version: 2,
  requireIdentity: false,
  demoMode: true,
  content: `INFORMED CONSENT FORM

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

15. I voluntarily give informed consent to participate in this study.`,
};
