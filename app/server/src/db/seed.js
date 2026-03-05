const { db, sqlite } = require('./index');
const { 
  students, subjects, units, chapters, questions,
  pastPapers 
} = require('./schema');
const bcrypt = require('bcryptjs');

async function seed() {
  console.log('Starting database seed...');

  // Create admin user
  const adminId = 'admin-0000-0000-0000-000000000000';
  const adminPassword = await bcrypt.hash('Admin@1234', 12);
  
  try {
    await db.insert(students).values({
      id: adminId,
      fullName: 'System Administrator',
      email: 'admin@shikhshapath.in',
      passwordHash: adminPassword,
      medium: 'en',
      stream: 'science',
      isVerified: true,
      role: 'admin',
    });
    console.log('Created admin user: admin@shikhshapath.in / Admin@1234');
  } catch (e) {
    console.log('Admin user already exists');
  }

  // Create teacher user
  const teacherId = 'teacher-0000-0000-0000-000000000000';
  const teacherPassword = await bcrypt.hash('Teacher@1234', 12);
  
  try {
    await db.insert(students).values({
      id: teacherId,
      fullName: 'Content Teacher',
      email: 'teacher@shikhshapath.in',
      passwordHash: teacherPassword,
      medium: 'en',
      stream: 'science',
      isVerified: true,
      role: 'teacher',
    });
    console.log('Created teacher user: teacher@shikhshapath.in / Teacher@1234');
  } catch (e) {
    console.log('Teacher user already exists');
  }

  // Create test student
  const studentId = 'student-0000-0000-0000-000000000000';
  const studentPassword = await bcrypt.hash('Student@1234', 12);
  
  try {
    await db.insert(students).values({
      id: studentId,
      fullName: 'Test Student',
      email: 'student@shikhshapath.in',
      passwordHash: studentPassword,
      medium: 'en',
      stream: 'science',
      isVerified: true,
      role: 'student',
    });
    console.log('Created test student: student@shikhshapath.in / Student@1234');
  } catch (e) {
    console.log('Test student already exists');
  }

  // Create subjects for Science stream
  const subjectsData = [
    {
      id: 'subj-physics-0000-0000-000000000000',
      nameEn: 'Physics',
      nameGu: 'ભૌતિકવિજ્ઞાન',
      stream: 'science',
      icon: '⚛️',
    },
    {
      id: 'subj-chemistry-0000-0000-0000000000',
      nameEn: 'Chemistry',
      nameGu: 'રસાયણવિજ્ઞાન',
      stream: 'science',
      icon: '⚗️',
    },
    {
      id: 'subj-biology-0000-0000-00000000000',
      nameEn: 'Biology',
      nameGu: 'જીવવિજ્ઞાન',
      stream: 'science',
      icon: '🧬',
    },
    {
      id: 'subj-maths-0000-0000-0000000000000',
      nameEn: 'Mathematics',
      nameGu: 'ગણિત',
      stream: 'maths',
      icon: '📐',
    },
  ];

  for (const subject of subjectsData) {
    try {
      await db.insert(subjects).values(subject);
      console.log(`Created subject: ${subject.nameEn}`);
    } catch (e) {
      console.log(`Subject ${subject.nameEn} already exists`);
    }
  }

  // Create units for Physics
  const physicsUnits = [
    { id: 'unit-phys-01-0000-0000-0000000000', nameEn: 'Electric Charge and Fields', nameGu: 'વિદ્યુત આવેશ અને ક્ષેત્રો', subjectId: subjectsData[0].id, orderIndex: 1 },
    { id: 'unit-phys-02-0000-0000-0000000000', nameEn: 'Electrostatic Potential', nameGu: 'વિદ્યુતસ્થાઈ સંભવન', subjectId: subjectsData[0].id, orderIndex: 2 },
    { id: 'unit-phys-03-0000-0000-0000000000', nameEn: 'Current Electricity', nameGu: 'વિદ્યુત પ્રવાહ', subjectId: subjectsData[0].id, orderIndex: 3 },
  ];

  for (const unit of physicsUnits) {
    try {
      await db.insert(units).values(unit);
      console.log(`Created unit: ${unit.nameEn}`);
    } catch (e) {
      console.log(`Unit ${unit.nameEn} already exists`);
    }
  }

  // Create chapters for Physics Unit 1
  const physicsChapters = [
    { id: 'chap-phys-01-0000-0000-000000000', nameEn: 'Electric Charges', nameGu: 'વિદ્યુત આવેશો', unitId: physicsUnits[0].id, subjectId: subjectsData[0].id, orderIndex: 1 },
    { id: 'chap-phys-02-0000-0000-000000000', nameEn: 'Electric Field', nameGu: 'વિદ્યુત ક્ષેત્ર', unitId: physicsUnits[0].id, subjectId: subjectsData[0].id, orderIndex: 2 },
    { id: 'chap-phys-03-0000-0000-000000000', nameEn: 'Gauss Law', nameGu: 'ગોસનો નિયમ', unitId: physicsUnits[0].id, subjectId: subjectsData[0].id, orderIndex: 3 },
  ];

  for (const chapter of physicsChapters) {
    try {
      await db.insert(chapters).values(chapter);
      console.log(`Created chapter: ${chapter.nameEn}`);
    } catch (e) {
      console.log(`Chapter ${chapter.nameEn} already exists`);
    }
  }

  // Create sample questions for Physics Chapter 1
  const sampleQuestions = [
    // MCQ Questions (Section A)
    {
      id: 'ques-phys-001-0000-0000-00000000',
      subjectId: subjectsData[0].id,
      unitId: physicsUnits[0].id,
      chapterId: physicsChapters[0].id,
      type: 'mcq',
      medium: 'both',
      questionEn: 'What is the SI unit of electric charge?',
      questionGu: 'વિદ્યુત આવેશની SI એકમ શું છે?',
      optionsJson: JSON.stringify(['Coulomb', 'Ampere', 'Volt', 'Ohm']),
      correctOption: 0,
      explanationEn: 'The SI unit of electric charge is Coulomb (C), named after Charles-Augustin de Coulomb.',
      explanationGu: 'વિદ્યુત આવેશની SI એકમ કૂલંબ (C) છે, જે ચાર્લ્સ-ઑગસ્ટિન ડી કૂલંબના નામ પરથી નામાંકિત છે.',
      marks: 1,
      difficulty: 'easy',
      gsebSection: 'A',
      isApproved: true,
      approvedBy: adminId,
    },
    {
      id: 'ques-phys-002-0000-0000-00000000',
      subjectId: subjectsData[0].id,
      unitId: physicsUnits[0].id,
      chapterId: physicsChapters[0].id,
      type: 'mcq',
      medium: 'both',
      questionEn: 'Which of the following is a conductor of electricity?',
      questionGu: 'નીચેનામાંથી કોણ વિદ્યુતનો વાહક છે?',
      optionsJson: JSON.stringify(['Rubber', 'Copper', 'Glass', 'Plastic']),
      correctOption: 1,
      explanationEn: 'Copper is a good conductor of electricity due to its free electrons.',
      explanationGu: 'કોપર તેના મુક્ત ઇલેક્ટ્રોન્સને કારણે વિદ્યુતનો સારો વાહક છે.',
      marks: 1,
      difficulty: 'easy',
      gsebSection: 'A',
      isApproved: true,
      approvedBy: adminId,
    },
    // Short Answer Questions (Section B1 - 2 marks)
    {
      id: 'ques-phys-003-0000-0000-00000000',
      subjectId: subjectsData[0].id,
      unitId: physicsUnits[0].id,
      chapterId: physicsChapters[0].id,
      type: 'short',
      medium: 'both',
      questionEn: 'Define electric charge.',
      questionGu: 'વિદ્યુત આવેશની વ્યાખ્યા આપો.',
      modelAnswerEn: 'Electric charge is a fundamental property of matter that causes it to experience a force when placed in an electromagnetic field. It can be positive or negative.',
      modelAnswerGu: 'વિદ્યુત આવેશ પદાર્થનો એક મૂળભૂત ગુણધર્મ છે જે તેને વિદ્યુતચુંબકીય ક્ષેત્રમાં મૂકવામાં આવે ત્યારે બળ અનુભવવા કારણ બને છે. તે ધનાત્મક અથવા ઋણાત્મક હોઈ શકે છે.',
      marks: 2,
      difficulty: 'easy',
      gsebSection: 'B1',
      isApproved: true,
      approvedBy: adminId,
    },
    {
      id: 'ques-phys-004-0000-0000-00000000',
      subjectId: subjectsData[0].id,
      unitId: physicsUnits[0].id,
      chapterId: physicsChapters[0].id,
      type: 'short',
      medium: 'both',
      questionEn: 'State Coulomb\'s law.',
      questionGu: 'કૂલંબનો નિયમ જણાવો.',
      modelAnswerEn: 'Coulomb\'s law states that the force between two point charges is directly proportional to the product of their magnitudes and inversely proportional to the square of the distance between them.',
      modelAnswerGu: 'કૂલંબનો નિયમ કહે છે કે બે બિંદુ આવેશો વચ્ચેનું બળ તેમના પરિમાણોના ગુણનફળને અનુલક્ષીને સીધું અનુપાતી અને તેમની વચ્ચેના અંતરના વર્ગને વ્યસ્ત અનુપાતી હોય છે.',
      marks: 2,
      difficulty: 'medium',
      gsebSection: 'B1',
      isApproved: true,
      approvedBy: adminId,
    },
    // Short Answer Questions (Section B2 - 3 marks)
    {
      id: 'ques-phys-005-0000-0000-00000000',
      subjectId: subjectsData[0].id,
      unitId: physicsUnits[0].id,
      chapterId: physicsChapters[0].id,
      type: 'short',
      medium: 'both',
      questionEn: 'Explain the principle of conservation of charge.',
      questionGu: 'આવેશ સંરક્ષણના સિદ્ધાંતની વ્યાખ્યા કરો.',
      modelAnswerEn: 'The principle of conservation of charge states that the total electric charge in an isolated system remains constant over time. Charge can neither be created nor destroyed, only transferred from one body to another. This is one of the fundamental laws of physics.',
      modelAnswerGu: 'આવેશ સંરક્ષણનો સિદ્ધાંત કહે છે કે અલગ પડેલી પ્રણાલીમાં કુલ વિદ્યુત આવેશ સમય સાથે સ્થિર રહે છે. આવેશનું નિર્માણ કે નાશ થઈ શકતો નથી, તે ફક્ત એક પદાર્થમાંથી બીજામાં સ્થાનાંતરિત થઈ શકે છે. આ ભૌતિકવિજ્ઞાનના મૂળભૂત નિયમોમાંનો એક છે.',
      marks: 3,
      difficulty: 'medium',
      gsebSection: 'B2',
      isApproved: true,
      approvedBy: adminId,
    },
    // Long Answer Questions (Section C - 5 marks)
    {
      id: 'ques-phys-006-0000-0000-00000000',
      subjectId: subjectsData[0].id,
      unitId: physicsUnits[0].id,
      chapterId: physicsChapters[0].id,
      type: 'long',
      medium: 'both',
      questionEn: 'Derive the expression for electric field intensity due to a point charge.',
      questionGu: 'બિંદુ આવેશને કારણે વિદ્યુત ક્ષેત્ર તીવ્રતાના સમીકરણની પ્રાપ્તિ કરો.',
      modelAnswerEn: `Consider a point charge q placed at point O. We want to find the electric field at point P at distance r from O.

1. Place a test charge q₀ at point P.
2. By Coulomb's law, force on q₀ is F = kqq₀/r²
3. Electric field E = F/q₀ = kq/r²
4. In vector form: E⃗ = (kq/r²)r̂
5. Where k = 1/(4πε₀) = 9×10⁹ Nm²/C²
6. The direction is radially outward for positive q and inward for negative q.

This is the expression for electric field due to a point charge.`,
      modelAnswerGu: `બિંદુ O પર મૂકેલા બિંદુ આવેશ q ધ્યાનમાં લો. આપણે O થી અંતર r પર બિંદુ P પર વિદ્યુત ક્ષેત્ર શોધવા માંગીએ છીએ.

1. બિંદુ P પર પરીક્ષણ આવેશ q₀ મૂકો.
2. કૂલંબના નિયમ પ્રમાણે, q₀ પર બળ F = kqq₀/r²
3. વિદ્યુત ક્ષેત્ર E = F/q₀ = kq/r²
4. સદિશ રૂપમાં: E⃗ = (kq/r²)r̂
5. જ્યાં k = 1/(4πε₀) = 9×10⁹ Nm²/C²
6. દિશા ધનાત્મક q માટે ત્રિજ્યાકાર બહાર અને ઋણાત્મક q માટે અંદર હોય છે.

આ બિંદુ આવેશને કારણે વિદ્યુત ક્ષેત્રનું સમીકરણ છે.`,
      marks: 5,
      difficulty: 'hard',
      gsebSection: 'C',
      isApproved: true,
      approvedBy: adminId,
    },
  ];

  // Add more MCQ questions to have enough for mock tests
  for (let i = 7; i <= 30; i++) {
    sampleQuestions.push({
      id: `ques-phys-${String(i).padStart(3, '0')}-0000-0000-00000000`,
      subjectId: subjectsData[0].id,
      unitId: physicsUnits[0].id,
      chapterId: physicsChapters[Math.floor(Math.random() * physicsChapters.length)].id,
      type: 'mcq',
      medium: 'both',
      questionEn: `Sample Physics MCQ Question ${i}`,
      questionGu: `નમૂના ભૌતિકવિજ્ઞાન MCQ પ્રશ્ન ${i}`,
      optionsJson: JSON.stringify(['Option A', 'Option B', 'Option C', 'Option D']),
      correctOption: Math.floor(Math.random() * 4),
      explanationEn: `Explanation for question ${i}`,
      explanationGu: `પ્રશ્ન ${i} માટે સમજૂતી`,
      marks: 1,
      difficulty: ['easy', 'medium', 'hard'][Math.floor(Math.random() * 3)],
      gsebSection: 'A',
      isApproved: true,
      approvedBy: adminId,
    });
  }

  // Add more short questions
  for (let i = 31; i <= 50; i++) {
    sampleQuestions.push({
      id: `ques-phys-${String(i).padStart(3, '0')}-0000-0000-00000000`,
      subjectId: subjectsData[0].id,
      unitId: physicsUnits[Math.floor(Math.random() * physicsUnits.length)].id,
      chapterId: physicsChapters[Math.floor(Math.random() * physicsChapters.length)].id,
      type: 'short',
      medium: 'both',
      questionEn: `Sample Physics Short Answer Question ${i}`,
      questionGu: `નમૂના ભૌતિકવિજ્ઞાન ટૂંકા જવાબ પ્રશ્ન ${i}`,
      modelAnswerEn: `Model answer for question ${i}`,
      modelAnswerGu: `પ્રશ્ન ${i} માટે નમૂના જવાબ`,
      marks: Math.random() > 0.5 ? 2 : 3,
      difficulty: ['easy', 'medium', 'hard'][Math.floor(Math.random() * 3)],
      gsebSection: Math.random() > 0.5 ? 'B1' : 'B2',
      isApproved: true,
      approvedBy: adminId,
    });
  }

  // Add more long questions
  for (let i = 51; i <= 60; i++) {
    sampleQuestions.push({
      id: `ques-phys-${String(i).padStart(3, '0')}-0000-0000-00000000`,
      subjectId: subjectsData[0].id,
      unitId: physicsUnits[Math.floor(Math.random() * physicsUnits.length)].id,
      chapterId: physicsChapters[Math.floor(Math.random() * physicsChapters.length)].id,
      type: 'long',
      medium: 'both',
      questionEn: `Sample Physics Long Answer Question ${i}`,
      questionGu: `નમૂના ભૌતિકવિજ્ઞાન લાંબા જવાબ પ્રશ્ન ${i}`,
      modelAnswerEn: `Detailed model answer for question ${i}`,
      modelAnswerGu: `પ્રશ્ન ${i} માટે વિગતવાર નમૂના જવાબ`,
      marks: 5,
      difficulty: ['medium', 'hard'][Math.floor(Math.random() * 2)],
      gsebSection: 'C',
      isApproved: true,
      approvedBy: adminId,
    });
  }

  for (const question of sampleQuestions) {
    try {
      await db.insert(questions).values(question);
    } catch (e) {
      // Question might already exist
    }
  }
  console.log(`Created ${sampleQuestions.length} sample questions`);

  // Create a past paper
  try {
    await db.insert(pastPapers).values({
      id: 'paper-2023-0000-0000-00000000000',
      subjectId: subjectsData[0].id,
      year: '2023-24',
      medium: 'en',
      questionIdsJson: JSON.stringify(sampleQuestions.slice(0, 20).map(q => q.id)),
      totalMarks: 100,
      durationMinutes: 180,
      isPublished: true,
    });
    console.log('Created sample past paper');
  } catch (e) {
    console.log('Past paper already exists');
  }

  console.log('Database seed completed!');
}

// Run seed if executed directly
if (require.main === module) {
  seed()
    .then(() => {
      console.log('Seed completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seed failed:', error);
      process.exit(1);
    });
}

module.exports = { seed };
