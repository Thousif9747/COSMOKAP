const { PrismaClient } = require('./node_modules/@prisma/client');
const p = new PrismaClient();

const CONSENT = `INFORMED CONSENT FORM

1. Study Title:
Knowledge, Attitude and Practices on the use of Cosmetics among young adults
A Cross-Sectional App Based Study in Mandya

2. Name & Phone of Guide & Student:
Dr. Manjushri K.R. — 7624944664
Dr. Harish M.R. — 9448323157

3. Purpose of this study:
To evaluate the Knowledge, Attitude and Practices on the use of cosmetics and its association with Acne vulgaris.

4. If I participate in this study, I will be 1 among 1160 study participants.

5. If I participate in this study, what should I do & what will they do to me:
• Answer questions regarding my general and medical details
• Allow access to my details through an app

6. I can ask any doubts regarding the study.

7. My participation in the study will be for about 1 hour.

8. This research is beneficial to me and other people.

9. My participation is voluntary.

10. I can withdraw from the study at any time without giving any reason.

11. I will not pay any money and will not receive any money for participating in this study.

12. My acceptance / refusal to participate will not affect my treatment in any way.

13. My personal information will be maintained confidential.

14. I can complain to Institution Ethics Committee, MIMS, Mandya.

15. I voluntarily give informed consent to participate in this study.

Name:
Age:            __________ yrs
Address:
Signature:
Date:`;

(async () => {
  const latest = await p.consentText.findFirst({ orderBy: { version: 'desc' } });
  const nextVer = (latest?.version || 0) + 1;
  await p.consentText.updateMany({ where: { isActive: true }, data: { isActive: false } });
  const doc = await p.consentText.create({ data: { version: nextVer, content: CONSENT, isActive: true } });
  console.log('Consent v' + doc.version + ' saved as active (id=' + doc.id + ')');
  await p.$disconnect();
})().catch(e => { console.error(e); process.exit(1); });
