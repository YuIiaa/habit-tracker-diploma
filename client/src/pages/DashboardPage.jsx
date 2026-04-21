import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import StatsCharts from "../components/StatsCharts";

function DashboardPage() {
  const { user, token, logout, fetchMe } = useAuth();

  const [habits, setHabits] = useState([]);
  const [progress, setProgress] = useState([]);
  const [stats, setStats] = useState(null);
  const [editingHabitId, setEditingHabitId] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    difficulty: "easy",
    frequency: "daily",
  });

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const fetchHabits = async () => {
    try {
      const res = await API.get("/habits", authConfig);
      setHabits(res.data);
    } catch (error) {
      console.error("Fetch habits error:", error);
    }
  };

  const fetchProgress = async () => {
    try {
      const res = await API.get("/progress", authConfig);
      setProgress(res.data);
    } catch (error) {
      console.error("Fetch progress error:", error);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await API.get("/progress/stats", authConfig);
      setStats(res.data);
    } catch (error) {
      console.error("Fetch stats error:", error);
    }
  };

  useEffect(() => {
    if (token) {
      fetchHabits();
      fetchProgress();
      fetchStats();
    }
  }, [token]);

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      category: "",
      difficulty: "easy",
      frequency: "daily",
    });
    setEditingHabitId(null);
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleCreateOrUpdateHabit = async (e) => {
    e.preventDefault();

    try {
      if (editingHabitId) {
        await API.put(`/habits/${editingHabitId}`, formData, authConfig);
      } else {
        await API.post("/habits", formData, authConfig);
      }

      resetForm();
      fetchHabits();
      fetchProgress();
      fetchStats();
    } catch (error) {
      alert(error.response?.data?.message || "Error saving habit");
    }
  };

  const handleEditHabit = (habit) => {
    setEditingHabitId(habit._id);
    setFormData({
      title: habit.title || "",
      description: habit.description || "",
      category: habit.category || "",
      difficulty: habit.difficulty || "easy",
      frequency: habit.frequency || "daily",
    });
  };

  const handleDeleteHabit = async (habitId) => {
    const confirmed = window.confirm("Delete this habit?");
    if (!confirmed) return;

    try {
      await API.delete(`/habits/${habitId}`, authConfig);
      fetchHabits();
      fetchProgress();
      fetchStats();
    } catch (error) {
      alert(error.response?.data?.message || "Error deleting habit");
    }
  };

  const handleCompleteHabit = async (habitId) => {
    try {
      await API.post("/progress", { habitId }, authConfig);
      fetchHabits();
      fetchProgress();
      fetchStats();
      fetchMe();
    } catch (error) {
      alert(error.response?.data?.message || "Error completing habit");
    }
  };

  const getTodayDate = () => {
    return new Date().toISOString().split("T")[0];
  };

  const isHabitCompletedToday = (habitId) => {
    return progress.some(
      (item) => item.habit?._id === habitId && item.date === getTodayDate()
    );
  };

  return (
    <div className="app-container">
      <div className="dashboard-page">
        <div className="dashboard-topbar">
          <div>
            <h1 className="dashboard-title">Habit Tracker Dashboard</h1>
            <p className="dashboard-subtitle">
              Track daily habits, build consistency, and level up with gamification.
            </p>
          </div>

          <button className="logout-button" onClick={logout}>
            Logout
          </button>
        </div>

        <div className="hero-card">
          <div className="hero-user">
            Welcome back, {user?.username || "User"} 👋
          </div>

          <div className="hero-stats">
            <div className="hero-pill">Points: {user?.points || 0}</div>
            <div className="hero-pill">Level: {user?.level || 1}</div>
            <div className="hero-pill">Badges: {user?.badges?.length || 0}</div>
          </div>

          <div className="badges-row">
            {user?.badges?.length ? (
              user.badges.map((badge) => (
                <span key={badge} className="badge-chip">
                  {badge}
                </span>
              ))
            ) : (
              <span className="badge-chip">No badges yet</span>
            )}
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total habits</div>
            <div className="stat-value">{stats?.totalHabits || 0}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Active habits</div>
            <div className="stat-value">{stats?.activeHabits || 0}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Completed count</div>
            <div className="stat-value">{stats?.completedCount || 0}</div>
          </div>

          <div className="stat-card">
            <div className="stat-label">Longest streak</div>
            <div className="stat-value">{stats?.longestStreak || 0}</div>
          </div>
        </div>

        <div className="main-grid">
          <div className="card">
            <h2 className="card-title">
              {editingHabitId ? "Edit Habit" : "Create Habit"}
            </h2>

            <form onSubmit={handleCreateOrUpdateHabit}>
              <input
                className="form-input"
                type="text"
                name="title"
                placeholder="Habit title"
                value={formData.title}
                onChange={handleChange}
              />

              <input
                className="form-input"
                type="text"
                name="description"
                placeholder="Description"
                value={formData.description}
                onChange={handleChange}
              />

              <input
                className="form-input"
                type="text"
                name="category"
                placeholder="Category"
                value={formData.category}
                onChange={handleChange}
              />

              <select
                className="form-select"
                name="difficulty"
                value={formData.difficulty}
                onChange={handleChange}
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>

              <select
                className="form-select"
                name="frequency"
                value={formData.frequency}
                onChange={handleChange}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>

              <button className="primary-button" type="submit">
                {editingHabitId ? "Update Habit" : "Add Habit"}
              </button>

              {editingHabitId && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={resetForm}
                >
                  Cancel editing
                </button>
              )}
            </form>
          </div>

          <div className="card">
            <h2 className="card-title">My Habits</h2>

            <div className="habits-list">
              {habits.length === 0 ? (
                <p className="empty-text">No habits yet.</p>
              ) : (
                habits.map((habit) => {
                  const completedToday = isHabitCompletedToday(habit._id);

                  return (
                    <div key={habit._id} className="habit-card">
                      <div className="habit-title-row">
                        <h3 className="habit-title">{habit.title}</h3>
                      </div>

                      <p className="habit-description">{habit.description}</p>

                      <div className="habit-tags">
                        <span className="habit-tag">{habit.category}</span>
                        <span className="habit-tag">{habit.difficulty}</span>
                        <span className="habit-tag">{habit.frequency}</span>
                        <span className="habit-tag">
                          Streak: {habit.streak || 0}
                        </span>
                      </div>

                      <div className="habit-actions">
                        <button
                          className="complete-button"
                          onClick={() => handleCompleteHabit(habit._id)}
                          disabled={completedToday}
                        >
                          {completedToday ? "Completed today" : "Complete today"}
                        </button>

                        <button
                          className="edit-button"
                          onClick={() => handleEditHabit(habit)}
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() => handleDeleteHabit(habit._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="card progress-card">
          <h2 className="card-title">Statistics by Category</h2>

          <div className="categories-list">
            {stats && Object.keys(stats.categoryStats || {}).length > 0 ? (
              Object.entries(stats.categoryStats).map(([category, count]) => (
                <div key={category} className="category-pill">
                  {category}: {count}
                </div>
              ))
            ) : (
              <p className="empty-text">No categories yet.</p>
            )}
          </div>
        </div>
<StatsCharts stats={stats} />
        <div className="card progress-card">
          <h2 className="card-title">Today's Progress</h2>

          <div className="progress-list">
            {progress.length === 0 ? (
              <p className="empty-text">No completed habits yet.</p>
            ) : (
              progress.map((item) => (
                <div key={item._id} className="progress-item">
                  <strong>{item.habit?.title}</strong> - {item.date}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;