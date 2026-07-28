import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
  category: {
    type: String,
    required: true,
    enum: ['food', 'petrol', 'rent', 'utilities', 'entertainment', 'salary', 'other']
  },
  type: {
    type: String,
    enum: ['expense', 'income'],
    default: 'expense'
  },
  date: { type: Date, default: Date.now }
}, { timestamps: true });

// --- PROFESSIONAL INDEXING ---
// Weekly, Monthly, Yearly ക്വറികൾ വളരെ വേഗത്തിൽ നടക്കാൻ Indexing ഉപയോഗിക്കുന്നു
expenseSchema.index({ user: 1, date: -1 });
expenseSchema.index({ user: 1, category: 1, date: -1 });

export default mongoose.model('Expense', expenseSchema);