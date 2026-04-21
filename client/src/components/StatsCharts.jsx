import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

function StatsCharts({ stats }) {
  if (!stats) {
    return <p>Loading charts...</p>;
  }

  const categoryData = Object.entries(stats.categoryStats || {}).map(
    ([name, value]) => ({
      name,
      value,
    })
  );

  const summaryData = [
    { name: "Total habits", value: stats.totalHabits || 0 },
    { name: "Active habits", value: stats.activeHabits || 0 },
    { name: "Completed", value: stats.completedCount || 0 },
    { name: "Longest streak", value: stats.longestStreak || 0 },
  ];

  const colors = ["#4f46e5", "#2563eb", "#16a34a", "#f59e0b", "#ef4444", "#06b6d4"];

  return (
    <div style={styles.wrapper}>
      <div style={styles.chartCard}>
        <h3 style={styles.title}>Habits by Category</h3>
        {categoryData.length === 0 ? (
          <p>No category data yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                dataKey="value"
                nameKey="name"
                outerRadius={100}
                label
              >
                {categoryData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={colors[index % colors.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      <div style={styles.chartCard}>
        <h3 style={styles.title}>General Statistics</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={summaryData}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
    marginTop: "24px",
  },
  chartCard: {
    background: "#fff",
    borderRadius: "20px",
    padding: "20px",
    boxShadow: "0 12px 28px rgba(15, 23, 42, 0.06)",
    border: "1px solid #edf2f7",
  },
  title: {
    marginTop: 0,
    marginBottom: "16px",
    fontSize: "20px",
    color: "#111827",
  },
};

export default StatsCharts;