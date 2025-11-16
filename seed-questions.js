const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';

const sampleQuestions = [
  // Biology
  {
    topic: 'Biology',
    difficulty: 'easy',
    question: 'What is the basic unit of life?',
    options: ['Cell', 'Atom', 'Molecule', 'Organ'],
    correctAnswer: 0,
    explanation: 'The cell is the smallest unit of life and the fundamental building block of all living organisms.',
  },
  {
    topic: 'Biology',
    difficulty: 'medium',
    question: 'What is the process by which plants make their own food?',
    options: ['Respiration', 'Photosynthesis', 'Fermentation', 'Digestion'],
    correctAnswer: 1,
    explanation: 'Photosynthesis is the process where plants use light energy to convert carbon dioxide and water into glucose.',
  },
  {
    topic: 'Biology',
    difficulty: 'hard',
    question: 'What is the name of the protein in red blood cells that carries oxygen?',
    options: ['Albumin', 'Hemoglobin', 'Myoglobin', 'Chlorophyll'],
    correctAnswer: 1,
    explanation: 'Hemoglobin is an iron-rich protein that binds oxygen in the lungs and releases it in tissues.',
  },
  // Mathematics
  {
    topic: 'Mathematics',
    difficulty: 'easy',
    question: 'What is 5 + 3?',
    options: ['8', '7', '9', '6'],
    correctAnswer: 0,
    explanation: '5 + 3 = 8',
  },
  {
    topic: 'Mathematics',
    difficulty: 'medium',
    question: 'What is the square root of 144?',
    options: ['10', '12', '14', '13'],
    correctAnswer: 1,
    explanation: 'The square root of 144 is 12, because 12 × 12 = 144.',
  },
  {
    topic: 'Mathematics',
    difficulty: 'hard',
    question: 'What is the integral of 2x with respect to x?',
    options: ['x', '2x', 'x²', '2x²'],
    correctAnswer: 2,
    explanation: 'The integral of 2x is x² + C, where C is the constant of integration.',
  },
  // History
  {
    topic: 'History',
    difficulty: 'easy',
    question: 'In which year did World War II end?',
    options: ['1943', '1944', '1945', '1946'],
    correctAnswer: 2,
    explanation: 'World War II ended in 1945 with the surrender of Japan in September.',
  },
  {
    topic: 'History',
    difficulty: 'medium',
    question: 'Who was the first President of the United States?',
    options: ['Thomas Jefferson', 'George Washington', 'John Adams', 'James Madison'],
    correctAnswer: 1,
    explanation: 'George Washington was the first President of the United States, serving from 1789 to 1797.',
  },
  {
    topic: 'History',
    difficulty: 'hard',
    question: 'What year did the Treaty of Westphalia end the Thirty Years War?',
    options: ['1643', '1646', '1648', '1650'],
    correctAnswer: 2,
    explanation: 'The Treaty of Westphalia was signed in 1648, ending the Thirty Years War and establishing the modern international system.',
  },
];

async function seedQuestions() {
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');
    
    const db = client.db('adaptive-learning');
    const collection = db.collection('questions');

    // Skip clearing - just insert new questions
    console.log('📝 Inserting questions...');

    // Add timestamp and createdBy
    const questionsWithMetadata = sampleQuestions.map((q) => ({
      ...q,
      createdBy: 'system',
      createdAt: new Date(),
    }));

    const result = await collection.insertMany(questionsWithMetadata);
    console.log(`✅ Successfully seeded ${result.insertedCount} questions`);
    
    // Verify the data
    const count = await collection.countDocuments();
    console.log(`📊 Total questions in database: ${count}`);
    
  } catch (error) {
    console.error('❌ Error seeding questions:', error);
  } finally {
    await client.close();
    console.log('🔌 Database connection closed');
  }
}

seedQuestions();