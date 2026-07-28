import Expense from '../models/Expense.js';

// 1. പുതിയ ചിലവ് അല്ലെങ്കിൽ വരുമാനം ചേർക്കാൻ
export const addExpense = async (req, res) => {
  try {
    const { title, amount, category, type, date } = req.body;
    const expense = await Expense.create({
      user: req.user._id,
      title,
      amount,
      category,
      type: type || 'expense',
      date: date || Date.now()
    });
    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. ദിവസേന / ആഴ്ചതോറും / മാസത്തിലോ ഉള്ള ചിലവുകളും ഉപദേശങ്ങളും കണക്കാക്കാൻ
export const getAnalytics = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const matchStage = {
      user: req.user._id,
      date: { $gte: new Date(startDate), $lte: new Date(endDate) }
    };

    // MongoDB Aggregation വഴി കാറ്റഗറി തിരിച്ചു തുക കണക്കാക്കുന്നു
    const breakdown = await Expense.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$category',
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    // ശമ്പളം / വരുമാനം കണക്കാക്കുന്നു
    const totalIncome = breakdown
      .filter(i => i._id === 'salary')
      .reduce((acc, curr) => acc + curr.totalAmount, 0) || req.user.monthlySalary;

    // ആകെ ചിലവുകൾ കണക്കാക്കുന്നു
    const totalExpense = breakdown
      .filter(i => i._id !== 'salary')
      .reduce((acc, curr) => acc + curr.totalAmount, 0);

    // ബാക്കി വരുന്ന സമ്പാദ്യം (Savings)
    const savings = totalIncome - totalExpense;

    // --- 50/30/20 FINANCIAL GUIDANCE ENGINE ---
    const insights = [];

    if (totalIncome > 0) {
      const expenseRatio = totalExpense / totalIncome;
      const savingsRatio = savings / totalIncome;

      // 1. അനാവശ്യ ചിലവുകൾ ഉണ്ടോ എന്ന് കണ്ടെത്താൻ
      if (expenseRatio > 0.8) {
        insights.push("ശ്രദ്ധിക്കുക! വരുമാനത്തിന്റെ 80%-ൽ അധികം നിങ്ങൾ ചിലവാക്കുന്നുണ്ട്. Entertainment, മറ്റ് അനാവശ്യ ചിലവുകൾ കുറയ്ക്കാൻ ശ്രമിക്കുക.");
      } else {
        insights.push("മികച്ച ചിലവഴിക്കൽ രീതി! വരുമാനത്തിന്റെ 80%-ൽ താഴെയാണ് നിങ്ങളുടെ ചിലവുകൾ.");
      }

      // 2. സമ്പാദ്യം കുറവാണോ എന്ന് പരിശോധിക്കാൻ (20% Savings Rule)
      if (savingsRatio < 0.2) {
        insights.push("നിങ്ങളുടെ സമ്പാദ്യം 20%-ൽ കുറവാണ്. ഭാവി ആവശ്യങ്ങൾക്കായി കുറഞ്ഞത് 20% സമ്പാദിക്കാൻ ശ്രദ്ധിക്കുക.");
      } else {
        insights.push("അഭിനന്ദനങ്ങൾ! നിങ്ങൾ ശുപാർശ ചെയ്ത 20%+ സമ്പാദ്യ ലക്ഷ്യം കൈവരിച്ചിട്ടുണ്ട്.");
      }

      // 3. പെട്രോൾ, ഫുഡ് ചിലവുകൾ വിശകലനം ചെയ്യാൻ
      const foodAndPetrol = breakdown
        .filter(b => b._id === 'food' || b._id === 'petrol')
        .reduce((acc, curr) => acc + curr.totalAmount, 0);

      if (foodAndPetrol / totalIncome > 0.3) {
        insights.push("ഭക്ഷണം, ഇന്ധനം എന്നിവയ്ക്കായി വരുമാനത്തിന്റെ 30%-ൽ കൂടുതൽ ചിലവാകുന്നുണ്ട്.");
      }
    } else {
      insights.push("നിങ്ങളുടെ ശമ്പളമോ വരുമാനമോ ആപ്പ് പ്രൊഫൈലിൽ നൽകുക.");
    }

    res.json({
      summary: { totalIncome, totalExpense, savings },
      breakdown,
      insights
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. ഒരു ചിലവ് ഒഴിവാക്കാൻ (Delete Expense)
export const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: 'വിവരങ്ങൾ കണ്ടെത്താനായില്ല' });
    }

    // ഇത് ചെയ്ത ആളുടെ ചിലവ് തന്നെയാണോ എന്ന് ഉറപ്പുവരുത്താൻ
    if (expense.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'അനുമതിയില്ല' });
    }

    await expense.deleteOne();
    res.json({ message: 'ചിലവ് വിജയകരമായി ഒഴിവാക്കി' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};