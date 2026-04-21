const Progress = require("../models/Progress");
const Habit = require("../models/Habit");
const User = require("../models/User");

const calculateLevel = (points) => {
  return Math.floor(points / 100) + 1;
};

const getYesterdayDate = () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return yesterday.toISOString().split("T")[0];
};

const addBadgeIfNotExists = (user, badgeName) => {
  if (!user.badges.includes(badgeName)) {
    user.badges.push(badgeName);
  }
};

const markHabitCompleted = async (req, res) => {
  try {
    const { habitId } = req.body;

    if (!habitId) {
      return res.status(400).json({ message: "habitId is required" });
    }

    const habit = await Habit.findById(habitId);

    if (!habit) {
      return res.status(404).json({ message: "Habit not found" });
    }

    if (habit.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const today = new Date().toISOString().split("T")[0];
    const yesterday = getYesterdayDate();

    const existingProgress = await Progress.findOne({
      user: req.user._id,
      habit: habitId,
      date: today,
    });

    if (existingProgress) {
      return res.status(400).json({ message: "Habit already marked for today" });
    }

    const progress = await Progress.create({
      user: req.user._id,
      habit: habitId,
      date: today,
      completed: true,
    });

    if (habit.lastCompletedDate === yesterday) {
      habit.streak += 1;
    } else {
      habit.streak = 1;
    }

    habit.lastCompletedDate = today;
    await habit.save();

    const user = await User.findById(req.user._id);
    user.points += 10;
    user.level = calculateLevel(user.points);

    // Badges
    addBadgeIfNotExists(user, "First Step");

    if (habit.streak >= 3) {
      addBadgeIfNotExists(user, "3-Day Streak");
    }

    if (habit.streak >= 7) {
      addBadgeIfNotExists(user, "7-Day Streak");
    }

    if (user.points >= 100) {
      addBadgeIfNotExists(user, "100 Points");
    }

    await user.save();

    res.status(201).json({
      message: "Habit marked as completed",
      progress,
      points: user.points,
      level: user.level,
      streak: habit.streak,
      badges: user.badges,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getProgress = async (req, res) => {
  try {
    const progress = await Progress.find({ user: req.user._id })
      .populate("habit", "title category")
      .sort({ createdAt: -1 });

    res.status(200).json(progress);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getStats = async (req, res) => {
  try {
    const habits = await Habit.find({ user: req.user._id });
    const progress = await Progress.find({ user: req.user._id });

    const totalHabits = habits.length;
    const completedCount = progress.length;
    const activeHabits = habits.filter((habit) => habit.isActive).length;
    const longestStreak = habits.length
      ? Math.max(...habits.map((habit) => habit.streak || 0))
      : 0;

    const categoryStats = {};
    habits.forEach((habit) => {
      const category = habit.category || "General";
      categoryStats[category] = (categoryStats[category] || 0) + 1;
    });

    res.status(200).json({
      totalHabits,
      activeHabits,
      completedCount,
      longestStreak,
      categoryStats,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  markHabitCompleted,
  getProgress,
  getStats,
};